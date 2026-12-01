(() => {
  const explorer = document.querySelector('.topic-explorer');
  if (!explorer || new URLSearchParams(location.search).get('edit') === '1') return;

  const links = [...explorer.querySelectorAll('.topic-menu a')];
  const panels = links.map(link => document.getElementById(link.hash.slice(1)));
  if (panels.some(panel => !panel || !explorer.contains(panel))) return;

  // Keep the original headings and lists available in the editor and without JavaScript.
  const features = explorer.querySelector('[data-ui-id="item-features"] > .feature-list');
  if (features && explorer.hasAttribute('data-usage-guide')) {
    const list = document.createElement('div');
    for (const row of features.children) {
      const detail = document.createElement('details');
      detail.className = 'topic-detail';
      const summary = document.createElement('summary');
      const title = document.createElement('strong');
      title.className = 'branch-title';
      title.textContent = row.querySelector('dt').textContent;
      const description = document.createElement('p');
      description.className = 'flow-description';
      description.textContent = row.querySelector('dd').textContent;
      summary.append(title);
      detail.append(summary, description);
      const screenshot = row.querySelector('.feature-screenshot');
      if (screenshot) detail.append(screenshot);
      detail.open = !list.childElementCount;
      list.append(detail);
    }
    features.replaceWith(list);
  }
  for (const group of explorer.querySelectorAll('[data-outline-index], .flow-step')) {
    if (group.closest('.flow-image-text')) continue;
    const illustratedStep = explorer.hasAttribute('data-usage-guide') && group.matches('.flow-step');
    const title = group.querySelector(illustratedStep ? ':scope > strong' : ':scope > .branch-title');
    if (!title || (!illustratedStep && !group.querySelector(':scope > .report-list'))) continue;
    if (illustratedStep) title.classList.add('branch-title');
    const details = document.createElement('details');
    details.className = 'topic-detail';
    const summary = document.createElement('summary');
    summary.append(title);
    details.append(summary, ...Array.from(group.children));
    if (illustratedStep) details.open = !group.previousElementSibling;
    group.append(details);
  }

  for (const panel of panels) {
    panel.tabIndex = -1;
    const heading = panel.querySelector('h2');
    heading.id = panel.id + '-heading';
    panel.setAttribute('aria-labelledby', heading.id);
  }

  function show(panel) {
    panels.forEach(section => { section.hidden = section !== panel; });
    for (const link of links) {
      if (link.hash === '#' + panel.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  function readLocation() {
    const target = document.getElementById(location.hash.slice(1));
    show(panels.find(section => section.contains(target)) || panels[0]);
    const details = target?.closest('details');
    if (details) details.open = true;
  }

  for (const [index, link] of links.entries()) {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
      const panel = panels[index];
      show(panel);
      // The same-page link stays usable even when the History API is unavailable.
      if (location.hash !== link.hash) {
        try { history.pushState(null, '', link.hash); }
        catch { return; }
      }
      event.preventDefault();
      panel.focus({preventScroll: true});
      const top = panel.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight - 72) panel.scrollIntoView({block: 'start',behavior: 'instant'});
    });
  }
  window.addEventListener('popstate', readLocation);
  window.addEventListener('hashchange', readLocation);
  readLocation();

  let printState;
  window.addEventListener('beforeprint', () => {
    if (printState) return;
    printState = [...document.querySelectorAll('main details:not([open])')];
    for (const details of printState) details.open = true;
  });
  window.addEventListener('afterprint', () => {
    for (const details of printState || []) details.open = false;
    printState = null;
  });
})();
