(function () {
  if (location.origin !== 'https://blbd.webflow.io') return;
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]').forEach(function (icon) {
      icon.type = 'image/png';
      icon.href = 'https://blbd-git-feat-admin-portal-illi1s-projects.vercel.app/round3/3a2fe71a41586977.png';
    });
  });
  if (/^\/(log-in|sign-up)?\/?$/.test(location.pathname)) return;
  document.documentElement.classList.add('bb-site');
  var link = document.createElement('link');
  link.setAttribute('blocking', 'render');
  link.rel = 'stylesheet';
  link.href = 'https://blbd-git-feat-admin-portal-illi1s-projects.vercel.app/round3/site.css';
  document.head.appendChild(link);
})();
