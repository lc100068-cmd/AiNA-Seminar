(() => {
  'use strict';
  const tabs = [...document.querySelectorAll('[data-day]')];
  const panels = [...document.querySelectorAll('.event-panel')];
  const tablist = document.querySelector('.event-tabs');
  const switcher = document.querySelector('.switcher-shell');
  const titles = {
    meetup: 'Ai活用交流会｜1/17 名古屋｜名古屋で、Aiとつながる。',
    muse: 'Muse超活用講座｜1/24 名古屋｜名古屋で、Aiとつながる。'
  };
  let activeDay;
  tablist.setAttribute('role', 'tablist');
  tabs.forEach(tab => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', tab.dataset.day);
  });
  panels.forEach(panel => {
    panel.setAttribute('role', 'tabpanel');
    panel.tabIndex = 0;
  });
  function dayFromHash() {
    return location.hash.slice(1).startsWith('muse') ? 'muse' : 'meetup';
  }
  function updateProgress() {
    const height = document.documentElement.scrollHeight - innerHeight;
    document.querySelector('.progress').style.transform = `scaleX(${height > 0 ? Math.max(0, Math.min(1, scrollY / height)) : 0})`;
  }
  function select(day, { writeHistory = false, bringIntoView = false, focusTab = false } = {}) {
    if (!titles[day]) return;
    const changed = activeDay !== day;
    activeDay = day;
    tabs.forEach(tab => {
      const current = tab.dataset.day === day;
      tab.setAttribute('aria-selected', String(current));
      tab.tabIndex = current ? 0 : -1;
      tab.classList.toggle('selected', current);
    });
    panels.forEach(panel => {
      if (panel.id !== day) panel.querySelectorAll('video').forEach(video => video.pause());
      panel.hidden = panel.id !== day;
    });
    document.querySelectorAll('[data-nav]').forEach(link => {
      link.setAttribute('href', `#${day}-${link.dataset.nav}`);
    });
    document.querySelector('#bar-day').textContent = day === 'muse' ? '1/24（日）Muse超活用講座' : '1/17（日）Ai活用交流会';
    document.title = titles[day];
    if (writeHistory && changed) history.pushState({ day }, '', `#${day}`);
    if (focusTab) document.querySelector(`#tab-${day}`).focus({ preventScroll: true });
    if (bringIntoView && scrollY > switcher.offsetTop) {
      window.scrollTo({ top: switcher.offsetTop, behavior: 'instant' });
    }
    requestAnimationFrame(updateProgress);
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab.dataset.day, { writeHistory: true, bringIntoView: true }));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      select(tabs[next].dataset.day, { writeHistory: true, bringIntoView: true, focusTab: true });
    });
  });
  document.querySelectorAll('[data-switch]').forEach(button => {
    button.addEventListener('click', () => select(button.dataset.switch, { writeHistory: true, bringIntoView: true, focusTab: true }));
  });
  window.addEventListener('hashchange', () => select(dayFromHash()));
  window.addEventListener('popstate', () => select(dayFromHash()));
  let queued = false;
  window.addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { updateProgress(); queued = false; });
  }, { passive: true });
  window.addEventListener('resize', updateProgress);
  select(dayFromHash());
})();
