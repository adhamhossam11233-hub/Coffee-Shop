// index.js — Home page logic (nav, products, search, contact)

document.addEventListener('DOMContentLoaded', function () {

  Auth.renderNav();

  var flash = Auth.getFlash();
  var flashEl = document.getElementById('flashMessage');
  if (flash && flashEl) {
    flashEl.className = 'shop-flash ' + (flash.type || 'success');
    flashEl.textContent = flash.message;
    flashEl.style.display = '';
    setTimeout(function () { flashEl.style.display = 'none'; }, 4000);
  }

  var _toastTimer = null;
  function showCartToast(type, msg) {
    var toast = document.getElementById('cartToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'cartToast';
      toast.style.cssText = 'position:fixed;bottom:28px;right:24px;z-index:9999;min-width:260px;max-width:340px;padding:14px 20px;border-radius:12px;font-family:Poppins,sans-serif;font-size:.93rem;font-weight:500;box-shadow:0 6px 24px rgba(0,0,0,0.18);display:flex;align-items:center;gap:10px;transition:opacity .3s,transform .3s;opacity:0;transform:translateY(12px)';
      document.body.appendChild(toast);
    }
    toast.style.background = type === 'success' ? '#1f9d57' : '#8c3347';
    toast.style.color = '#fff';
    toast.innerHTML = '<span style="font-size:1.1rem">' + (type === 'success' ? '✅' : 'ℹ️') + '</span><span>' + msg + '</span>';
    clearTimeout(_toastTimer);
    toast.style.opacity = '0'; toast.style.transform = 'translateY(12px)';
    void toast.offsetHeight;
    toast.style.opacity = '1'; toast.style.transform = 'translateY(0)';
    _toastTimer = setTimeout(function () { toast.style.opacity = '0'; toast.style.transform = 'translateY(12px)'; }, 3200);
  }

  var menuCards = document.getElementById('menuCards');

  function renderProducts(products) {
    if (!menuCards) return;
    if (products.length === 0) {
      menuCards.innerHTML = '<p class="menu-empty">No active products available right now.</p>';
      return;
    }
    menuCards.innerHTML = products.map(function (p) {
      var inStock = p.stock > 0;
      return '<div class="menu-card">' +
        '<div class="card-img-wrap"><img src="' + p.image_path + '" alt="' + Auth.escHtml(p.name) + '" loading="lazy" onerror="this.src=\'images/hot-beverages.png\'"></div>' +
        '<h3>' + Auth.escHtml(p.name) + '</h3>' +
        '<div class="card-stars">&#9733;&#9733;&#9733;&#9733;&#9733; <span>(' + (inStock ? 'In stock' : 'Out of stock') + ')</span></div>' +
        '<p class="card-price">From <strong>$' + parseFloat(p.price).toFixed(2) + '</strong></p>' +
        '<button class="card-btn" data-product-id="' + p.id + '"' + (inStock ? '' : ' disabled') + '>Order Now</button>' +
        '</div>';
    }).join('');

    // Add-to-cart via ProductsAPI.getById (async-ready)
    menuCards.querySelectorAll('.card-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!Auth.isLoggedIn()) { window.location.href = 'login.html'; return; }
        var pid = parseInt(btn.dataset.productId, 10);
        ProductsAPI.getById(pid).then(function (product) {
          if (!product) return;
          var result = Auth.addToCart(product);
          Auth.updateCartBadge();
          showCartToast(result.alreadyInCart ? 'info' : 'success',
            result.alreadyInCart ? 'This product is already in your cart.' : 'Product added to cart successfully.');
        });
      });
    });
  }

  // Load products via ProductsAPI
  if (menuCards) {
    menuCards.innerHTML = '<p class="menu-empty">Loading products...</p>';
    ProductsAPI.getActive()
      .then(renderProducts)
      .catch(function () { menuCards.innerHTML = '<p class="menu-empty">Failed to load products. Please refresh.</p>'; });
  }

  var searchInput = document.getElementById('menuSearch');
  var searchClear = document.getElementById('menuSearchClear');
  var searchCount = document.getElementById('menuSearchCount');
  if (searchInput && menuCards) {
    var noResults = document.createElement('p');
    noResults.className = 'menu-no-results';
    noResults.textContent = '☕ No products match your search.';
    menuCards.parentNode.insertBefore(noResults, menuCards.nextSibling);
    var _searchTimer = null;
    function runSearch() {
      var query = searchInput.value.trim();
      if (searchClear) searchClear.hidden = query === '';
      if (query === '' && searchCount) searchCount.textContent = '';
      clearTimeout(_searchTimer);
      _searchTimer = setTimeout(function () {
        ProductsAPI.search(query).then(function (results) {
          renderProducts(results);
          if (searchCount && query !== '') searchCount.textContent = results.length + ' product' + (results.length !== 1 ? 's' : '') + ' found';
          noResults.classList.toggle('visible', results.length === 0 && query !== '');
        });
      }, 180);
    }
    searchInput.addEventListener('input', runSearch);
    if (searchClear) searchClear.addEventListener('click', function () { searchInput.value = ''; searchInput.focus(); runSearch(); });
  }

  var contactForm  = document.getElementById('contactForm');
  var contactAlert = document.getElementById('contactAlert');
  function showContactAlert(type, message) {
    if (!contactAlert) return;
    contactAlert.className = 'contact-alert contact-alert-' + type;
    contactAlert.textContent = message;
    contactAlert.style.display = '';
    setTimeout(function () { contactAlert.style.display = 'none'; }, 5000);
  }
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name    = document.getElementById('contactName').value.trim();
      var email   = document.getElementById('contactEmail').value.trim();
      var subject = document.getElementById('contactSubject').value.trim();
      var message = document.getElementById('contactMessage').value.trim();
      if (!name)              { showContactAlert('error', 'Please enter your name.'); return; }
      if (name.length > 120)  { showContactAlert('error', 'Name is too long (max 120 characters).'); return; }
      var emailCheck = Auth.validateEmail(email);
      if (!emailCheck.ok)     { showContactAlert('error', emailCheck.reason); return; }
      if (!message)           { showContactAlert('error', 'Please enter your message.'); return; }
      if (message.length > 2000) { showContactAlert('error', 'Message is too long (max 2000 characters).'); return; }
      var messages = [];
      try { messages = JSON.parse(localStorage.getItem('cs_contact_messages') || '[]'); } catch (e) {}
      messages.push({ id: Date.now(), name, email, subject, message, created_at: new Date().toLocaleString() });
      localStorage.setItem('cs_contact_messages', JSON.stringify(messages));
      showContactAlert('success', "Your message has been sent successfully. We'll get back to you soon!");
      contactForm.reset();
    });
  }

});
