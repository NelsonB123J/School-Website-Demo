/**
 * login.js — Oakridge International Academy
 *
 * Responsibilities:
 *  1. Intercept login form submission (accept any credentials)
 *  2. Read the active role toggle (student | teacher)
 *  3. Write role to localStorage: localStorage.setItem('userRole', role)
 *  4. Redirect to portal-mock.html
 *
 * Also handles:
 *  - Live role indicator label update on radio toggle change
 *  - Password visibility toggle (show / hide)
 *  - Minimal UX feedback (loading state on button)
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  /* ── DOM references ── */
  const loginForm         = document.getElementById('login-form');
  const roleInputs        = document.querySelectorAll('input[name="userRole"]');
  const roleIndicatorText = document.getElementById('role-indicator-text');
  const loginSubmitBtn    = document.getElementById('login-submit-btn');
  const passwordInput     = document.getElementById('password');
  const passwordToggleBtn = document.getElementById('password-toggle');
  const loginError        = document.getElementById('login-error');

  /* ═══════════════════════════════════════════════════════
     1. ROLE TOGGLE — update live indicator label on change
     ═══════════════════════════════════════════════════════ */
  roleInputs.forEach((input) => {
    input.addEventListener('change', () => {
      if (!roleIndicatorText) return;
      const roleLabel = input.value === 'teacher' ? 'Teacher / Staff' : 'Student';
      roleIndicatorText.textContent = roleLabel;

      // Brief scale animation on indicator for tactile feedback
      const indicator = document.getElementById('role-indicator');
      if (indicator) {
        indicator.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(1.02)' }, { transform: 'scale(1)' }],
          { duration: 200, easing: 'ease-out' }
        );
      }
    });
  });

  /* ═══════════════════════════════════════════════════════
     2. PASSWORD VISIBILITY TOGGLE
     ═══════════════════════════════════════════════════════ */
  if (passwordToggleBtn && passwordInput) {
    passwordToggleBtn.addEventListener('click', () => {
      const isHidden = passwordInput.type === 'password';
      passwordInput.type     = isHidden ? 'text' : 'password';
      passwordToggleBtn.textContent   = isHidden ? '🙈' : '👁️';
      passwordToggleBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
      passwordToggleBtn.setAttribute('aria-pressed', String(isHidden));
    });
  }

  /* ═══════════════════════════════════════════════════════
     3. FORM SUBMISSION INTERCEPTION
        - Accept any username / password (permissive auth)
        - Read selected role from radio group
        - Write to localStorage
        - Redirect to portal-mock.html
     ═══════════════════════════════════════════════════════ */
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault(); // prevent default page reload / GET navigation

      const username = document.getElementById('username');
      const password = document.getElementById('password');

      // Hide any previous error
      if (loginError) loginError.style.display = 'none';

      // Very basic UX check — fields must not be completely blank
      if (!username || username.value.trim() === '') {
        showError('Please enter your username or Student ID.');
        username && username.focus();
        return;
      }

      if (!password || password.value.trim() === '') {
        showError('Please enter your password.');
        password && password.focus();
        return;
      }

      // Read active role radio
      const selectedRoleInput = document.querySelector('input[name="userRole"]:checked');
      const userRole = selectedRoleInput ? selectedRoleInput.value : 'student';

      // Show loading state on button
      if (loginSubmitBtn) {
        loginSubmitBtn.disabled     = true;
        loginSubmitBtn.innerHTML    = '<span aria-hidden="true">⏳</span> Signing in…';
        loginSubmitBtn.style.opacity = '0.75';
      }

      // Simulate a brief async auth check (UI polish)
      setTimeout(() => {
        try {
          // ── Store role in browser localStorage ──
          // Per spec: localStorage.setItem('userRole', 'student') or 'teacher'
          localStorage.setItem('userRole', userRole);

          // ── Redirect to the portal ──
          window.location.href = 'portal-mock.html';

        } catch (err) {
          // Handle environments where localStorage is unavailable (e.g. private browsing restrictions)
          showError(
            'Unable to save session data. Please ensure cookies and site storage are enabled, then try again.'
          );
          // Re-enable button
          if (loginSubmitBtn) {
            loginSubmitBtn.disabled   = false;
            loginSubmitBtn.innerHTML  = '<span aria-hidden="true">🔓</span> Access Portal';
            loginSubmitBtn.style.opacity = '';
          }
        }
      }, 800); // 800ms simulated network latency
    });
  }

  /* ═══════════════════════════════════════════════════════
     HELPER — render an error message in the error container
     ═══════════════════════════════════════════════════════ */
  function showError(message) {
    if (!loginError) return;
    loginError.textContent = message;
    loginError.style.display = 'block';
    loginError.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

});
