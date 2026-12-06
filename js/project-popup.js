// Opens Engineering Work project pages in a popup instead of navigating away.
// Each card is a normal link (a.popup-trigger), so the page still opens directly if anything fails.
(function () {
  const popup = document.getElementById('project-popup');
  if (!popup) return;
  const body = popup.querySelector('.popup-body');
  const closeBtn = popup.querySelector('.popup-close');
  const cache = {};
  let lastTrigger = null;

  // Load the project page and keep only its main content block.
  async function loadContent(href) {
    const pageUrl = new URL(href, location.href);
    if (!cache[pageUrl.href]) {
      const res = await fetch(pageUrl);
      if (!res.ok) throw new Error(res.status);
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
      const content = doc.querySelector('.technical-project');
      if (!content) throw new Error('no content');
      // Paths in the page are relative to technical-projects/, so make them absolute.
      content.querySelectorAll('[src], [href], [poster]').forEach(function (el) {
        ['src', 'href', 'poster'].forEach(function (attr) {
          const v = el.getAttribute(attr);
          if (v && !v.startsWith('#')) el.setAttribute(attr, new URL(v, pageUrl).href);
        });
      });
      cache[pageUrl.href] = content.outerHTML;
    }
    return cache[pageUrl.href];
  }

  async function open(trigger) {
    lastTrigger = trigger;
    const html = await loadContent(trigger.getAttribute('href'));
    body.innerHTML = html;
    body.querySelectorAll('a[href^="http"]').forEach(function (a) { a.target = '_blank'; });
    popup.classList.add('open');
    document.documentElement.classList.add('popup-locked');
    popup.scrollTop = 0;
    closeBtn.focus();
  }

  function close() {
    if (!popup.classList.contains('open')) return;
    popup.classList.remove('open');
    document.documentElement.classList.remove('popup-locked');
    body.innerHTML = ''; // stops any video or YouTube embed that is playing
    if (lastTrigger) lastTrigger.focus();
  }

  document.querySelectorAll('a.popup-trigger').forEach(function (trigger) {
    trigger.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // allow "open in new tab"
      e.preventDefault();
      open(trigger).catch(function () { location.href = trigger.href; });
    });
  });

  closeBtn.addEventListener('click', close);
  popup.addEventListener('click', function (e) {
    if (e.target === popup) close(); // click on the dimmed backdrop
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
  });
})();
