(function () {
  if (location.origin !== 'https://blbd.webflow.io') return;
  var script = document.createElement('script');
  script.src = 'https://blbd-git-feat-admin-portal-illi1s-projects.vercel.app/blbd-social.js';
  script.integrity = 'sha256-rFT2PSG0kaNXuNvw8Ecgu1SLIJlOFuFBuBhFFBwdnxM=';
  script.crossOrigin = 'anonymous';
  document.body.appendChild(script);
})();
