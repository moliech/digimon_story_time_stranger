/* App principal — Digimon Story: Time Stranger (Digipedia y Planificador) */
(function () {
  const STORAGE_KEY = 'ts_digipedia_state_v1';
  const PUBLIC_URL = 'https://moliech.github.io/digimon_story_time_stranger/';
  const DEX_PAGE_SIZE = 60;

  const DATA = window.TS_DATA;
  const I18N = window.TS_I18N;
  const ICONS = window.TS_ICONS;
  const PLANNER = window.TS_PLANNER;
  const { list: ALL_LIST, bySlug: BY_SLUG } = DATA;
  const { UI, GEN_META, ATTR_META, GENERATIONS, ATTRIBUTES, STARTERS, ELEMENT_COLORS, STAT_KEYS, RESIST_ATTR_KEYS, RESIST_ELEM_KEYS } = ICONS;
  let activeModalSlug = '';

  // --- Estado persistido ---
  function defaultState() {
    return {
      tab: 'tree',
      treeRoot: 'nyaromon',
      treeDir: 'forward',
      treeShowReqs: false,
      treeCat: 'starters',
      recentRoots: ['nyaromon', 'huckmon', 'demidevimon', 'patamon', 'gomamon'],
      owned: [],
      team: [],
      routeFrom: 'nyaromon',
      routeTo: 'jesmon',
      routeOpts: { allowDevolve: true, allowItems: true, allowJogress: true, discount: 0 }
    };
  }

  function loadState() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return Object.assign(base, parsed, {
        routeOpts: Object.assign(base.routeOpts, parsed.routeOpts || {})
      });
    } catch (_e) {
      return base;
    }
  }

  let state = loadState();
  // Si es la primera carga (sin estado previo), expandimos Nyaromon -> Huckmon para replicar la vista familiar
  let hasSavedState = false;
  try { hasSavedState = Boolean(localStorage.getItem(STORAGE_KEY)); } catch (_e) {}

  let expandedPaths = new Set();
  if (!hasSavedState && state.treeRoot === 'nyaromon' && state.treeDir === 'forward') {
    expandedPaths.add('nyaromon');
    expandedPaths.add('nyaromon>huckmon');
  } else if (BY_SLUG[state.treeRoot]) {
    expandedPaths.add(state.treeRoot);
  }

  let ownedSet = new Set(Array.isArray(state.owned) ? state.owned.filter((s) => BY_SLUG[s]) : []);
  let dexFilters = { q: '', gen: '', attr: '', extra: '', sort: 'number', limit: DEX_PAGE_SIZE };
  let teamEditDraft = { currentSlug: 'nyaromon', targetSlug: '' };
  let swRegistration = null;
  let toastTimer = null;

  function saveState() {
    state.owned = Array.from(ownedSet);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_e) {
      // Storage full / unavailable
    }
    updateTeamBadge();
  }

  // --- Helpers ---
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg, ms) {
    const el = document.getElementById('app-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), ms || 2600);
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(okMsg || 'Copiado al portapapeles'),
        () => fallbackCopy(text, okMsg)
      );
    } else {
      fallbackCopy(text, okMsg);
    }
  }

  function fallbackCopy(text, okMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(okMsg || 'Copiado al portapapeles');
    } catch (_e) {
      showToast('No se pudo copiar automáticamente');
    }
    document.body.removeChild(ta);
  }

  function attrBadgeHtml(attr) {
    const m = ATTR_META[attr] || ATTR_META['No Data'];
    return `<span class="micro-tag" style="color:${m.color};background:${m.bg};border-color:${m.border}">${esc(I18N.tAttr(attr))}</span>`;
  }

  function genBadgeHtml(gen) {
    const m = GEN_META[gen] || { short: gen, color: '#9BA2AE' };
    return `<span class="micro-tag" style="color:${m.color};border-color:rgba(255,255,255,0.12)">${esc(I18N.tGen(gen))}</span>`;
  }

  function reqChipsHtml(digi, discountPct) {
    const chips = PLANNER.formatConditions(digi, discountPct);
    if (!chips.length) return '';
    return chips.map((c) => {
      const cls = c.discounted ? `${c.kind} discounted` : c.kind;
      const title = c.discounted ? `Base: ${c.rawLabel}` : c.label;
      return `<span class="req-chip ${cls}" title="${esc(title)}">${esc(c.label)}</span>`;
    }).join('');
  }

  function totalLv99(d) {
    let sum = 0;
    for (const k of STAT_KEYS) sum += (d.stats[k] ? d.stats[k][1] : 0);
    return sum;
  }

  function searchDigimon(query, maxItems) {
    const q = (query || '').trim().toLowerCase();
    const limit = maxItems || 16;
    if (!q) {
      return STARTERS.map((s) => BY_SLUG[s]).filter(Boolean).concat(ALL_LIST.slice(0, Math.max(0, limit - 4)));
    }
    const numQ = q.replace(/^#/, '');
    const isNum = /^\d+$/.test(numQ);
    const exact = [];
    const starts = [];
    const contains = [];
    for (const d of ALL_LIST) {
      const nl = d.name.toLowerCase();
      if (isNum && String(d.number) === numQ) {
        exact.push(d);
      } else if (nl === q || d.slug === q) {
        exact.push(d);
      } else if (nl.startsWith(q)) {
        starts.push(d);
      } else if (nl.includes(q)
        || d.generation.toLowerCase().includes(q)
        || I18N.tGen(d.generation).toLowerCase().includes(q)
        || d.basePersonality.toLowerCase().includes(q)
        || I18N.tPers(d.basePersonality).toLowerCase().includes(q)
        || d.attribute.toLowerCase().includes(q)
        || I18N.tAttr(d.attribute).toLowerCase().includes(q)) {
        contains.push(d);
      }
      if (exact.length + starts.length + contains.length >= limit * 3) break;
    }
    return exact.concat(starts, contains).slice(0, limit);
  }

  function pushRecentRoot(slug) {
    if (!BY_SLUG[slug]) return;
    state.recentRoots = [slug].concat((state.recentRoots || []).filter((s) => s !== slug)).slice(0, 14);
  }

  function setTreeRoot(slug, keepTab) {
    if (!BY_SLUG[slug]) return;
    state.treeRoot = slug;
    pushRecentRoot(slug);
    expandedPaths = new Set([slug]);
    saveState();
    renderTreeQuickChips();
    renderTree();
    if (!keepTab) switchTab('tree');
  }

  function toggleOwned(slug) {
    if (!BY_SLUG[slug]) return;
    if (ownedSet.has(slug)) {
      ownedSet.delete(slug);
      showToast(`${BY_SLUG[slug].name} desmarcado`);
    } else {
      ownedSet.add(slug);
      showToast(`${BY_SLUG[slug].name} marcado como obtenido`);
    }
    saveState();
    renderTree();
    renderDex();
  }

  function updateTeamBadge() {
    const badge = document.getElementById('team-count-badge');
    if (!badge) return;
    const count = (state.team || []).length;
    badge.textContent = String(count);
    badge.classList.toggle('hidden', count === 0);
  }

  // --- Navegación ---
  function switchTab(tab) {
    if (!['tree', 'routes', 'dex', 'team'].includes(tab)) return;
    state.tab = tab;
    saveState();
    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `tab-${tab}`);
    });
    document.querySelectorAll('.nav-item').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    if (tab === 'routes') {
      renderRoutePickers();
      renderRouteResults();
    } else if (tab === 'dex') {
      renderDex();
    } else if (tab === 'team') {
      renderTeam();
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // --- Autocomplete genérico ---
  function wireAutocomplete(inputEl, dropdownEl, onSelect, clearBtnEl) {
    function renderMenu(q) {
      const hits = searchDigimon(q, 14);
      if (!hits.length) {
        dropdownEl.innerHTML = `<div class="ac-empty">Sin resultados para "${esc(q)}"</div>`;
      } else {
        dropdownEl.innerHTML = hits.map((d) => `
          <button type="button" class="ac-item" data-slug="${esc(d.slug)}">
            <img src="${esc(d.icon)}" alt="${esc(d.name)}" loading="lazy" />
            <span class="ac-meta">
              <span class="ac-name">${esc(d.name)}</span>
              <span class="ac-sub">#${d.number} · ${esc(I18N.tGen(d.generation))} · ${esc(I18N.tAttr(d.attribute))} · ${esc(I18N.tPers(d.basePersonality))}</span>
            </span>
          </button>
        `).join('');
      }
      dropdownEl.classList.remove('hidden');
    }

    inputEl.addEventListener('focus', () => renderMenu(inputEl.value));
    inputEl.addEventListener('input', () => {
      if (clearBtnEl) clearBtnEl.classList.toggle('hidden', !inputEl.value);
      renderMenu(inputEl.value);
    });
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        dropdownEl.classList.add('hidden');
      } else if (e.key === 'Enter') {
        const first = dropdownEl.querySelector('.ac-item');
        if (first) {
          e.preventDefault();
          const slug = first.dataset.slug;
          dropdownEl.classList.add('hidden');
          inputEl.value = '';
          if (clearBtnEl) clearBtnEl.classList.add('hidden');
          onSelect(slug);
        }
      }
    });

    dropdownEl.addEventListener('mousedown', (e) => {
      const item = e.target.closest('.ac-item');
      if (!item) return;
      e.preventDefault();
      const slug = item.dataset.slug;
      dropdownEl.classList.add('hidden');
      inputEl.value = '';
      if (clearBtnEl) clearBtnEl.classList.add('hidden');
      onSelect(slug);
    });

    inputEl.addEventListener('blur', () => {
      setTimeout(() => dropdownEl.classList.add('hidden'), 140);
    });

    if (clearBtnEl) {
      clearBtnEl.addEventListener('click', () => {
        inputEl.value = '';
        clearBtnEl.classList.add('hidden');
        inputEl.focus();
      });
    }
  }

  // --- TAB 1: ÁRBOL DESPLEGABLE ---
  function getTreeQuickList() {
    switch (state.treeCat) {
      case 'it1':
        return ALL_LIST.filter((d) => d.generation === 'In-Training I').map((d) => d.slug);
      case 'it2':
        return ALL_LIST.filter((d) => d.generation === 'In-Training II').map((d) => d.slug);
      case 'recent':
        return (state.recentRoots || []).filter((s) => BY_SLUG[s]);
      case 'starters':
      default:
        return STARTERS.filter((s) => BY_SLUG[s]);
    }
  }

  function renderTreeQuickChips() {
    document.querySelectorAll('#tree-category-pills .chip-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cat === state.treeCat);
    });
    const row = document.getElementById('tree-quick-chips');
    if (!row) return;
    const slugs = getTreeQuickList();
    if (!slugs.length) {
      row.innerHTML = `<span class="starter-empty">Aún no hay Digimon recientes.</span>`;
      return;
    }
    row.innerHTML = slugs.map((slug) => {
      const d = BY_SLUG[slug];
      const active = state.treeRoot === slug ? 'active' : '';
      return `
        <button type="button" class="starter-chip ${active}" data-root="${esc(slug)}">
          <img src="${esc(d.icon)}" alt="${esc(d.name)}" loading="lazy" />
          <span>${esc(d.name)}</span>
        </button>
      `;
    }).join('');
  }

  function getChildrenForDir(d) {
    const arr = state.treeDir === 'backward' ? d.evolvesFrom : d.evolvesTo;
    return Array.isArray(arr) ? arr.filter((s) => BY_SLUG[s]) : [];
  }

  function renderTreeNodeHtml(slug, pathKey, ancestorsSet, depth) {
    const d = BY_SLUG[slug];
    if (!d) return '';
    const isCycle = depth > 0 && ancestorsSet.has(slug);
    const children = isCycle ? [] : getChildrenForDir(d);
    const hasChildren = children.length > 0;
    const isExpanded = hasChildren && expandedPaths.has(pathKey);
    const isOwned = ownedSet.has(slug);

    let toggleHtml;
    if (hasChildren) {
      toggleHtml = `<button type="button" class="tree-toggle-btn" data-toggle="${esc(pathKey)}" aria-expanded="${isExpanded}" aria-label="${isExpanded ? 'Contraer' : 'Expandir'} ${esc(d.name)}">${isExpanded ? '−' : '+'}</button>`;
    } else {
      toggleHtml = `<button type="button" class="tree-toggle-btn" disabled aria-label="Sin ramas"><span class="dot-leaf"></span></button>`;
    }

    const reqHtml = state.treeShowReqs && (depth > 0 || state.treeDir === 'forward')
      ? (() => {
          const chips = reqChipsHtml(d, state.routeOpts.discount);
          return chips ? `<div class="tree-req-row">${chips}</div>` : '';
        })()
      : '';

    let childrenHtml = '';
    if (isExpanded) {
      const nextAnc = new Set(ancestorsSet);
      nextAnc.add(slug);
      childrenHtml = `<ul class="tree-children">${children.map((cSlug) => renderTreeNodeHtml(cSlug, `${pathKey}>${cSlug}`, nextAnc, depth + 1)).join('')}</ul>`;
    }

    return `
      <li class="tree-item">
        <div class="tree-row">
          ${toggleHtml}
          <button type="button" class="tree-node-btn" data-detail="${esc(slug)}">
            <img class="tree-sprite" src="${esc(d.icon)}" alt="${esc(d.name)}" loading="lazy" />
            <span class="tree-label-col">
              <span class="tree-name-line">
                <span class="tree-name">${esc(d.name)}</span>
                <span class="tree-personality">(${esc(I18N.tPers(d.basePersonality))})</span>
              </span>
              <span class="tree-sub-badges">
                ${genBadgeHtml(d.generation)}
                ${attrBadgeHtml(d.attribute)}
                ${isOwned ? '<span class="micro-tag owned">✓ Obtenido</span>' : ''}
                ${isCycle ? '<span class="micro-tag cycle">↺ Ciclo</span>' : ''}
                ${!hasChildren && !isCycle ? '<span class="micro-tag">Final</span>' : ''}
              </span>
            </span>
          </button>
        </div>
        ${reqHtml}
        ${childrenHtml}
      </li>
    `;
  }

  function renderTree() {
    document.getElementById('btn-dir-forward').classList.toggle('active', state.treeDir === 'forward');
    document.getElementById('btn-dir-backward').classList.toggle('active', state.treeDir === 'backward');
    const reqBtn = document.getElementById('btn-toggle-reqs');
    reqBtn.classList.toggle('active', state.treeShowReqs);
    reqBtn.setAttribute('aria-pressed', String(state.treeShowReqs));

    const container = document.getElementById('tree-container');
    if (!BY_SLUG[state.treeRoot]) state.treeRoot = 'nyaromon';
    const rootSlug = state.treeRoot;
    container.innerHTML = `<ul class="tree-root-list">${renderTreeNodeHtml(rootSlug, rootSlug, new Set([rootSlug]), 0)}</ul>`;
  }

  function expandOneLevel() {
    const toAdd = [];
    function walk(slug, pathKey, anc, depth) {
      if (depth > 7) return;
      const d = BY_SLUG[slug];
      if (!d) return;
      const children = getChildrenForDir(d);
      if (!children.length) return;
      if (!expandedPaths.has(pathKey)) {
        toAdd.push(pathKey);
        return;
      }
      const nextAnc = new Set(anc);
      nextAnc.add(slug);
      for (const c of children) {
        if (!nextAnc.has(c)) walk(c, `${pathKey}>${c}`, nextAnc, depth + 1);
      }
    }
    walk(state.treeRoot, state.treeRoot, new Set([state.treeRoot]), 0);
    if (!toAdd.length) {
      showToast('No hay más niveles por expandir en esta vista');
      return;
    }
    // Límite seguro para evitar congelar el DOM en ramas enormes
    const capped = toAdd.slice(0, 60);
    for (const k of capped) expandedPaths.add(k);
    renderTree();
    if (toAdd.length > 60) showToast('Expandidos 60 nodos (límite de fluidez)');
  }

  // --- TAB 2: RUTAS ---
  function renderSelectedPreview(el, slug, placeholder) {
    const d = BY_SLUG[slug];
    if (!d) {
      el.className = 'picker-selected empty';
      el.innerHTML = `<span>${esc(placeholder)}</span>`;
      return;
    }
    el.className = 'picker-selected';
    el.innerHTML = `
      <img src="${esc(d.icon)}" alt="${esc(d.name)}" />
      <div style="min-width:0">
        <div class="ps-name">${esc(d.name)}</div>
        <div class="ps-sub">#${d.number} · ${esc(I18N.tGen(d.generation))} · ${esc(I18N.tAttr(d.attribute))} (${esc(I18N.tPers(d.basePersonality))})</div>
      </div>
    `;
  }

  function renderRoutePickers() {
    renderSelectedPreview(document.getElementById('route-from-preview'), state.routeFrom, 'Elige un Digimon de origen');
    renderSelectedPreview(document.getElementById('route-to-preview'), state.routeTo, 'Elige un Digimon objetivo');

    const optDevolve = document.getElementById('opt-devolve');
    const optItems = document.getElementById('opt-items');
    const optJogress = document.getElementById('opt-jogress');
    optDevolve.classList.toggle('active', state.routeOpts.allowDevolve);
    optDevolve.setAttribute('aria-pressed', String(state.routeOpts.allowDevolve));
    optItems.classList.toggle('active', state.routeOpts.allowItems);
    optItems.setAttribute('aria-pressed', String(state.routeOpts.allowItems));
    optJogress.classList.toggle('active', state.routeOpts.allowJogress);
    optJogress.setAttribute('aria-pressed', String(state.routeOpts.allowJogress));
    document.getElementById('opt-discount').value = String(state.routeOpts.discount || 0);

    const teamBox = document.getElementById('route-team-shortcuts');
    const validTeam = (state.team || []).filter((m) => BY_SLUG[m.currentSlug] && BY_SLUG[m.targetSlug]);
    if (!validTeam.length) {
      teamBox.classList.add('hidden');
      teamBox.innerHTML = '';
    } else {
      teamBox.classList.remove('hidden');
      teamBox.innerHTML = `<span class="field-label" style="flex-shrink:0">Equipo:</span>` + validTeam.map((m) => {
        const c = BY_SLUG[m.currentSlug];
        const t = BY_SLUG[m.targetSlug];
        return `<button type="button" class="chip-tab" data-from="${esc(m.currentSlug)}" data-to="${esc(m.targetSlug)}">${esc(c.name)} → ${esc(t.name)}</button>`;
      }).join('');
    }
  }

  function renderRouteResults() {
    const out = document.getElementById('route-results');
    const fromD = BY_SLUG[state.routeFrom];
    const toD = BY_SLUG[state.routeTo];

    if (!fromD || !toD) {
      out.innerHTML = `<div class="empty-state"><strong>Selecciona origen y objetivo</strong>Te mostraremos hasta 3 rutas óptimas con sus requisitos paso a paso.</div>`;
      return;
    }
    if (fromD.slug === toD.slug) {
      out.innerHTML = `<div class="empty-state"><strong>Ya estás en ${esc(toD.name)}</strong>Elige un origen y un objetivo distintos para calcular el camino.</div>`;
      return;
    }

    const routes = PLANNER.findRoutes(fromD.slug, toD.slug, {
      allowDevolve: state.routeOpts.allowDevolve,
      allowItems: state.routeOpts.allowItems,
      allowJogress: state.routeOpts.allowJogress,
      maxRoutes: 3
    });

    if (!routes.length) {
      out.innerHTML = `<div class="empty-state"><strong>Sin ruta con estos filtros</strong>Prueba activando <em>De-digievoluciones</em>, <em>Objetos</em> o <em>Jogress</em>.</div>`;
      return;
    }

    const discount = state.routeOpts.discount || 0;
    out.innerHTML = routes.map((route, idx) => {
      const label = idx === 0 ? 'Ruta óptima' : `Alternativa ${idx + 1}`;
      const meta = `${route.steps.length} ${route.steps.length === 1 ? 'paso' : 'pasos'} · ${route.evolves} ▲ / ${route.devolves} ▼`;

      const startHtml = `
        <button type="button" class="route-step-node" data-detail="${esc(fromD.slug)}">
          <img src="${esc(fromD.icon)}" alt="${esc(fromD.name)}" loading="lazy" />
          <div class="route-step-info">
            <div class="route-step-name">${esc(fromD.name)} <span class="tree-personality">(${esc(I18N.tPers(fromD.basePersonality))})</span></div>
            <div class="route-step-sub">Inicio · ${esc(I18N.tGen(fromD.generation))} · ${esc(I18N.tAttr(fromD.attribute))}</div>
          </div>
        </button>
      `;

      const stepsHtml = route.steps.map((step) => {
        const target = BY_SLUG[step.to];
        const isEvo = step.direction === 'evolve';
        const dirLabel = isEvo ? `${UI.arrowUp} Digievolucionar` : `${UI.arrowDown} De-digievolucionar (gratis)`;
        const reqs = isEvo ? reqChipsHtml(target, discount) : '';
        return `
          <div class="route-connector">
            <span class="route-dir-badge ${isEvo ? 'evolve' : 'devolve'}">${dirLabel}</span>
            ${reqs ? `<div class="route-req-wrap">${reqs}</div>` : ''}
          </div>
          <button type="button" class="route-step-node" data-detail="${esc(target.slug)}">
            <img src="${esc(target.icon)}" alt="${esc(target.name)}" loading="lazy" />
            <div class="route-step-info">
              <div class="route-step-name">${esc(target.name)} <span class="tree-personality">(${esc(I18N.tPers(target.basePersonality))})</span></div>
              <div class="route-step-sub">#${target.number} · ${esc(I18N.tGen(target.generation))} · ${esc(I18N.tAttr(target.attribute))}</div>
            </div>
          </button>
        `;
      }).join('');

      return `
        <article class="route-card">
          <div class="route-card-head">
            <div>
              <div class="route-card-title">${label}</div>
              <div class="route-stats-meta">${meta}</div>
            </div>
            ${idx === 0 ? `<button type="button" class="btn-mini accent" data-save-team="${esc(fromD.slug)}" data-save-target="${esc(toD.slug)}">+ Guardar en Mi Equipo</button>` : ''}
          </div>
          <div class="route-timeline">
            ${startHtml}
            ${stepsHtml}
          </div>
        </article>
      `;
    }).join('');
  }

  // --- TAB 3: DIGIPEDIA ---
  function renderDexFilterChips() {
    const genBox = document.getElementById('dex-gen-filters');
    genBox.innerHTML = `<button type="button" class="chip-tab ${dexFilters.gen === '' ? 'active' : ''}" data-gen="">Todas las etapas</button>` +
      GENERATIONS.map((g) => `<button type="button" class="chip-tab ${dexFilters.gen === g.id ? 'active' : ''}" data-gen="${esc(g.id)}">${esc(I18N.tGen(g.id))}</button>`).join('');

    const attrBox = document.getElementById('dex-attr-filters');
    attrBox.innerHTML = `<button type="button" class="chip-tab ${dexFilters.attr === '' ? 'active' : ''}" data-attr="">Todos los atributos</button>` +
      ATTRIBUTES.map((a) => `<button type="button" class="chip-tab ${dexFilters.attr === a.id ? 'active' : ''}" data-attr="${esc(a.id)}">${esc(I18N.tAttr(a.id))}</button>`).join('');

    const extras = [
      { id: '', label: 'Todos' },
      { id: 'ridable', label: 'Montable' },
      { id: 'item', label: 'Objeto' },
      { id: 'jogress', label: I18N.getLang() === 'es' ? 'ADN / Jogress' : 'Jogress' },
      { id: 'owned', label: 'Obtenidos' },
      { id: 'missing', label: 'Faltantes' }
    ];
    const extraBox = document.getElementById('dex-extra-filters');
    extraBox.innerHTML = extras.map((ex) => `<button type="button" class="chip-tab ${dexFilters.extra === ex.id ? 'active' : ''}" data-extra="${ex.id}">${ex.label}</button>`).join('');

    const sortSel = document.getElementById('dex-sort');
    if (sortSel) {
      const optMap = {
        number: '# Digipedia',
        name: 'Nombre A–Z',
        total99: I18N.getLang() === 'es' ? 'Total Nv.99' : 'Total Lv.99',
        ATK: `${I18N.tStat('ATK')} ${I18N.getLang() === 'es' ? 'Nv.99' : 'Lv.99'}`,
        INT: `${I18N.tStat('INT')} ${I18N.getLang() === 'es' ? 'Nv.99' : 'Lv.99'}`,
        SPD: `${I18N.tStat('SPD')} ${I18N.getLang() === 'es' ? 'Nv.99' : 'Lv.99'}`,
        HP: `${I18N.tStat('HP')} ${I18N.getLang() === 'es' ? 'Nv.99' : 'Lv.99'}`
      };
      Array.from(sortSel.options).forEach((o) => {
        if (optMap[o.value]) o.textContent = optMap[o.value];
      });
    }
  }

  function filterAndSortDex() {
    const q = dexFilters.q.trim().toLowerCase();
    let res = ALL_LIST.filter((d) => {
      if (dexFilters.gen && d.generation !== dexFilters.gen) return false;
      if (dexFilters.attr && d.attribute !== dexFilters.attr) return false;
      const ec = d.evolutionCondition || {};
      if (dexFilters.extra === 'ridable' && !d.ridable) return false;
      if (dexFilters.extra === 'item' && !ec.requiredItem) return false;
      if (dexFilters.extra === 'jogress' && !(ec.jogressPartners && ec.jogressPartners.length)) return false;
      if (dexFilters.extra === 'owned' && !ownedSet.has(d.slug)) return false;
      if (dexFilters.extra === 'missing' && ownedSet.has(d.slug)) return false;
      if (q) {
        const hit =
          d.name.toLowerCase().includes(q) ||
          String(d.number).includes(q.replace(/^#/, '')) ||
          (d.type || '').toLowerCase().includes(q) ||
          I18N.tType(d.type).toLowerCase().includes(q) ||
          (d.basePersonality || '').toLowerCase().includes(q) ||
          I18N.tPers(d.basePersonality).toLowerCase().includes(q) ||
          (d.generation || '').toLowerCase().includes(q) ||
          I18N.tGen(d.generation).toLowerCase().includes(q) ||
          (d.attribute || '').toLowerCase().includes(q) ||
          I18N.tAttr(d.attribute).toLowerCase().includes(q) ||
          (d.traits || []).some((t) => t.toLowerCase().includes(q) || I18N.tTrait(t).toLowerCase().includes(q)) ||
          (d.specialSkills || []).some((s) => s.name.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });

    const sortKey = dexFilters.sort;
    res = res.slice().sort((a, b) => {
      if (sortKey === 'name') return a.name.localeCompare(b.name);
      if (sortKey === 'total99') return totalLv99(b) - totalLv99(a);
      if (STAT_KEYS.includes(sortKey)) return (b.stats[sortKey][1] || 0) - (a.stats[sortKey][1] || 0);
      return a.number - b.number;
    });

    return res;
  }

  function renderDex() {
    renderDexFilterChips();
    const ownedCount = ownedSet.size;
    document.getElementById('dex-owned-label').textContent = `${ownedCount} / ${ALL_LIST.length} obtenidos`;
    document.getElementById('dex-owned-bar').style.width = `${Math.round((ownedCount / ALL_LIST.length) * 100)}%`;

    const filtered = filterAndSortDex();
    document.getElementById('dex-count-label').textContent = `${filtered.length} ${filtered.length === 1 ? 'resultado' : 'resultados'}`;

    const grid = document.getElementById('dex-grid');
    if (!filtered.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><strong>Sin coincidencias</strong>Prueba cambiando los filtros o el texto de búsqueda.</div>`;
      document.getElementById('dex-load-more-wrap').classList.add('hidden');
      return;
    }

    const slice = filtered.slice(0, dexFilters.limit);
    grid.innerHTML = slice.map((d) => {
      const owned = ownedSet.has(d.slug);
      return `
        <article class="dex-card ${owned ? 'owned' : ''}">
          <div class="dex-card-top">
            <span class="dex-num">#${String(d.number).padStart(3, '0')}</span>
            <button type="button" class="dex-check-btn ${owned ? 'active' : ''}" data-own="${esc(d.slug)}" aria-label="${owned ? 'Desmarcar obtenido' : 'Marcar obtenido'}">${UI.check}</button>
          </div>
          <button type="button" class="dex-card-body" data-detail="${esc(d.slug)}">
            <img src="${esc(d.icon)}" alt="${esc(d.name)}" loading="lazy" />
            <div class="dex-name">${esc(d.name)}</div>
            <div class="dex-pers">${esc(I18N.tPers(d.basePersonality))}</div>
            <div class="dex-badges">
              ${genBadgeHtml(d.generation)}
              ${attrBadgeHtml(d.attribute)}
            </div>
          </button>
        </article>
      `;
    }).join('');

    const moreWrap = document.getElementById('dex-load-more-wrap');
    const moreBtn = document.getElementById('btn-dex-more');
    if (filtered.length > slice.length) {
      moreWrap.classList.remove('hidden');
      moreBtn.textContent = `Cargar más (${filtered.length - slice.length} restantes)`;
    } else {
      moreWrap.classList.add('hidden');
    }
  }

  // --- TAB 4: MI EQUIPO ---
  function renderTeam() {
    updateTeamBadge();
    const listEl = document.getElementById('team-list');
    const team = state.team || [];
    if (!team.length) {
      const isEs = I18N.getLang() === 'es';
      listEl.innerHTML = `
        <div class="empty-state team-empty">
          <div class="team-empty-mark" aria-hidden="true">${UI.tree}</div>
          <div class="team-empty-copy">
            <strong>${isEs ? 'Tu equipo empieza aquí' : 'Build your team here'}</strong>
            <p>${isEs ? 'Añade un Digimon y define su meta para tener a mano el siguiente paso de evolución.' : 'Add a Digimon and set a goal to keep its next evolution step close at hand.'}</p>
          </div>
          <button type="button" class="btn-primary team-empty-action" id="btn-team-empty-add">${UI.plus}<span>${isEs ? 'Añadir primer Digimon' : 'Add your first Digimon'}</span></button>
        </div>
      `;
      return;
    }

    listEl.innerHTML = team.map((entry) => {
      const cur = BY_SLUG[entry.currentSlug];
      if (!cur) return '';
      const tgt = entry.targetSlug && BY_SLUG[entry.targetSlug] ? BY_SLUG[entry.targetSlug] : null;
      let nextBoxHtml = '';

      if (tgt) {
        if (cur.slug === tgt.slug) {
          nextBoxHtml = `<div class="team-next-box done"><span><strong>${UI.check} ¡Meta alcanzada!</strong> Ya estás en ${esc(tgt.name)}.</span></div>`;
        } else {
          const info = PLANNER.getShortestStepInfo(cur.slug, tgt.slug);
          if (info) {
            const nextD = BY_SLUG[info.nextStep.to];
            const dirTxt = info.nextStep.direction === 'evolve' ? 'Digievolucionar a' : 'De-digievolucionar a';
            nextBoxHtml = `
              <div class="team-next-box">
                <span>Siguiente paso: ${dirTxt} <strong style="color:var(--accent)">${esc(nextD.name)}</strong> (${info.totalSteps} ${info.totalSteps === 1 ? 'paso' : 'pasos'})</span>
                <button type="button" class="btn-mini ok" data-team-step="${esc(entry.id)}" data-next-slug="${esc(nextD.slug)}">${UI.step} Avanzar</button>
              </div>
            `;
          } else {
            nextBoxHtml = `<div class="team-next-box"><span>No se encontró ruta entre ${esc(cur.name)} y ${esc(tgt.name)}.</span></div>`;
          }
        }
      }

      return `
        <article class="team-card">
          <div class="team-card-pair">
            <button type="button" class="team-digi-btn" data-detail="${esc(cur.slug)}">
              <img src="${esc(cur.icon)}" alt="${esc(cur.name)}" loading="lazy" />
              <div style="min-width:0">
                <div class="team-digi-role">Actual</div>
                <div class="team-digi-name">${esc(cur.name)}</div>
                <div class="team-digi-sub">${esc(I18N.tGen(cur.generation))} · ${esc(I18N.tPers(cur.basePersonality))}</div>
              </div>
            </button>
            ${tgt ? `
              <span class="team-arrow">${UI.arrowRight}</span>
              <button type="button" class="team-digi-btn" data-detail="${esc(tgt.slug)}">
                <img src="${esc(tgt.icon)}" alt="${esc(tgt.name)}" loading="lazy" />
                <div style="min-width:0">
                  <div class="team-digi-role">Meta</div>
                  <div class="team-digi-name">${esc(tgt.name)}</div>
                  <div class="team-digi-sub">${esc(I18N.tGen(tgt.generation))} · ${esc(I18N.tPers(tgt.basePersonality))}</div>
                </div>
              </button>
            ` : ''}
          </div>
          ${nextBoxHtml}
          ${entry.note ? `<div class="team-note">${esc(entry.note)}</div>` : ''}
          <div class="team-card-actions">
            ${tgt ? `<button type="button" class="btn-mini accent" data-team-route="${esc(entry.id)}">${UI.route} Ver ruta</button>` : ''}
            <button type="button" class="btn-mini" data-team-tree="${esc(cur.slug)}">${UI.tree} Ver árbol</button>
            <button type="button" class="btn-mini" data-team-advance="${esc(entry.id)}">${UI.step} Cambiar</button>
            <button type="button" class="btn-mini" data-team-edit="${esc(entry.id)}">${UI.edit} Editar</button>
            <button type="button" class="btn-mini danger" data-team-del="${esc(entry.id)}">${UI.trash}</button>
          </div>
        </article>
      `;
    }).join('');
  }

  // --- SINCRONIZACIÓN URL #team= ---
  function encodeTeamPayload(teamArr) {
    const compact = teamArr
      .filter((m) => BY_SLUG[m.currentSlug])
      .map((m) => [m.currentSlug, m.targetSlug || '', m.note || '']);
    const json = JSON.stringify(compact);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeTeamPayload(b64) {
    let s = b64.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const bin = atob(s);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const arr = JSON.parse(json);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((row) => Array.isArray(row) && BY_SLUG[row[0]])
      .map((row, idx) => ({
        id: `t_${Date.now()}_${idx}`,
        currentSlug: row[0],
        targetSlug: BY_SLUG[row[1]] ? row[1] : '',
        note: typeof row[2] === 'string' ? row[2].slice(0, 120) : '',
        createdAt: Date.now()
      }));
  }

  function makeTeamShareUrl() {
    const base = window.location.protocol.startsWith('http')
      ? `${window.location.origin}${window.location.pathname}`
      : PUBLIC_URL;
    return `${base}#team=${encodeTeamPayload(state.team || [])}`;
  }

  // --- MODAL: DETALLE DE DIGIMON ---
  function openDigiModal(slug) {
    const d = BY_SLUG[slug];
    if (!d) return;
    activeModalSlug = slug;
    const isEs = I18N.getLang() === 'es';
    const lvLbl = isEs ? 'Nv.' : 'Lv.';
    const owned = ownedSet.has(slug);
    const total1 = STAT_KEYS.reduce((s, k) => s + (d.stats[k] ? d.stats[k][0] : 0), 0);
    const total99 = totalLv99(d);
    const reqs = reqChipsHtml(d, state.routeOpts.discount);

    const maxStat = Math.max(1000, ...STAT_KEYS.map((k) => (d.stats[k] ? d.stats[k][1] : 0)));
    const statsHtml = STAT_KEYS.map((k) => {
      const [v1, v99] = d.stats[k] || [0, 0];
      const pct = Math.min(100, Math.round((v99 / maxStat) * 100));
      return `
        <div class="stat-row">
          <span class="stat-k">${esc(I18N.tStat(k))}</span>
          <div class="stat-bar-bg"><div class="stat-bar-fill" style="width:${pct}%"></div></div>
          <span class="stat-vals"><span>${v1} / </span>${v99}</span>
        </div>
      `;
    }).join('');

    function resistCells(keys, map, labelFn) {
      return keys.map((k) => {
        const val = map && map[k] != null ? Number(map[k]) : 1;
        let cls = '';
        if (val >= 1.5) cls = 'weak';
        else if (val === 0) cls = 'imm';
        else if (val < 1) cls = 'res';
        return `<div class="resist-cell ${cls}"><span class="rk">${esc(labelFn(k))}</span><span class="rv">${val}×</span></div>`;
      }).join('');
    }

    const traitsHtml = (d.traits || []).length
      ? d.traits.map((t) => `<span class="micro-tag">${esc(I18N.tTrait(t))}</span>`).join('')
      : '';

    const fromChips = (d.evolvesFrom || []).map((s) => BY_SLUG[s]).filter(Boolean).map((p) => `
      <button type="button" class="evo-chip" data-detail="${esc(p.slug)}">
        <img src="${esc(p.icon)}" alt="${esc(p.name)}" loading="lazy" />
        <span>${esc(p.name)}</span>
      </button>
    `).join('');

    const toChips = (d.evolvesTo || []).map((s) => BY_SLUG[s]).filter(Boolean).map((p) => `
      <button type="button" class="evo-chip" data-detail="${esc(p.slug)}">
        <img src="${esc(p.icon)}" alt="${esc(p.name)}" loading="lazy" />
        <span>${esc(p.name)}</span>
      </button>
    `).join('');

    function skillsHtml(arr, isAttach) {
      if (!arr || !arr.length) return `<p class="detail-desc" style="color:var(--muted)">Ninguna registrada.</p>`;
      return `<div class="skill-list">${arr.map((sk) => {
        const elColor = ELEMENT_COLORS[sk.element] || '#9BA2AE';
        const lvlTxt = isAttach && sk.level ? ` · ${lvLbl}${sk.level}` : '';
        const spLbl = isEs ? 'PM' : 'SP';
        const pwrLbl = isEs ? 'Pot.' : 'Pow';
        return `
          <div class="skill-card">
            <div class="skill-head">
              <span class="skill-name">${esc(sk.name)}</span>
              <span class="skill-meta" style="color:${elColor}">${esc(I18N.tElem(sk.element || ''))} · ${spLbl} ${sk.spCost || 0}${sk.power ? ` · ${pwrLbl} ${sk.power}` : ''}${lvlTxt}</span>
            </div>
            <p class="skill-desc">${esc(I18N.tSkillDesc(sk.description || ''))}</p>
          </div>
        `;
      }).join('')}</div>`;
    }

    const localizedDesc = I18N.tDesc(d.slug, d.description);
    const body = document.getElementById('modal-digi-body');
    body.innerHTML = `
      <div class="detail-hero">
        <div class="detail-sprite-wrap">
          <img src="${esc(d.icon)}" alt="${esc(d.name)}" />
        </div>
        <div class="detail-head-info">
          <div class="detail-num">#${String(d.number).padStart(3, '0')} · ${esc(I18N.tType(d.type || 'Digimon'))}</div>
          <h2 class="detail-name" id="modal-digi-title">${esc(d.name)}</h2>
          <div class="detail-chips">
            ${genBadgeHtml(d.generation)}
            ${attrBadgeHtml(d.attribute)}
            <span class="micro-tag">${esc(I18N.tPers(d.basePersonality))}</span>
            ${d.ridable ? `<span class="micro-tag" style="color:var(--accent-2);border-color:rgba(88,184,217,0.4)">${UI.ride} Montable</span>` : ''}
          </div>
        </div>
      </div>

      <div class="detail-actions">
        <button type="button" class="btn-mini ${owned ? 'ok' : ''}" id="modal-toggle-own" data-slug="${esc(d.slug)}">${UI.check} ${owned ? 'Obtenido' : 'Marcar obtenido'}</button>
        <button type="button" class="btn-mini accent" id="modal-open-tree" data-slug="${esc(d.slug)}">${UI.tree} Abrir en Árbol</button>
        <button type="button" class="btn-mini" id="modal-route-to" data-slug="${esc(d.slug)}">${UI.route} Ruta hasta aquí</button>
        <button type="button" class="btn-mini" id="modal-add-team" data-slug="${esc(d.slug)}">${UI.plus} A Mi Equipo</button>
      </div>

      ${traitsHtml ? `
        <div class="detail-section">
          <h3>Rasgos</h3>
          <div class="detail-chips">${traitsHtml}</div>
        </div>
      ` : ''}

      ${reqs ? `
        <div class="detail-section">
          <h3>Requisitos de Digievolución ${state.routeOpts.discount ? `(Desc. -${state.routeOpts.discount}% stats)` : ''}</h3>
          <div class="route-req-wrap">${reqs}</div>
        </div>
      ` : ''}

      <div class="detail-section">
        <h3>Evoluciona de (${(d.evolvesFrom || []).length})</h3>
        ${fromChips ? `<div class="evo-chip-grid">${fromChips}</div>` : `<p class="detail-desc" style="color:var(--muted)">Forma inicial (sin pre-evoluciones).</p>`}
      </div>

      <div class="detail-section">
        <h3>Evoluciona a (${(d.evolvesTo || []).length})</h3>
        ${toChips ? `<div class="evo-chip-grid">${toChips}</div>` : `<p class="detail-desc" style="color:var(--muted)">Etapa final (sin evoluciones posteriores).</p>`}
      </div>

      <div class="detail-section">
        <h3>Estadísticas (${lvLbl}1 / ${lvLbl}99) · Total ${total1} / ${total99}</h3>
        <div class="stats-table">${statsHtml}</div>
      </div>

      <div class="detail-section">
        <h3>Resistencias de Atributo</h3>
        <div class="resist-grid">${resistCells(RESIST_ATTR_KEYS, d.attributeResistances, I18N.tAttr)}</div>
      </div>

      <div class="detail-section">
        <h3>Resistencias Elementales</h3>
        <div class="resist-grid">${resistCells(RESIST_ELEM_KEYS, d.elementalResistances, I18N.tElem)}</div>
      </div>

      <div class="detail-section">
        <h3>Habilidades Especiales</h3>
        ${skillsHtml(d.specialSkills, false)}
      </div>

      <div class="detail-section">
        <h3>Habilidades Adjuntas</h3>
        ${skillsHtml(d.attachmentSkills, true)}
      </div>

      ${localizedDesc ? `
        <div class="detail-section">
          <h3>Descripción</h3>
          <p class="detail-desc">${esc(localizedDesc)}</p>
        </div>
      ` : ''}
    `;

    document.getElementById('modal-digi').classList.remove('hidden');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
    if (id === 'modal-digi') activeModalSlug = '';
  }

  // --- MODAL: EQUIPO (CREAR / EDITAR) ---
  function openTeamEditModal(opts) {
    const o = opts || {};
    const idInput = document.getElementById('team-edit-id');
    const noteInput = document.getElementById('team-note-input');
    const titleEl = document.getElementById('modal-team-title');

    if (o.entryId) {
      const existing = (state.team || []).find((m) => m.id === o.entryId);
      if (!existing) return;
      idInput.value = existing.id;
      teamEditDraft.currentSlug = existing.currentSlug;
      teamEditDraft.targetSlug = existing.targetSlug || '';
      noteInput.value = existing.note || '';
      titleEl.textContent = 'Editar miembro';
    } else {
      idInput.value = '';
      teamEditDraft.currentSlug = o.currentSlug && BY_SLUG[o.currentSlug] ? o.currentSlug : (state.treeRoot || 'nyaromon');
      teamEditDraft.targetSlug = o.targetSlug && BY_SLUG[o.targetSlug] ? o.targetSlug : '';
      noteInput.value = '';
      titleEl.textContent = 'Agregar a Mi Equipo';
    }

    renderSelectedPreview(document.getElementById('team-cur-preview'), teamEditDraft.currentSlug, 'Selecciona Digimon actual');
    renderSelectedPreview(document.getElementById('team-target-preview'), teamEditDraft.targetSlug, 'Sin meta definida');
    document.getElementById('team-cur-input').value = '';
    document.getElementById('team-target-input').value = '';
    document.getElementById('modal-team-edit').classList.remove('hidden');
  }

  // --- MODAL: AVANZAR / CAMBIAR ---
  function openAdvanceModal(entryId) {
    const entry = (state.team || []).find((m) => m.id === entryId);
    if (!entry) return;
    const cur = BY_SLUG[entry.currentSlug];
    if (!cur) return;

    const evos = (cur.evolvesTo || []).map((s) => BY_SLUG[s]).filter(Boolean);
    const devos = (cur.evolvesFrom || []).map((s) => BY_SLUG[s]).filter(Boolean);
    const body = document.getElementById('modal-advance-body');

    function renderGroup(title, arr) {
      if (!arr.length) return '';
      return `
        <div class="detail-section" style="margin-top:10px;padding-top:10px">
          <h3>${title}</h3>
          <div class="evo-chip-grid">
            ${arr.map((p) => `
              <button type="button" class="evo-chip" data-adv-id="${esc(entry.id)}" data-adv-slug="${esc(p.slug)}">
                <img src="${esc(p.icon)}" alt="${esc(p.name)}" />
                <span>${esc(p.name)}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }

    body.innerHTML = `
      <p class="card-desc" style="margin-bottom:6px">Elige a qué forma cambiar <strong>${esc(cur.name)}</strong>:</p>
      ${renderGroup(`Digievolucionar (${evos.length})`, evos)}
      ${renderGroup(`De-digievolucionar (${devos.length})`, devos)}
      ${!evos.length && !devos.length ? `<p class="detail-desc">No hay evoluciones directas.</p>` : ''}
    `;
    document.getElementById('modal-advance').classList.remove('hidden');
  }

  // --- MODAL: QR Y CRÉDITOS ---
  function openQrModal() {
    const qrBox = document.getElementById('qr-svg-container');
    qrBox.innerHTML = ICONS.renderQrSvg(PUBLIC_URL, 210);
    document.getElementById('qr-url-text').textContent = PUBLIC_URL;
    const isLocal = !window.location.href.startsWith(PUBLIC_URL);
    document.getElementById('qr-local-tip').classList.toggle('hidden', !isLocal);
    document.getElementById('modal-qr').classList.remove('hidden');
  }

  // --- DEEP LINKS HASH ---
  function handleInitialHash() {
    const hash = (window.location.hash || '').replace(/^#/, '');
    if (!hash) return;
    const eq = hash.indexOf('=');
    if (eq === -1) return;
    const key = hash.slice(0, eq);
    const val = decodeURIComponent(hash.slice(eq + 1));

    if (key === 'tree' && BY_SLUG[val]) {
      setTreeRoot(val, false);
    } else if (key === 'digi' && BY_SLUG[val]) {
      openDigiModal(val);
    } else if (key === 'route') {
      const [from, to] = val.split(',');
      if (BY_SLUG[from]) state.routeFrom = from;
      if (BY_SLUG[to]) state.routeTo = to;
      switchTab('routes');
    } else if (key === 'team') {
      try {
        const imported = decodeTeamPayload(val);
        if (imported.length) {
          const merge = confirm(`Este enlace contiene ${imported.length} miembro(s) de equipo.\n\nAceptar: agregar a tu equipo actual.\nCancelar: ignorar enlace.`);
          if (merge) {
            state.team = (state.team || []).concat(imported);
            saveState();
            switchTab('team');
            showToast(`Importados ${imported.length} Digimon a Mi Equipo`);
          }
          history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      } catch (_e) {
        showToast('El enlace del equipo no es válido');
      }
    }
  }

  // --- SERVICE WORKER ---
  function initServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (!window.location.protocol.startsWith('http')) return;
    const hadController = Boolean(navigator.serviceWorker.controller);
    if (hadController) {
      let reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloaded) return;
        reloaded = true;
        window.location.reload();
      });
    }
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
      swRegistration = reg;
      reg.update().catch(() => {});
    }).catch(() => {});

    navigator.serviceWorker.addEventListener('message', (event) => {
      const data = event.data || {};
      const status = document.getElementById('offline-status');
      const track = document.getElementById('offline-progress-track');
      const bar = document.getElementById('offline-progress-bar');
      const btn = document.getElementById('btn-precache-all');
      if (data.type === 'PRECACHE_PROGRESS') {
        track.classList.remove('hidden');
        const pct = Math.round((data.done / data.total) * 100);
        bar.style.width = `${pct}%`;
        status.textContent = `Descargando sprites: ${data.done} / ${data.total} (${pct}%)`;
      } else if (data.type === 'PRECACHE_DONE') {
        const saved = Math.max(0, data.total - (data.failed || 0));
        track.classList.remove('hidden');
        bar.style.width = '100%';
        status.textContent = data.failed
          ? `Guardados ${saved} de ${data.total} sprites. ${data.failed} no se pudieron descargar; puedes volver a intentarlo.`
          : `¡Listo! ${saved} / ${data.total} sprites guardados offline.`;
        btn.disabled = false;
        btn.textContent = data.failed ? 'Reintentar descarga' : 'Actualizado';
        showToast(data.failed ? `Se guardaron ${saved} sprites; ${data.failed} fallaron.` : 'Todos los sprites están listos para usar sin internet');
      }
    });
  }

  // --- INICIALIZACIÓN ---
  function hydrateStaticIcons() {
    document.getElementById('header-qr-icon').innerHTML = UI.qr;
    document.getElementById('tree-search-icon').innerHTML = UI.search;
    document.getElementById('route-from-icon').innerHTML = UI.search;
    document.getElementById('route-to-icon').innerHTML = UI.search;
    document.getElementById('icon-swap-route').innerHTML = UI.swapVert;
    document.getElementById('dex-search-icon').innerHTML = UI.search;
    document.getElementById('icon-add-team').innerHTML = UI.plus;
    document.getElementById('icon-share-team').innerHTML = UI.link;
    document.getElementById('icon-export-json').innerHTML = UI.download;
    document.getElementById('icon-import-json').innerHTML = UI.upload;
    document.getElementById('icon-offline').innerHTML = UI.offline;
    document.getElementById('nav-icon-tree').innerHTML = UI.tree;
    document.getElementById('nav-icon-routes').innerHTML = UI.route;
    document.getElementById('nav-icon-dex').innerHTML = UI.dex;
    document.getElementById('nav-icon-team').innerHTML = UI.team;
  }

  function bindEvents() {
    // Bottom nav
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Header lang & QR
    function updateLangLabels() {
      const isEs = I18N.getLang() === 'es';
      const langBtn = document.getElementById('btn-toggle-lang');
      if (langBtn) langBtn.textContent = isEs ? 'ES' : 'EN';
      const pills = document.querySelectorAll('#tree-category-pills .chip-tab');
      const labels = isEs
        ? { starters: 'Iniciales', it1: 'Entrenamiento I (7)', it2: 'Entrenamiento II (13)', recent: 'Recientes' }
        : { starters: 'Starters', it1: 'In-Training I (7)', it2: 'In-Training II (13)', recent: 'Recent' };
      pills.forEach((b) => {
        if (labels[b.dataset.cat]) b.textContent = labels[b.dataset.cat];
      });
    }
    updateLangLabels();
    document.getElementById('btn-toggle-lang').addEventListener('click', () => {
      const next = I18N.getLang() === 'es' ? 'en' : 'es';
      I18N.setLang(next);
      updateLangLabels();
      renderTreeQuickChips();
      renderTree();
      renderRoutePickers();
      renderRouteResults();
      renderDex();
      renderTeam();
      if (activeModalSlug && !document.getElementById('modal-digi').classList.contains('hidden')) {
        openDigiModal(activeModalSlug);
      }
      showToast(next === 'es' ? 'Idioma: Español' : 'Language: English');
    });

    document.getElementById('btn-open-qr').addEventListener('click', openQrModal);
    document.getElementById('btn-copy-url').addEventListener('click', () => copyText(PUBLIC_URL, 'Enlace copiado'));

    // Tree root autocomplete & categories
    wireAutocomplete(
      document.getElementById('tree-root-search'),
      document.getElementById('tree-root-dropdown'),
      (slug) => setTreeRoot(slug, true),
      document.getElementById('tree-search-clear')
    );

    document.getElementById('tree-category-pills').addEventListener('click', (e) => {
      const btn = e.target.closest('.chip-tab');
      if (!btn) return;
      state.treeCat = btn.dataset.cat;
      saveState();
      renderTreeQuickChips();
    });

    document.getElementById('tree-quick-chips').addEventListener('click', (e) => {
      const chip = e.target.closest('.starter-chip');
      if (!chip) return;
      setTreeRoot(chip.dataset.root, true);
    });

    // Tree controls
    document.getElementById('btn-dir-forward').addEventListener('click', () => {
      state.treeDir = 'forward';
      expandedPaths = new Set([state.treeRoot]);
      saveState();
      renderTree();
    });
    document.getElementById('btn-dir-backward').addEventListener('click', () => {
      state.treeDir = 'backward';
      expandedPaths = new Set([state.treeRoot]);
      saveState();
      renderTree();
    });
    document.getElementById('btn-toggle-reqs').addEventListener('click', () => {
      state.treeShowReqs = !state.treeShowReqs;
      saveState();
      renderTree();
    });
    document.getElementById('btn-expand-level').addEventListener('click', expandOneLevel);
    document.getElementById('btn-collapse-all').addEventListener('click', () => {
      expandedPaths = new Set([state.treeRoot]);
      renderTree();
    });
    document.getElementById('btn-root-detail').addEventListener('click', () => openDigiModal(state.treeRoot));

    // Tree interactions (event delegation)
    document.getElementById('tree-container').addEventListener('click', (e) => {
      const toggle = e.target.closest('.tree-toggle-btn[data-toggle]');
      if (toggle) {
        const key = toggle.dataset.toggle;
        if (expandedPaths.has(key)) expandedPaths.delete(key);
        else expandedPaths.add(key);
        renderTree();
        return;
      }
      const node = e.target.closest('[data-detail]');
      if (node) openDigiModal(node.dataset.detail);
    });

    // Routes pickers & options
    wireAutocomplete(
      document.getElementById('route-from-input'),
      document.getElementById('route-from-dropdown'),
      (slug) => {
        state.routeFrom = slug;
        saveState();
        renderRoutePickers();
        renderRouteResults();
      }
    );
    wireAutocomplete(
      document.getElementById('route-to-input'),
      document.getElementById('route-to-dropdown'),
      (slug) => {
        state.routeTo = slug;
        saveState();
        renderRoutePickers();
        renderRouteResults();
      }
    );
    document.getElementById('btn-swap-route').addEventListener('click', () => {
      const tmp = state.routeFrom;
      state.routeFrom = state.routeTo;
      state.routeTo = tmp;
      saveState();
      renderRoutePickers();
      renderRouteResults();
    });
    document.getElementById('route-team-shortcuts').addEventListener('click', (e) => {
      const btn = e.target.closest('.chip-tab[data-from]');
      if (!btn) return;
      state.routeFrom = btn.dataset.from;
      state.routeTo = btn.dataset.to;
      saveState();
      renderRoutePickers();
      renderRouteResults();
    });
    document.getElementById('opt-devolve').addEventListener('click', () => {
      state.routeOpts.allowDevolve = !state.routeOpts.allowDevolve;
      saveState();
      renderRoutePickers();
      renderRouteResults();
    });
    document.getElementById('opt-items').addEventListener('click', () => {
      state.routeOpts.allowItems = !state.routeOpts.allowItems;
      saveState();
      renderRoutePickers();
      renderRouteResults();
    });
    document.getElementById('opt-jogress').addEventListener('click', () => {
      state.routeOpts.allowJogress = !state.routeOpts.allowJogress;
      saveState();
      renderRoutePickers();
      renderRouteResults();
    });
    document.getElementById('opt-discount').addEventListener('change', (e) => {
      state.routeOpts.discount = Number(e.target.value) || 0;
      saveState();
      renderRouteResults();
      renderTree();
    });
    document.getElementById('route-results').addEventListener('click', (e) => {
      const saveBtn = e.target.closest('[data-save-team]');
      if (saveBtn) {
        state.team = state.team || [];
        state.team.push({
          id: `t_${Date.now()}`,
          currentSlug: saveBtn.dataset.saveTeam,
          targetSlug: saveBtn.dataset.saveTarget,
          note: '',
          createdAt: Date.now()
        });
        saveState();
        showToast('Ruta guardada en Mi Equipo');
        renderRoutePickers();
        return;
      }
      const node = e.target.closest('[data-detail]');
      if (node) openDigiModal(node.dataset.detail);
    });

    // Digipedia filters
    const dexInput = document.getElementById('dex-search-input');
    const dexClear = document.getElementById('dex-search-clear');
    dexInput.addEventListener('input', () => {
      dexFilters.q = dexInput.value;
      dexFilters.limit = DEX_PAGE_SIZE;
      dexClear.classList.toggle('hidden', !dexInput.value);
      renderDex();
    });
    dexClear.addEventListener('click', () => {
      dexInput.value = '';
      dexFilters.q = '';
      dexFilters.limit = DEX_PAGE_SIZE;
      dexClear.classList.add('hidden');
      renderDex();
    });
    document.getElementById('dex-gen-filters').addEventListener('click', (e) => {
      const b = e.target.closest('.chip-tab');
      if (!b) return;
      dexFilters.gen = b.dataset.gen;
      dexFilters.limit = DEX_PAGE_SIZE;
      renderDex();
    });
    document.getElementById('dex-attr-filters').addEventListener('click', (e) => {
      const b = e.target.closest('.chip-tab');
      if (!b) return;
      dexFilters.attr = b.dataset.attr;
      dexFilters.limit = DEX_PAGE_SIZE;
      renderDex();
    });
    document.getElementById('dex-extra-filters').addEventListener('click', (e) => {
      const b = e.target.closest('.chip-tab');
      if (!b) return;
      dexFilters.extra = b.dataset.extra;
      dexFilters.limit = DEX_PAGE_SIZE;
      renderDex();
    });
    document.getElementById('dex-sort').addEventListener('change', (e) => {
      dexFilters.sort = e.target.value;
      renderDex();
    });
    document.getElementById('btn-dex-more').addEventListener('click', () => {
      dexFilters.limit += DEX_PAGE_SIZE;
      renderDex();
    });
    document.getElementById('dex-grid').addEventListener('click', (e) => {
      const ownBtn = e.target.closest('[data-own]');
      if (ownBtn) {
        toggleOwned(ownBtn.dataset.own);
        return;
      }
      const card = e.target.closest('[data-detail]');
      if (card) openDigiModal(card.dataset.detail);
    });

    // Team actions
    document.getElementById('btn-add-team').addEventListener('click', () => openTeamEditModal());
    document.getElementById('team-list').addEventListener('click', (e) => {
      if (e.target.closest('#btn-team-empty-add')) {
        openTeamEditModal();
        return;
      }
      const stepBtn = e.target.closest('[data-team-step]');
      if (stepBtn) {
        const entry = (state.team || []).find((m) => m.id === stepBtn.dataset.teamStep);
        if (entry && BY_SLUG[stepBtn.dataset.nextSlug]) {
          entry.currentSlug = stepBtn.dataset.nextSlug;
          ownedSet.add(entry.currentSlug);
          saveState();
          renderTeam();
          showToast(`¡Actualizado a ${BY_SLUG[entry.currentSlug].name}!`);
        }
        return;
      }
      const routeBtn = e.target.closest('[data-team-route]');
      if (routeBtn) {
        const entry = (state.team || []).find((m) => m.id === routeBtn.dataset.teamRoute);
        if (entry) {
          state.routeFrom = entry.currentSlug;
          state.routeTo = entry.targetSlug || state.routeTo;
          switchTab('routes');
        }
        return;
      }
      const treeBtn = e.target.closest('[data-team-tree]');
      if (treeBtn) {
        setTreeRoot(treeBtn.dataset.teamTree, false);
        return;
      }
      const advBtn = e.target.closest('[data-team-advance]');
      if (advBtn) {
        openAdvanceModal(advBtn.dataset.teamAdvance);
        return;
      }
      const editBtn = e.target.closest('[data-team-edit]');
      if (editBtn) {
        openTeamEditModal({ entryId: editBtn.dataset.teamEdit });
        return;
      }
      const delBtn = e.target.closest('[data-team-del]');
      if (delBtn) {
        state.team = (state.team || []).filter((m) => m.id !== delBtn.dataset.teamDel);
        saveState();
        renderTeam();
        showToast('Miembro eliminado');
        return;
      }
      const detailBtn = e.target.closest('[data-detail]');
      if (detailBtn) openDigiModal(detailBtn.dataset.detail);
    });

    // Team edit form
    wireAutocomplete(
      document.getElementById('team-cur-input'),
      document.getElementById('team-cur-dropdown'),
      (slug) => {
        teamEditDraft.currentSlug = slug;
        renderSelectedPreview(document.getElementById('team-cur-preview'), slug, 'Selecciona Digimon actual');
      }
    );
    wireAutocomplete(
      document.getElementById('team-target-input'),
      document.getElementById('team-target-dropdown'),
      (slug) => {
        teamEditDraft.targetSlug = slug;
        renderSelectedPreview(document.getElementById('team-target-preview'), slug, 'Sin meta definida');
      }
    );
    document.getElementById('btn-clear-team-target').addEventListener('click', () => {
      teamEditDraft.targetSlug = '';
      renderSelectedPreview(document.getElementById('team-target-preview'), '', 'Sin meta definida');
    });
    document.getElementById('team-edit-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!BY_SLUG[teamEditDraft.currentSlug]) {
        showToast('Selecciona un Digimon actual válido');
        return;
      }
      const id = document.getElementById('team-edit-id').value;
      const note = document.getElementById('team-note-input').value.trim();
      state.team = state.team || [];
      if (id) {
        const entry = state.team.find((m) => m.id === id);
        if (entry) {
          entry.currentSlug = teamEditDraft.currentSlug;
          entry.targetSlug = teamEditDraft.targetSlug || '';
          entry.note = note;
        }
        showToast('Miembro actualizado');
      } else {
        state.team.push({
          id: `t_${Date.now()}`,
          currentSlug: teamEditDraft.currentSlug,
          targetSlug: teamEditDraft.targetSlug || '',
          note,
          createdAt: Date.now()
        });
        showToast('Agregado a Mi Equipo');
      }
      saveState();
      closeModal('modal-team-edit');
      renderTeam();
    });

    // Advance modal clicks
    document.getElementById('modal-advance-body').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-adv-id]');
      if (!btn) return;
      const entry = (state.team || []).find((m) => m.id === btn.dataset.advId);
      if (entry && BY_SLUG[btn.dataset.advSlug]) {
        entry.currentSlug = btn.dataset.advSlug;
        ownedSet.add(entry.currentSlug);
        saveState();
        closeModal('modal-advance');
        renderTeam();
        showToast(`Cambiado a ${BY_SLUG[entry.currentSlug].name}`);
      }
    });

    // Sync / Backup / Offline
    document.getElementById('btn-share-team-link').addEventListener('click', () => {
      if (!(state.team || []).length) {
        showToast('Agrega al menos un Digimon a Mi Equipo primero');
        return;
      }
      copyText(makeTeamShareUrl(), 'Enlace del equipo copiado — ábrelo en tu teléfono');
    });

    document.getElementById('btn-export-json').addEventListener('click', () => {
      const payload = {
        app: 'time-stranger-digipedia',
        version: 1,
        exportedAt: new Date().toISOString(),
        owned: Array.from(ownedSet),
        team: state.team || [],
        recentRoots: state.recentRoots || []
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'time-stranger-respaldo.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Respaldo JSON descargado');
    });

    const fileInput = document.getElementById('import-file-input');
    document.getElementById('btn-import-json').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (Array.isArray(parsed.owned)) {
            ownedSet = new Set(parsed.owned.filter((s) => BY_SLUG[s]));
          }
          if (Array.isArray(parsed.team)) {
            state.team = parsed.team.filter((m) => m && BY_SLUG[m.currentSlug]);
          }
          if (Array.isArray(parsed.recentRoots)) {
            state.recentRoots = parsed.recentRoots.filter((s) => BY_SLUG[s]).slice(0, 14);
          }
          saveState();
          renderTeam();
          renderDex();
          renderTreeQuickChips();
          showToast('Respaldo importado correctamente');
        } catch (_err) {
          showToast('Archivo JSON no válido');
        }
      };
      reader.readAsText(file);
      fileInput.value = '';
    });

    document.getElementById('btn-precache-all').addEventListener('click', () => {
      const status = document.getElementById('offline-status');
      const btn = document.getElementById('btn-precache-all');
      if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) {
        status.textContent = 'Disponible al abrir la app por HTTPS (GitHub Pages) o localhost y recargar.';
        showToast('Recarga la página por HTTPS/localhost para activar el caché offline');
        return;
      }
      btn.disabled = true;
      btn.textContent = 'Descargando…';
      const urls = ALL_LIST.map((d) => `./${d.icon}`);
      navigator.serviceWorker.controller.postMessage({ type: 'PRECACHE_ICONS', urls });
    });

    // Detail modal delegation
    document.getElementById('modal-digi-body').addEventListener('click', (e) => {
      const ownBtn = e.target.closest('#modal-toggle-own');
      if (ownBtn) {
        const slug = ownBtn.dataset.slug;
        toggleOwned(slug);
        openDigiModal(slug);
        return;
      }
      const treeBtn = e.target.closest('#modal-open-tree');
      if (treeBtn) {
        closeModal('modal-digi');
        setTreeRoot(treeBtn.dataset.slug, false);
        return;
      }
      const routeBtn = e.target.closest('#modal-route-to');
      if (routeBtn) {
        closeModal('modal-digi');
        state.routeFrom = state.treeRoot || 'nyaromon';
        state.routeTo = routeBtn.dataset.slug;
        switchTab('routes');
        return;
      }
      const teamBtn = e.target.closest('#modal-add-team');
      if (teamBtn) {
        closeModal('modal-digi');
        openTeamEditModal({ currentSlug: teamBtn.dataset.slug });
        return;
      }
      const evoBtn = e.target.closest('[data-detail]');
      if (evoBtn) {
        openDigiModal(evoBtn.dataset.detail);
      }
    });

    // Close modals
    const modalIds = ['modal-digi', 'modal-team-edit', 'modal-advance', 'modal-qr'];
    document.getElementById('btn-close-digi').addEventListener('click', () => closeModal('modal-digi'));
    document.getElementById('btn-close-team-edit').addEventListener('click', () => closeModal('modal-team-edit'));
    document.getElementById('btn-cancel-team-edit').addEventListener('click', () => closeModal('modal-team-edit'));
    document.getElementById('btn-close-advance').addEventListener('click', () => closeModal('modal-advance'));
    document.getElementById('btn-close-qr').addEventListener('click', () => closeModal('modal-qr'));

    modalIds.forEach((id) => {
      const el = document.getElementById(id);
      el.addEventListener('click', (e) => {
        if (e.target === el) closeModal(id);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        modalIds.forEach((id) => closeModal(id));
      }
    });
  }

  function init() {
    hydrateStaticIcons();
    bindEvents();
    renderTreeQuickChips();
    renderTree();
    renderRoutePickers();
    updateTeamBadge();
    if (state.tab !== 'tree') {
      switchTab(state.tab);
    }
    handleInitialHash();
    initServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
