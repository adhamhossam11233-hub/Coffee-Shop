// auth.js — Auth, cart, notifications, and nav rendering (localStorage-based)

function validateEmail(email) {
  if (!email || email.trim() === '') return { ok: false, reason: 'Please enter your email.' };
  var isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  return isValid ? { ok: true } : { ok: false, reason: 'Invalid email, e.g. name@gmail.com' };
}

function getUser() {
  try { return JSON.parse(localStorage.getItem('cs_user') || 'null'); } catch (e) { return null; }
}
function setUser(user) { localStorage.setItem('cs_user', JSON.stringify(user)); }
function logout() { localStorage.removeItem('cs_user'); }
function isLoggedIn() { return getUser() !== null; }

function register(name, email, password) {
  if (!name || name.trim().length < 2) return { ok: false, message: 'Name must be at least 2 characters.' };
  var emailCheck = validateEmail(email);
  if (!emailCheck.ok) return { ok: false, message: emailCheck.reason };
  if (!password || password.length < 6) return { ok: false, message: 'Password must be at least 6 characters.' };
  if (password.length > 128) return { ok: false, message: 'Password is too long.' };
  try {
    var users = JSON.parse(localStorage.getItem('cs_users') || '[]');
    var alreadyExists = users.find(function (u) { return u.email.toLowerCase() === email.toLowerCase().trim(); });
    if (alreadyExists) return { ok: false, message: 'This email is already registered.' };
    var newUser = {
      id: Date.now(), name: name.trim(),
      email: email.toLowerCase().trim(),
      password: btoa(password), role: 'customer',
      created_at: new Date().toISOString().slice(0, 10)
    };
    users.push(newUser);
    localStorage.setItem('cs_users', JSON.stringify(users));
    return { ok: true };
  } catch (e) { return { ok: false, message: 'An error occurred. Please try again.' }; }
}

function login(email, password) {
  if (!email || email.trim() === '') return { ok: false, message: 'Please enter your email.' };
  if (!password) return { ok: false, message: 'Please enter your password.' };
  var emailCheck = validateEmail(email);
  if (!emailCheck.ok) return { ok: false, message: emailCheck.reason };
  try {
    var users = JSON.parse(localStorage.getItem('cs_users') || '[]');
    var found = users.find(function (u) { return u.email === email.toLowerCase().trim(); });
    if (!found) return { ok: false, message: 'No account found with this email.' };
    if (found.password !== btoa(password)) return { ok: false, message: 'Incorrect password.' };
    setUser({ id: found.id, name: found.name, email: found.email, role: 'customer' });
    return { ok: true };
  } catch (e) { return { ok: false, message: 'An error occurred. Please try again.' }; }
}

function getCart() {
  try { return JSON.parse(localStorage.getItem('cs_cart') || '[]'); } catch (e) { return []; }
}
function setCart(cart) { localStorage.setItem('cs_cart', JSON.stringify(cart)); }

function addToCart(product) {
  var cart = getCart();
  var idx = cart.findIndex(function (item) { return item.product_id === product.id; });
  if (idx >= 0) {
    var maxQty = Math.min(product.stock, 99);
    if (cart[idx].qty < maxQty) cart[idx].qty++;
    setCart(cart);
    return { alreadyInCart: true };
  }
  cart.push({ product_id: product.id, name: product.name, qty: 1, price: product.price, image: product.image_path });
  setCart(cart);
  return { alreadyInCart: false };
}

function getNotifications() {
  try { return JSON.parse(localStorage.getItem('cs_notifications') || '[]'); } catch (e) { return []; }
}

