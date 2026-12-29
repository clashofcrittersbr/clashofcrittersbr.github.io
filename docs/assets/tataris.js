/* Progressive enhancement: every card and form remains readable without scripts. */
(() => {
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const catalog = document.querySelector('.tc-catalog');
  if (catalog) {
    const search = catalog.querySelector('#tc-search');
    const selects = ['element', 'tier', 'use'].map(key => catalog.querySelector(`#tc-${key}`));
    const sortSelect = catalog.querySelector('#tc-sort');
    const grid = catalog.querySelector('.tc-grid');
    const cards = [...catalog.querySelectorAll('.tc-card')];
    const bar = catalog.querySelector('.tc-filter-bar');
    const clearBtn = catalog.querySelector('#tc-clear');
    const emptyReset = catalog.querySelector('[data-tc-reset]');

    const writeUrl = () => {
      const url = new URL(location.href);
      const set = (k, v) => v ? url.searchParams.set(k, v) : url.searchParams.delete(k);
      set('q', search.value.trim());
      set('el', selects[0].value);
      set('tier', selects[1].value);
      set('use', selects[2].value);
      set('sort', sortSelect && sortSelect.value !== 'default' ? sortSelect.value : '');
      history.replaceState(history.state, '', url);
    };

    const sortCards = () => {
      const mode = sortSelect ? sortSelect.value : 'default';
      const sorted = [...cards].sort((a, b) => {
        if (mode === 'name-asc') return a.dataset.name.localeCompare(b.dataset.name, 'pt-BR');
        if (mode === 'tier-asc') return a.dataset.tier.localeCompare(b.dataset.tier) || a.dataset.name.localeCompare(b.dataset.name, 'pt-BR');
        if (mode === 'tier-desc') return b.dataset.tier.localeCompare(a.dataset.tier) || a.dataset.name.localeCompare(b.dataset.name, 'pt-BR');
        return Number(a.dataset.order) - Number(b.dataset.order);
      });
      sorted.forEach(card => grid.append(card));
    };

    function filter(updateUrl = true) {
      const query = normalize(search.value.trim());
      const hasActive = Boolean(query || selects.some(s => s.value) || (sortSelect && sortSelect.value !== 'default'));
      let total = 0;
      cards.forEach(card => {
        const matches = normalize(card.dataset.name).includes(query)
          && selects.every(input => !input.value || card.dataset[input.id.slice(3)] === input.value);
        card.hidden = !matches;
        total += Number(matches);
      });
      catalog.querySelector('#tc-count').textContent = `${total} ${total === 1 ? 'forma encontrada' : 'formas encontradas'} de ${cards.length}`;
      catalog.querySelector('#tc-empty').hidden = total !== 0;
      if (clearBtn) clearBtn.hidden = !hasActive;
      if (updateUrl) writeUrl();
    }

    const clearAll = () => {
      search.value = '';
      selects.forEach(input => { input.value = ''; });
      if (sortSelect) sortSelect.value = 'default';
      sortCards();
      filter(true);
      search.focus();
    };

    // Restaura contexto de filtros ao retornar da ficha
    const params = new URL(location.href).searchParams;
    if (params.get('q')) search.value = params.get('q');
    ['el', 'tier', 'use'].forEach((param, i) => {
      const val = params.get(param);
      if (val && [...selects[i].options].some(opt => opt.value === val)) selects[i].value = val;
    });
    if (sortSelect && params.get('sort') && [...sortSelect.options].some(opt => opt.value === params.get('sort'))) {
      sortSelect.value = params.get('sort');
    }

    search.addEventListener('input', () => filter(true));
    selects.forEach(input => input.addEventListener('change', () => filter(true)));
    if (sortSelect) sortSelect.addEventListener('change', () => { sortCards(); filter(true); });
    if (clearBtn) clearBtn.addEventListener('click', clearAll);
    if (emptyReset) emptyReset.addEventListener('click', clearAll);

    catalog.querySelector('.tc-filters').hidden = false;
    if (bar) bar.hidden = false;
    sortCards();
    filter(false);
  }

  const profile = document.querySelector('.tc-profile');
  if (!profile) return;
  const tabs = [...profile.querySelectorAll('[data-form]')];
  const bar = profile.querySelector('.tc-form-tabs');
  const panels = [...profile.querySelectorAll('.tc-form')];
  bar.setAttribute('role', 'tablist');
  function select(key, writeUrl = true) {
    if (!tabs.some(tab => tab.dataset.form === key)) key = 't1';
    tabs.forEach(tab => {
      const active = tab.dataset.form === key;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    panels.forEach(panel => {
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', `tab-${panel.id.slice(6)}`);
      panel.tabIndex = 0;
      panel.hidden = panel.id !== `forma-${key}`;
    });
    if (writeUrl) {
      const url = new URL(location.href);
      url.searchParams.set('tier', key);
      if (/^#forma-t[1-4]$/.test(url.hash)) url.hash = '';
      history.replaceState(null, '', url);
    }
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab.dataset.form));
    tab.addEventListener('keydown', event => {
      let target;
      if (event.key === 'ArrowRight') target = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') target = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') target = 0;
      if (event.key === 'End') target = tabs.length - 1;
      if (target === undefined) return;
      event.preventDefault();
      select(tabs[target].dataset.form);
      tabs[target].focus();
    });
  });
  const initial = () => {
    const hash = location.hash.match(/^#forma-(t[1-4])$/);
    select(hash?.[1] || new URL(location.href).searchParams.get('tier')?.toLowerCase(), false);
  };
  initial();
  window.addEventListener('popstate', initial);
  window.addEventListener('hashchange', initial);
})();
