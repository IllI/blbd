(function () {
  if (location.origin !== 'https://blbd.webflow.io' || !/^\/(log-in|sign-up)\/?$/.test(location.pathname)) return;
  var portal = 'https://blbd-git-feat-admin-portal-illi1s-projects.vercel.app';
  var signup = location.pathname.indexOf('sign-up') !== -1;
  document.documentElement.classList.add('blbd-auth');
  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = portal + '/round3/auth.css';
  document.head.appendChild(css);
  // Never let an unavailable or slow controller fall through to User Accounts.
  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!form.matches('form[data-wf-user-form-type]') || form.dataset.blbdPasswordBound) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    var message = form.parentElement.querySelector('[data-wf-user-form-error]');
    var link = document.createElement('a');
    link.href = portal + (signup ? '/signup' : '/login');
    link.textContent = 'Continue on the BLBD portal';
    message.replaceChildren('This form is still loading. ', link);
    message.style.display = 'block';
    message.setAttribute('role', 'alert');
    link.focus();
  }, true);
  document.addEventListener('DOMContentLoaded', function () {
    var brand = document.querySelector('.navbar-logo-link');
    if (brand) brand.setAttribute('aria-label', 'BLBD home');
    var footer = document.querySelector('.w-users-userformfooter');
    if (footer && !signup) {
      var reset = document.createElement('a');
      reset.href = portal + '/forgot-password';
      reset.textContent = 'Forgot your password?';
      footer.before(reset);
    }
  });
})();
