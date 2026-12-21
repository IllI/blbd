(function () {
  if (location.origin !== 'https://blbd.webflow.io') return;
  document.documentElement.classList.add('bb-site');
  var link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://blbd-git-feat-admin-portal-illi1s-projects.vercel.app/round3/site.css';
  document.head.appendChild(link);
})();
