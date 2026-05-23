/**
 * main.js — Oakridge International Academy
 * Shared interactive components:
 *  - Sticky navbar scroll-state class
 *  - Mobile hamburger drawer toggle (.is-active)
 *  - Scroll-reveal observer for .reveal elements
 */

'use strict';

/* ═══════════════════════════════════════════════════════════
   DOM REFERENCES
   ═══════════════════════════════════════════════════════════ */
const navbar       = document.getElementById('main-navbar');
const navToggle    = document.getElementById('nav-toggle');
const navDrawer    = document.getElementById('nav-drawer');
const drawerOverlay = document.getElementById('drawer-overlay');

/* ═══════════════════════════════════════════════════════════
   1. STICKY NAVBAR — adds .scrolled class on scroll
   ═══════════════════════════════════════════════════════════ */
(function initNavbarScroll() {
  if (!navbar) return;

  const SCROLL_THRESHOLD = 20; // px before class activates

  function onScroll() {
    if (window.scrollY > SCROLL_THRESHOLD) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  // Run once immediately in case page loads already scrolled
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();


/* ═══════════════════════════════════════════════════════════
   2. MOBILE HAMBURGER DRAWER
   Toggle logic uses vanilla JS class toggling (.is-active)
   Keyboard: Escape key closes the drawer
   Focus trap: first / last focusable element cycling
   ═══════════════════════════════════════════════════════════ */
(function initMobileDrawer() {
  if (!navToggle || !navDrawer || !drawerOverlay) return;

  let isOpen = false;

  /** Open the mobile navigation drawer */
  function openDrawer() {
    isOpen = true;
    navToggle.classList.add('is-active');
    navDrawer.classList.add('is-active');
    drawerOverlay.classList.add('is-active');
    navToggle.setAttribute('aria-expanded', 'true');
    navDrawer.setAttribute('aria-hidden', 'false');
    drawerOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // prevent background scroll
  }

  /** Close the mobile navigation drawer */
  function closeDrawer() {
    isOpen = false;
    navToggle.classList.remove('is-active');
    navDrawer.classList.remove('is-active');
    drawerOverlay.classList.remove('is-active');
    navToggle.setAttribute('aria-expanded', 'false');
    navDrawer.setAttribute('aria-hidden', 'true');
    drawerOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Hamburger button toggles open / close
  navToggle.addEventListener('click', () => {
    isOpen ? closeDrawer() : openDrawer();
  });

  // Tapping the overlay closes the drawer
  drawerOverlay.addEventListener('click', closeDrawer);

  // Escape key closes the drawer
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) closeDrawer();
  });

  // Clicking any link inside the drawer closes it (SPA-style UX)
  navDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });

  // Close drawer on desktop resize (prevents hidden-but-open state)
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 900 && isOpen) closeDrawer();
  });
})();


/* ═══════════════════════════════════════════════════════════
   3. SCROLL REVEAL — IntersectionObserver animates .reveal
   CSS transition classes applied: .visible
   Staggered delays via .reveal-delay-{1..4} defined in CSS
   ═══════════════════════════════════════════════════════════ */
(function initScrollReveal() {
  // If browser doesn't support IntersectionObserver, show all immediately
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach((el) => {
      el.classList.add('visible');
    });
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target); // animate once
        }
      });
    },
    {
      threshold: 0.12,        // trigger when 12% of element is visible
      rootMargin: '0px 0px -40px 0px', // slightly before bottom of viewport
    }
  );

  document.querySelectorAll('.reveal').forEach((el) => {
    revealObserver.observe(el);
  });
})();


/* ═══════════════════════════════════════════════════════════
   4. ACTIVE NAV LINK HIGHLIGHTING
   Matches current page filename to nav links
   ═══════════════════════════════════════════════════════════ */
(function highlightActiveNavLink() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';

  // Highlight desktop menu links
  document.querySelectorAll('.navbar__menu a, .navbar__drawer a').forEach((link) => {
    const linkPath = link.getAttribute('href');
    if (linkPath === currentPath) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
})();
