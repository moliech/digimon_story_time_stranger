/* Motor de requisitos y cálculo de rutas óptimas (Dijkstra + Yen K-shortest) */
(function () {
  const STAT_ORDER = ['HP', 'SP', 'ATK', 'DEF', 'INT', 'SPI', 'SPD'];

  function formatConditions(digi, discountPct) {
    if (!digi || !digi.evolutionCondition) return [];
    const ec = digi.evolutionCondition;
    const pct = Math.max(0, Math.min(80, Number(discountPct) || 0));
    const i18n = window.TS_I18N;
    const isEs = !i18n || i18n.getLang() === 'es';
    const chips = [];

    if (ec.agentRank && ec.agentRank.value != null) {
      chips.push({
        kind: 'rank',
        label: `${isEs ? 'Rango de agente' : 'Agent Rank'} ${ec.agentRank.op || '>='} ${ec.agentRank.value}`
      });
    }

    if (ec.talent && ec.talent.value != null) {
      chips.push({
        kind: 'talent',
        label: `${isEs ? 'Talento' : 'Talent'} ${ec.talent.op || '>='} ${ec.talent.value}`
      });
    }

    if (ec.stats && typeof ec.stats === 'object') {
      for (const k of STAT_ORDER) {
        const cond = ec.stats[k];
        if (!cond || cond.value == null) continue;
        const base = Number(cond.value);
        const reduced = pct > 0 ? Math.ceil(base * (1 - pct / 100)) : base;
        const kLabel = i18n ? i18n.tStat(k) : k;
        chips.push({
          kind: 'stat',
          stat: k,
          baseValue: base,
          value: reduced,
          discounted: pct > 0 && reduced < base,
          label: `${kLabel} ${cond.op || '>='} ${reduced}`,
          rawLabel: `${kLabel} ${cond.op || '>='} ${base}`
        });
      }
    }

    if (ec.requiredItem) {
      const itemLabel = i18n ? i18n.tItem(ec.requiredItem) : ec.requiredItem;
      chips.push({
        kind: 'item',
        label: `${isEs ? 'Objeto' : 'Item'}: ${itemLabel}`
      });
    }

    if (Array.isArray(ec.agentSkills) && ec.agentSkills.length) {
      for (const s of ec.agentSkills) {
        const catLabel = i18n ? i18n.tAgentCat(s.category) : s.category;
        chips.push({
          kind: 'skill',
          label: `${catLabel} ≥ ${s.value}`
        });
      }
    }

    if (Array.isArray(ec.jogressPartners) && ec.jogressPartners.length) {
      const names = ec.jogressPartners
        .map((p) => {
          const pers = p.personality && i18n ? i18n.tPers(p.personality) : p.personality;
          return pers ? `${p.name} (${pers})` : p.name;
        })
        .join(' + ');
      chips.push({
        kind: 'jogress',
        partners: ec.jogressPartners,
        label: `${isEs ? 'ADN / Jogress' : 'Jogress'}: ${names}`
      });
    }

    return chips;
  }

  function buildNeighbors(slug, options, bannedEdges) {
    const bySlug = window.TS_DATA.bySlug;
    const d = bySlug[slug];
    if (!d) return [];
    const allowDevolve = options.allowDevolve !== false;
    const allowItems = options.allowItems !== false;
    const allowJogress = options.allowJogress !== false;
    const out = [];

    if (Array.isArray(d.evolvesTo)) {
      for (const targetSlug of d.evolvesTo) {
        const edgeKey = `${slug}>${targetSlug}:e`;
        if (bannedEdges && bannedEdges.has(edgeKey)) continue;
        const target = bySlug[targetSlug];
        if (!target) continue;
        const ec = target.evolutionCondition || {};
        const hasItem = Boolean(ec.requiredItem);
        const hasJogress = Array.isArray(ec.jogressPartners) && ec.jogressPartners.length > 0;
        if (!allowItems && hasItem) continue;
        if (!allowJogress && hasJogress) continue;
        const cost = 105 + (hasItem ? 120 : 0) + (hasJogress ? 180 : 0);
        out.push({ to: targetSlug, direction: 'evolve', cost });
      }
    }

    if (allowDevolve && Array.isArray(d.evolvesFrom)) {
      for (const prevSlug of d.evolvesFrom) {
        const edgeKey = `${slug}>${prevSlug}:d`;
        if (bannedEdges && bannedEdges.has(edgeKey)) continue;
        if (!bySlug[prevSlug]) continue;
        out.push({ to: prevSlug, direction: 'devolve', cost: 100 });
      }
    }

    return out;
  }

  function dijkstra(startSlug, goalSlug, options, bannedNodes, bannedEdges) {
    if (bannedNodes && bannedNodes.has(startSlug)) return null;
    const dist = Object.create(null);
    const prev = Object.create(null);
    const visited = new Set();

    dist[startSlug] = 0;
    // Simple binary-heap-free priority queue (475 nodes max — super fast)
    const queue = [{ slug: startSlug, cost: 0 }];

    while (queue.length > 0) {
      let bestIdx = 0;
      for (let i = 1; i < queue.length; i++) {
        if (queue[i].cost < queue[bestIdx].cost) bestIdx = i;
      }
      const cur = queue.splice(bestIdx, 1)[0];
      if (visited.has(cur.slug)) continue;
      visited.add(cur.slug);

      if (cur.slug === goalSlug) {
        const steps = [];
        let node = goalSlug;
        while (node !== startSlug) {
          const p = prev[node];
          steps.push({ from: p.from, to: node, direction: p.direction, cost: p.cost });
          node = p.from;
        }
        steps.reverse();
        return steps;
      }

      const neighbors = buildNeighbors(cur.slug, options, bannedEdges);
      for (const nb of neighbors) {
        if (visited.has(nb.to)) continue;
        if (bannedNodes && bannedNodes.has(nb.to)) continue;
        const alt = cur.cost + nb.cost;
        if (dist[nb.to] === undefined || alt < dist[nb.to]) {
          dist[nb.to] = alt;
          prev[nb.to] = { from: cur.slug, direction: nb.direction, cost: nb.cost };
          queue.push({ slug: nb.to, cost: alt });
        }
      }
    }

    return null;
  }

  function pathSignature(steps) {
    return steps.map((s) => `${s.from}:${s.direction}>${s.to}`).join('|');
  }

  function summarizeRoute(steps) {
    let totalCost = 0;
    let evolves = 0;
    let devolves = 0;
    for (const s of steps) {
      totalCost += s.cost;
      if (s.direction === 'evolve') evolves++;
      else devolves++;
    }
    return { steps, totalCost, evolves, devolves };
  }

  function findRoutes(fromSlug, toSlug, options) {
    const opts = Object.assign(
      { allowDevolve: true, allowItems: true, allowJogress: true, maxRoutes: 3 },
      options || {}
    );
    const bySlug = window.TS_DATA.bySlug;
    if (!fromSlug || !toSlug || !bySlug[fromSlug] || !bySlug[toSlug]) return [];
    if (fromSlug === toSlug) return [];

    const first = dijkstra(fromSlug, toSlug, opts, null, null);
    if (!first) return [];

    const A = [first];
    const seen = new Set([pathSignature(first)]);
    const B = [];
    const maxK = Math.max(1, opts.maxRoutes || 3);

    for (let k = 1; k < maxK; k++) {
      const prevPath = A[k - 1];
      for (let i = 0; i < prevPath.length; i++) {
        const spurNode = prevPath[i].from;
        const rootSteps = prevPath.slice(0, i);

        const bannedEdges = new Set();
        for (const p of A) {
          if (p.length > i) {
            let sameRoot = true;
            for (let j = 0; j < i; j++) {
              if (p[j].from !== rootSteps[j].from || p[j].to !== rootSteps[j].to || p[j].direction !== rootSteps[j].direction) {
                sameRoot = false;
                break;
              }
            }
            if (sameRoot) {
              const dirCode = p[i].direction === 'evolve' ? 'e' : 'd';
              bannedEdges.add(`${p[i].from}>${p[i].to}:${dirCode}`);
            }
          }
        }

        const bannedNodes = new Set();
        for (const rs of rootSteps) {
          bannedNodes.add(rs.from);
        }

        const spurPath = dijkstra(spurNode, toSlug, opts, bannedNodes, bannedEdges);
        if (spurPath) {
          const totalSteps = rootSteps.concat(spurPath);
          const sig = pathSignature(totalSteps);
          if (!seen.has(sig)) {
            seen.add(sig);
            let cost = 0;
            for (const s of totalSteps) cost += s.cost;
            B.push({ steps: totalSteps, cost });
          }
        }
      }

      if (B.length === 0) break;
      B.sort((a, b) => a.cost - b.cost || a.steps.length - b.steps.length);
      A.push(B.shift().steps);
    }

    return A.map(summarizeRoute);
  }

  function getShortestStepInfo(fromSlug, toSlug) {
    const routes = findRoutes(fromSlug, toSlug, {
      allowDevolve: true,
      allowItems: true,
      allowJogress: true,
      maxRoutes: 1
    });
    if (!routes.length) return null;
    const r = routes[0];
    return {
      totalSteps: r.steps.length,
      nextStep: r.steps[0],
      route: r
    };
  }

  window.TS_PLANNER = {
    formatConditions,
    findRoutes,
    getShortestStepInfo
  };
})();
