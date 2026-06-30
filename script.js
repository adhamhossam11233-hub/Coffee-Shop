// script.js — Mobile menu toggle and scroll effects for index.html

document.addEventListener('DOMContentLoaded', function () {

  var menuBtn  = document.querySelector('.menu-btn');
  var navLinks = document.querySelector('.nav-links');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('active');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('active');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  var header = document.getElementById('header');
  window.addEventListener('scroll', function () {
    if (header) header.style.boxShadow = window.scrollY > 30 ? '0 4px 20px rgba(0,0,0,0.12)' : '0 2px 16px rgba(0,0,0,0.08)';
    var currentId = '';
    document.querySelectorAll('section[id]').forEach(function (sec) {
      if (window.scrollY >= sec.offsetTop - 130) currentId = sec.id;
    });
    if (navLinks) {
      navLinks.querySelectorAll('a').forEach(function (link) {
        link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
      });
    }
  });

});