// renderNav — builds the header actions area based on login state
function renderNav() {
  var navActions = document.getElementById('navActions');
  if (!navActions) return;
  var user = getUser();
  if (user) {
    var notifications = getNotifications();
    var unread = notifications.filter(function (n) { return !n.is_read; }).length;
    navActions.innerHTML =
      '<div class="notification-menu">' +
        '<button class="nav-icon-btn notification-btn" type="button" aria-label="Notifications" aria-expanded="false" aria-controls="notificationPopup">' +
          '<i class="fas fa-bell"></i>' +
          (unread > 0 ? '<span class="nav-icon-badge">' + (unread > 9 ? '9+' : unread) + '</span>' : '') +
        '</button>' +
        '<div class="notification-popup" id="notificationPopup" hidden>' +
          '<div class="notification-popup-head">' +
            '<div><strong>Notifications</strong><span>' + notifications.length + ' update(s)</span></div>' +
            '<button type="button" class="notification-read-all" id="markAllReadBtn">Mark all read</button>' +
          '</div>' +
          '<div class="notification-popup-list">' +
            (notifications.length === 0
              ? '<div class="notification-empty">No notifications yet.</div>'
              : notifications.map(function (n) {
                  return '<article class="notification-popup-card ' + (n.is_read ? 'is-read' : '') + '">' +
                    '<div class="notification-dot"></div>' +
                    '<div><h3>' + escHtml(n.title) + '</h3><p>' + escHtml(n.body) + '</p><span>' + escHtml(n.created_at) + '</span></div>' +
                    '</article>';
                }).join('')) +
          '</div>' +
        '</div>' +
      '</div>' +
      '<a href="cart.html" class="cart-btn" aria-label="Cart"><i class="fas fa-shopping-cart"></i><span id="cartBadge" class="nav-icon-badge" style="display:none"></span></a>' +
      '<a class="auth-nav-btn" href="my_orders.html">My Orders</a>' +
      '<a class="auth-nav-btn logout-btn" href="#" id="logoutBtn">Logout</a>';

    var notifMenu  = navActions.querySelector('.notification-menu');
    var notifBtn   = navActions.querySelector('.notification-btn');
    var notifPopup = document.getElementById('notificationPopup');
    if (notifBtn && notifPopup) {
      notifBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var isOpen = !notifMenu.classList.contains('open');
        notifMenu.classList.toggle('open', isOpen);
        notifPopup.hidden = !isOpen;
        notifPopup.classList.toggle('is-visible', isOpen);
        notifBtn.setAttribute('aria-expanded', String(isOpen));
      });
      if (!document._notifOutsideClick) {
        document._notifOutsideClick = true;
        document.addEventListener('click', function () {
          var m = document.querySelector('.notification-menu');
          var p = document.getElementById('notificationPopup');
          if (m) m.classList.remove('open');
          if (p) { p.hidden = true; p.classList.remove('is-visible'); }
        });
        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') {
            var m = document.querySelector('.notification-menu');
            var p = document.getElementById('notificationPopup');
            if (m) m.classList.remove('open');
            if (p) { p.hidden = true; p.classList.remove('is-visible'); }
          }
        });
      }
    }
    var markAllBtn = document.getElementById('markAllReadBtn');
    if (markAllBtn) {
      markAllBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var notifs = getNotifications().map(function (n) { return Object.assign({}, n, { is_read: true }); });
        localStorage.setItem('cs_notifications', JSON.stringify(notifs));
        renderNav();
      });
    }
    var logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function (e) {
        e.preventDefault(); logout(); window.location.href = 'index.html';
      });
    }
    updateCartBadge();
  } else {
    navActions.innerHTML =
      '<a href="login.html" class="cart-btn" aria-label="Cart"><i class="fas fa-shopping-cart"></i></a>' +
      '<a class="auth-nav-btn" href="login.html">Login</a>' +
      '<a class="auth-nav-btn register-btn" href="register.html">Register</a>';
  }
}

function updateCartBadge() {
  var badge = document.getElementById('cartBadge');
  if (!badge) return;
  var total = getCart().reduce(function (sum, item) { return sum + item.qty; }, 0);
  badge.textContent = total > 9 ? '9+' : total;
  badge.style.display = total > 0 ? '' : 'none';
}

function requireAuth(redirectTo) {
  if (!isLoggedIn()) { window.location.href = redirectTo || 'login.html'; return false; }
  return true;
}
function requireGuest(redirectTo) {
  if (isLoggedIn()) { window.location.href = redirectTo || 'index.html'; return false; }
  return true;
}

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function setFlash(type, message) { localStorage.setItem('cs_flash', JSON.stringify({ type, message })); }
function getFlash() {
  try {
    var f = localStorage.getItem('cs_flash');
    if (!f) return null;
    localStorage.removeItem('cs_flash');
    return JSON.parse(f);
  } catch (e) { return null; }
}

// Export all functions under Auth namespace
const Auth = {
  validateEmail,
  getUser, setUser, logout, isLoggedIn,
  register, login,
  renderNav, updateCartBadge,
  getCart, setCart, addToCart,
  getNotifications,
  requireAuth, requireGuest,
  escHtml, setFlash, getFlash
};
