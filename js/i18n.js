/* Localización Español / Inglés para Digimon Story: Time Stranger */
(function () {
  const LANG_KEY = 'ts_digipedia_lang_v1';

  let currentLang = 'es';
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'es') currentLang = saved;
  } catch (_e) {}

  function getLang() {
    return currentLang;
  }

  function setLang(lang) {
    currentLang = lang === 'en' ? 'en' : 'es';
    try {
      localStorage.setItem(LANG_KEY, currentLang);
    } catch (_e) {}
    return currentLang;
  }

  const GEN_ES = {
    'In-Training I': 'En entrenamiento I',
    'In-Training II': 'En entrenamiento II',
    'Rookie': 'Novato',
    'Champion': 'Campeón',
    'Armor': 'Armadura',
    'Hybrid': 'Híbrido',
    'Ultimate': 'Definitivo',
    'Mega': 'Mega',
    'Mega +': 'Mega +'
  };

  const ATTR_ES = {
    'Vaccine': 'Vacuna',
    'Data': 'Datos',
    'Virus': 'Virus',
    'Free': 'Libre',
    'Variable': 'Variable',
    'Unknown': 'Desconocido',
    'No Data': 'Sin atributo'
  };

  const PERS_ES = {
    'Brave': 'Valiente',
    'Zealous': 'Entusiasta',
    'Daring': 'Audaz',
    'Reckless': 'Temerario',
    'Adoring': 'Cariñoso',
    'Devoted': 'Devoto',
    'Tolerant': 'Tolerante',
    'Overprotective': 'Sobreprotector',
    'Friendly': 'Amigable',
    'Sociable': 'Sociable',
    'Opportunistic': 'Oportunista',
    'Compassionate': 'Compasivo',
    'Astute': 'Astuto',
    'Strategic': 'Estratégico',
    'Enlightened': 'Iluminado',
    'Sly': 'Pícaro'
  };

  const AGENT_CAT_ES = {
    'Valor': 'Valor',
    'Philanthropy': 'Filantropía',
    'Amicability': 'Amabilidad',
    'Wisdom': 'Sabiduría'
  };

  const STAT_ES = {
    'HP': 'PS',
    'SP': 'PM',
    'ATK': 'ATQ',
    'DEF': 'DEF',
    'INT': 'INT',
    'SPI': 'ESP',
    'SPD': 'VEL',
    'ACU': 'PRE',
    'EVA': 'EVA',
    'CRT Rate': 'Crítico',
    'CRT': 'Crítico',
    'Max HP': 'PS máx.'
  };

  const ELEM_ES = {
    'Fire': 'Fuego',
    'Water': 'Agua',
    'Plant': 'Planta',
    'Ice': 'Hielo',
    'Electricity': 'Electricidad',
    'Earth': 'Tierra',
    'Steel': 'Acero',
    'Wind': 'Viento',
    'Light': 'Luz',
    'Dark': 'Oscuridad',
    'Null': 'Nulo',
    'Buff': 'Mejora',
    'Debuff': 'Debilitamiento',
    'Recovery': 'Curación',
    'Heal': 'Curación'
  };

  const ITEM_ES = {
    'Digi-Egg of Courage': 'Digi-Huevo del Valor',
    'Digi-Egg of Friendship': 'Digi-Huevo de la Amistad',
    'Digi-Egg of Love': 'Digi-Huevo del Amor',
    'Digi-Egg of Sincerity': 'Digi-Huevo de la Sinceridad',
    'Digi-Egg of Knowledge': 'Digi-Huevo del Conocimiento',
    'Digi-Egg of Reliability': 'Digi-Huevo de la Fiabilidad',
    'Digi-Egg of Hope': 'Digi-Huevo de la Esperanza',
    'Digi-Egg of Light': 'Digi-Huevo de la Luz',
    'Digi-Egg of Miracles': 'Digi-Huevo de los Milagros',
    'Digi-Egg of Destiny': 'Digi-Huevo del Destino',
    'Human Spirit of Flame': 'Espíritu Humano del Fuego',
    'Beast Spirit of Flame': 'Espíritu Bestia del Fuego',
    'Human Spirit of Light': 'Espíritu Humano de la Luz',
    'Beast Spirit of Light': 'Espíritu Bestia de la Luz',
    'Omni Blade': 'Espada Omni'
  };

  const TYPE_ES = {
    'Abnormal': 'Anormal',
    'Alien': 'Alienígena',
    'Amphibian': 'Anfibio',
    'Ancient Beast': 'Bestia Antigua',
    'Ancient Bird': 'Ave Antigua',
    'Ancient Crustacean': 'Crustáceo Antiguo',
    'Ancient Dragon': 'Dragón Antiguo',
    'Ancient Dragon Man': 'Hombre Dragón Antiguo',
    'Ancient Fish': 'Pez Antiguo',
    'Ancient Holy Knight': 'Caballero Sagrado Antiguo',
    'Ancient Mutant': 'Mutante Antiguo',
    'Android': 'Androide',
    'Angel': 'Ángel',
    'Aquatic': 'Acuático',
    'Aquatic Beast Man': 'Hombre Bestia Acuático',
    'Armored Dragon': 'Dragón Acorazado',
    'Baby Bird': 'Ave Cría',
    'Beast': 'Bestia',
    'Beast Dragon': 'Dragón Bestia',
    'Beast Knight': 'Caballero Bestia',
    'Beast Man': 'Hombre Bestia',
    'Bird': 'Ave',
    'Bird Man': 'Hombre Ave',
    'Bulb': 'Bulbo',
    'Carnivorous Vegetation': 'Vegetación Carnívora',
    'Ceratopsian': 'Ceratopsio',
    'Cherub': 'Querubín',
    'Composite': 'Compuesto',
    'Crustacean': 'Crustáceo',
    'Dark Angel': 'Ángel Caído',
    'Dark Beast': 'Bestia Oscura',
    'Dark Dragon': 'Dragón Oscuro',
    'Dark Knight': 'Caballero Oscuro',
    'Deity': 'Deidad',
    'Demon': 'Demonio',
    'Demon God': 'Dios Demonio',
    'Dinosaur': 'Dinosaurio',
    'Dragon': 'Dragón',
    'Dragon Man': 'Hombre Dragón',
    'Dragon Warrior': 'Guerrero Dragón',
    'Earth Dragon': 'Dragón de Tierra',
    'Evil Dragon': 'Dragón Malvado',
    'Evil King': 'Rey Malvado',
    'Fire': 'Fuego',
    'Galaxy': 'Galaxia',
    'Ghost': 'Fantasma',
    'Giant Bird': 'Ave Gigante',
    'Great Angel': 'Gran Ángel',
    'High Angel': 'Arcángel',
    'Holy Beast': 'Bestia Sagrada',
    'Holy Bird': 'Ave Sagrada',
    'Holy Dragon': 'Dragón Sagrado',
    'Holy Knight': 'Caballero Sagrado',
    'Holy Sword': 'Espada Sagrada',
    'Ice-Snow': 'Hielo y Nieve',
    'Insectoid': 'Insectoide',
    'Invader': 'Invasor',
    'Larva': 'Larva',
    'Lesser': 'Menor',
    'Little Devil': 'Diablillo',
    'Machine': 'Máquina',
    'Machine Dragon': 'Dragón Máquina',
    'Magic Warrior': 'Guerrero Mágico',
    'Mammal': 'Mamífero',
    'Mineral': 'Mineral',
    'Mini Dragon': 'Mini Dragón',
    'Mollusk': 'Molusco',
    'Mutant': 'Mutante',
    'Mysterious Beast': 'Bestia Misteriosa',
    'Mysterious Bird': 'Ave Misteriosa',
    'Mythical Beast': 'Bestia Mítica',
    'Mythical Dragon': 'Dragón Mítico',
    'No Data': 'Sin datos',
    'Ore': 'Mena',
    'Perfect': 'Perfecto',
    'Pixie': 'Hada',
    'Plesiosaur': 'Plesiosaurio',
    'Puppet': 'Marioneta',
    'Rare Animal': 'Animal Raro',
    'Reptile': 'Reptil',
    'Sea Animal': 'Animal Marino',
    'Sea Beast': 'Bestia Marina',
    'Seraph': 'Serafín',
    'Shining Dragon': 'Dragón Radiante',
    'Sky Dragon': 'Dragón del Cielo',
    'Slime': 'Limo',
    'Super Angel': 'Súper Ángel',
    'Undead': 'No muerto',
    'Unidentified': 'No identificado',
    'Unique': 'Único',
    'Vegetation': 'Vegetación',
    'Virtue': 'Virtud',
    'Warrior': 'Guerrero',
    'Weapon': 'Arma',
    'Wizard': 'Mago'
  };

  const TRAIT_ES = {
    'Alien': 'Alienígena',
    'Amphibian': 'Anfibio',
    'Ancient': 'Antiguo',
    'Angel': 'Ángel',
    'Antibody': 'Anticuerpo',
    'Aquatic': 'Acuático',
    'Beast': 'Bestia',
    'Bird': 'Ave',
    'Deity': 'Deidad',
    'Demon': 'Demonio',
    'Dinosaur': 'Dinosaurio',
    'Dragon': 'Dragón',
    'Evil': 'Malvado',
    'Fire': 'Fuego',
    'Fish': 'Pez',
    'Holy': 'Sagrado',
    'Humanoid': 'Humanoide',
    'Ice': 'Hielo',
    'Immortal': 'Inmortal',
    'Insectoid': 'Insectoide',
    'Knight': 'Caballero',
    'Large': 'Grande',
    'Machine': 'Máquina',
    'Magic': 'Mágico',
    'Medium': 'Mediano',
    'Mineral': 'Mineral',
    'Mollusk': 'Molusco',
    'Mythical': 'Mítico',
    'Olympos XII': 'Doce Olímpicos',
    'Pixie': 'Hada',
    'Puppet': 'Marioneta',
    'Reptile': 'Reptil',
    'Royal Knight': 'Caballero Real',
    'Seven Great Demon Lords': 'Siete Grandes Señores Demonio',
    'Small': 'Pequeño',
    'Spirit': 'Espíritu',
    'Steel': 'Acero',
    'Titan': 'Titán',
    'Unknown': 'Desconocido',
    'Vegetation': 'Vegetación',
    'Warrior': 'Guerrero',
    'Weapon': 'Arma'
  };

  const TARGET_ES = {
    '1 enemy': '1 enemigo',
    'All enemies': 'Todos los enemigos',
    '1 ally': '1 aliado',
    'All allies': 'Todos los aliados',
    '1 enemy or ally': '1 enemigo o aliado',
    'User': 'Usuario'
  };

  const STATUS_ES = {
    'Status Abnormality Immunity': 'Inmunidad a estados alterados',
    'Stat Debuff Immunity': 'Inmunidad a debilitamientos',
    'Immobilized next turn': 'Inmovilizado el siguiente turno',
    'Deadly Poison': 'Veneno mortal',
    'Deep Slumber': 'Sueño profundo',
    'Instant Death': 'Muerte instantánea',
    'Charge Physical': 'Carga Física',
    'Charge Magic': 'Carga Mágica',
    'Reflect Physical': 'Reflejo Físico',
    'Reflect Magic': 'Reflejo Mágico',
    'Crystallization': 'Cristalización',
    'Immobilization': 'Inmovilización',
    'Paralysis': 'Parálisis',
    'Confusion': 'Confusión',
    'Chaos': 'Caos',
    'Poison': 'Veneno',
    'Injury': 'Herida',
    'Disease': 'Enfermedad',
    'Sleep': 'Sueño',
    'Guts': 'Agallas',
    'Reverse': 'Inversión',
    'Taunting': 'Provocación'
  };

  function mapStatsList(raw) {
    return raw
      .split('/')
      .map((s) => STAT_ES[s.trim()] || s.trim())
      .join('/');
  }

  function mapElem(raw) {
    return ELEM_ES[raw] || raw;
  }

  function mapStatusList(raw) {
    let out = raw.trim();
    const keys = Object.keys(STATUS_ES).sort((a, b) => b.length - a.length);
    for (const k of keys) {
      out = out.replace(new RegExp(`\\b${k}\\b`, 'g'), STATUS_ES[k]);
    }
    return out.replace(/\s*&\s*/g, ' y ');
  }

  function formatTurns(n, word) {
    const num = Number(n);
    if (word === 'turn(s)') return `${num} turno(s)`;
    return num === 1 ? '1 turno' : `${num} turnos`;
  }

  function translateAttackCore(str) {
    let s = str;
    // Random attack special phrase
    s = s.replace(
      /Performs phys\. attack of random power\/element\/effect:[\s\S]*$/i,
      (full) => {
        if (/Steel[\s\S]*Mineral[\s\S]*Null[\s\S]*Weapon[\s\S]*Electricity[\s\S]*Amphibian/i.test(full)) {
          return 'Ataque físico de potencia, elemento y efecto aleatorios: • Pot. 110 Acero (más daño a rasgo Mineral; anula desventaja de afinidad). • Pot. 100 Nulo (más daño a rasgo Arma; 20% Crítico). • Pot. 105 Electricidad (más daño a rasgo Anfibio).';
        }
        return full.replace(/Performs phys\. attack of random power\/element\/effect:/i, 'Ataque físico de potencia, elemento y efecto aleatorios:');
      }
    );

    // Either ... or ...
    s = s.replace(
      /Either Performs ([A-Za-z]+) (physical|magic) attack at power (\d+), or (\d+)% chance of (\d+)% (boost|reduction) to ([A-Za-z/]+) for (\d+) (turn\(s\)|turns?)\./i,
      (_m, elem, kind, pwr, prob, pct, dir, stats, t, tw) => {
        const sign = dir.toLowerCase() === 'boost' ? '+' : '-';
        const k = kind.toLowerCase() === 'physical' ? 'físico' : 'mágico';
        return `Ejecuta un ataque ${k} de ${mapElem(elem)} (pot. ${pwr}), o tiene ${prob}% prob. de ${sign}${pct}% a ${mapStatsList(stats)} durante ${formatTurns(t, tw)}.`;
      }
    );

    // Performs <Elem> (physical|magic) attack at power <N> ...
    s = s.replace(
      /Performs ([A-Za-z]+) (physical|magic) attack at power (\d+)(?:\s*x\s*(\d+)(?:～(\d+))?\s*hits?|\s*or\s*(\d+))?\./gi,
      (_m, elem, kind, pwr, h1, h2, altPwr) => {
        const k = kind.toLowerCase() === 'physical' ? 'físico' : 'mágico';
        let extra = '';
        if (h1 && h2) extra = ` × ${h1}–${h2} golpes`;
        else if (h1) extra = ` × ${h1} golpes`;
        else if (altPwr) extra = ` o ${altPwr}`;
        return `Ataque ${k} de ${mapElem(elem)} con potencia ${pwr}${extra}.`;
      }
    );

    // Counters
    s = s.replace(
      /Activates Counter Physical Upon receiving a physical attack, counters with a(?:n)? ([A-Za-z]+) (physical|magic) attack at power (\d+)\./gi,
      (_m, elem, kind, pwr) =>
        `Activa Contraataque Físico: al recibir un ataque físico, contraataca con un ataque ${kind.toLowerCase() === 'physical' ? 'físico' : 'mágico'} de ${mapElem(elem)} (pot. ${pwr}).`
    );
    s = s.replace(
      /Upon receiving a physical attack, counters against all enemies with a(?:n)? ([A-Za-z]+) (physical|magic) attack at power (\d+)\./gi,
      (_m, elem, kind, pwr) =>
        `Al recibir un ataque físico, contraataca a todos los enemigos con un ataque ${kind.toLowerCase() === 'physical' ? 'físico' : 'mágico'} de ${mapElem(elem)} (pot. ${pwr}).`
    );
    s = s.replace(
      /Upon receiving a physical attack, counters with a(?:n)? ([A-Za-z]+) (physical|magic) attack at power (\d+)\./gi,
      (_m, elem, kind, pwr) =>
        `Al recibir un ataque físico, contraataca con un ataque ${kind.toLowerCase() === 'physical' ? 'físico' : 'mágico'} de ${mapElem(elem)} (pot. ${pwr}).`
    );
    s = s.replace(/Activates Counter Physical\./gi, 'Activa Contraataque Físico.');

    return s;
  }

  function tSkillDesc(desc) {
    if (!desc || currentLang === 'en') return desc || '';
    let s = desc.trim();

    // [Target: ...]
    s = s.replace(/^\[Target:\s*([^\]]+)\]\s*/i, (_m, tgt) => {
      const t = TARGET_ES[tgt.trim()] || tgt.trim();
      return `[Objetivo: ${t}] `;
    });

    // Core attacks & counters
    s = translateAttackCore(s);

    // Accuracy / Crit / Always hits
    s = s.replace(/(\d+)% ACU\./g, '$1% PRE.');
    s = s.replace(/(\d+)% CRT Rate\./g, '$1% Crítico.');
    s = s.replace(/Always hits\./g, 'Nunca falla.');

    // Combined stat + status/res clauses
    s = s.replace(
      /(\d+)% chance of (\d+)% reduction to SPD & applying Paralysis for (\d+) (turn\(s\)|turns?)\./gi,
      (_m, prob, pct, t, tw) => `${prob}% prob. de -${pct}% a VEL y aplicar Parálisis durante ${formatTurns(t, tw)}.`
    );
    s = s.replace(
      /(\d+)% chance of (\d+)% reduction to SPI & (\d+)% reduction to ACU for (\d+) (turn\(s\)|turns?)\./gi,
      (_m, prob, p1, p2, t, tw) => `${prob}% prob. de -${p1}% a ESP y -${p2}% a PRE durante ${formatTurns(t, tw)}.`
    );
    s = s.replace(
      /(\d+)% chance of reduction to ([A-Za-z]+) resistance\/(\d+)% reduction to ([A-Za-z/]+) for (\d+) (turn\(s\)|turns?)\./gi,
      (_m, prob, elem, pct, stats, t, tw) =>
        `${prob}% prob. de reducir resistencia a ${mapElem(elem)} y -${pct}% a ${mapStatsList(stats)} durante ${formatTurns(t, tw)}.`
    );

    // Special user self-stat reductions / dmg taken
    s = s.replace(
      /(\d+)% chance to apply (\d+)% reduction to user's ([A-Za-z/]+) for (\d+) (turn\(s\)|turns?)\./gi,
      (_m, prob, pct, stats, t, tw) => `${prob}% prob. de -${pct}% a ${mapStatsList(stats)} del usuario durante ${formatTurns(t, tw)}.`
    );
    s = s.replace(
      /(\d+)% chance of (\d+)% reduction to user's Max HP for (\d+) (turn\(s\)|turns?)\./gi,
      (_m, prob, pct, t, tw) => `${prob}% prob. de -${pct}% a PS máx. del usuario durante ${formatTurns(t, tw)}.`
    );
    s = s.replace(
      /(\d+)% chance of (\d+)% reduction to user's ([A-Za-z/]+) for (\d+) (turn\(s\)|turns?)\./gi,
      (_m, prob, pct, stats, t, tw) => `${prob}% prob. de -${pct}% a ${mapStatsList(stats)} del usuario durante ${formatTurns(t, tw)}.`
    );
    s = s.replace(
      /(\d+)% chance of (\d+)% reduction to all user's stats for (\d+) (turn\(s\)|turns?)\./gi,
      (_m, prob, pct, t, tw) => `${prob}% prob. de -${pct}% a todas las estadísticas del usuario durante ${formatTurns(t, tw)}.`
    );
    s = s.replace(
      /(\d+)% chance of (\d+)% reduction to physical\/magic damage taken for (\d+) (turn\(s\)|turns?)\./gi,
      (_m, prob, pct, t, tw) => `${prob}% prob. de reducir en ${pct}% el daño físico/mágico recibido durante ${formatTurns(t, tw)}.`
    );

    // Elemental resistance boost/reduction (includes "tuns" typo from source)
    s = s.replace(
      /(\d+)% chance of ([A-Za-z]+) resistance boost for (\d+) (turn\(s\)|turns?|tuns)\./gi,
      (_m, prob, elem, t, tw) => `${prob}% prob. de aumentar resistencia a ${mapElem(elem)} durante ${formatTurns(t, tw === 'tuns' ? 'turns' : tw)}.`
    );
    s = s.replace(
      /(\d+)% chance of reduction to ([A-Za-z]+) resistance\./gi,
      (_m, prob, elem) => `${prob}% prob. de reducir resistencia a ${mapElem(elem)}.`
    );
    s = s.replace(
      /(\d+)% reduction to ([A-Za-z]+) resistance\./gi,
      (_m, pct, elem) => `-${pct}% de resistencia a ${mapElem(elem)}.`
    );
    s = s.replace(
      /(\d+)% chance to apply ([A-Za-z]+) resistance Down\./gi,
      (_m, prob, elem) => `${prob}% prob. de bajar resistencia a ${mapElem(elem)}.`
    );

    // Nullify damage
    s = s.replace(
      /(\d+)% chance to nullify physical\/magic damage\./gi,
      (_m, prob) => `${prob}% prob. de anular el daño físico/mágico.`
    );

    // Standard stat boost / reduction (includes "CRT Rate")
    s = s.replace(
      /(\d+)% chance of (\d+)% (boost|reduction) to (CRT Rate|[A-Za-z/]+)(?: for (\d+) (turn\(s\)|turns?))?\./gi,
      (_m, prob, pct, dir, stats, t, tw) => {
        const sign = dir.toLowerCase() === 'boost' ? '+' : '-';
        const dur = t ? ` durante ${formatTurns(t, tw)}` : '';
        return `${prob}% prob. de ${sign}${pct}% a ${mapStatsList(stats)}${dur}.`;
      }
    );

    // Conditionals: If target ...
    s = s.replace(/If target has already acted:/gi, 'Si el objetivo ya actuó:');
    s = s.replace(/If target has yet to act:/gi, 'Si el objetivo aún no ha actuado:');
    s = s.replace(/If target is (Vaccine|Data|Virus):/gi, (_m, a) => `Si el objetivo es ${ATTR_ES[a] || a}:`);
    s = s.replace(/If target is KO'd:/gi, 'Si derrota al objetivo:');
    s = s.replace(/If target is affected by stat buffs:/gi, 'Si el objetivo tiene mejoras de estadísticas:');
    s = s.replace(/If target is affected by stat changes:/gi, 'Si el objetivo tiene cambios de estadísticas:');
    s = s.replace(
      /If target is affected by status abnormalities or Injury\/ Disease:/gi,
      'Si el objetivo sufre estados alterados, Herida o Enfermedad:'
    );
    s = s.replace(
      /If target is affected by reduction to ([A-Za-z/]+):/gi,
      (_m, st) => `Si el objetivo tiene reducción de ${mapStatsList(st)}:`
    );
    s = s.replace(
      /If target is affected by ([^:]+):/gi,
      (_m, cond) => `Si el objetivo sufre ${mapStatusList(cond.replace(/\//g, ' / '))}:`
    );
    s = s.replace(
      /If target's Attribute is anything other than No Data:/gi,
      'Si el atributo del objetivo no es Sin atributo:'
    );
    s = s.replace(
      /If target's Generation is greater than user's:/gi,
      'Si la etapa del objetivo es superior a la del usuario:'
    );
    s = s.replace(
      /If target's Generation is lesser than user's:/gi,
      'Si la etapa del objetivo es inferior a la del usuario:'
    );
    // Source typo "HP os" handled cleanly
    s = s.replace(
      /If target's HP (?:is|os) (\d+%?) or (higher|less):/gi,
      (_m, val, cmp) => `Si los PS del objetivo son ${val} o ${cmp.toLowerCase() === 'higher' ? 'más' : 'menos'}:`
    );
    s = s.replace(
      /If user is boost to ([A-Za-z/]+)(?: state)?:/gi,
      (_m, st) => `Si el usuario tiene mejora de ${mapStatsList(st)}:`
    );

    // Status applications (run after conditionals)
    s = s.replace(
      /(\d+)% chance to apply ([A-Za-z/ ]+?) to user\./gi,
      (_m, prob, st) => `${prob}% prob. de aplicar ${mapStatusList(st)} al usuario.`
    );
    s = s.replace(
      /(\d+)% chance to apply ([A-Za-z/ ]+?)\./gi,
      (_m, prob, st) => `${prob}% prob. de aplicar ${mapStatusList(st)}.`
    );
    s = s.replace(/Applies ([A-Za-z/ ]+?) to user\./gi, (_m, st) => `Aplica ${mapStatusList(st)} al usuario.`);
    s = s.replace(/Applies ([A-Za-z/ ]+?)\./gi, (_m, st) => `Aplica ${mapStatusList(st)}.`);

    // Trait bonuses
    s = s.replace(
      /Increased damage to targets with ([A-Za-z ]+) Trait\./gi,
      (_m, trait) => `Mayor daño contra objetivos con rasgo ${TRAIT_ES[trait.trim()] || trait.trim()}.`
    );

    // Standalone effects
    s = s.replace(/Increased damage\./gi, 'Mayor daño.');
    s = s.replace(/Acts first next round\./gi, 'Actúa primero en la siguiente ronda.');
    s = s.replace(/Immobilized next turn\./gi, 'Inmovilizado el siguiente turno.');
    s = s.replace(/Causes KO from attack recoil\./gi, 'El retroceso deja fuera de combate al usuario.');
    s = s.replace(/Consumes all SP\./gi, 'Consume todos los PM.');
    s = s.replace(/Receives (\d+%?) HP damage from attack recoil\./gi, 'Recibe $1 de daño de PS por retroceso.');
    s = s.replace(/Deals fixed damage at power (\d+)\s*x\s*(\d+)\s*hits\./gi, 'Inflige daño fijo de potencia $1 × $2 golpes.');
    s = s.replace(/Deals (\d+%?) HP damage\s*x\s*(\d+)\s*hits\./gi, 'Inflige daño de $1 de PS × $2 golpes.');
    s = s.replace(/Deals (\d+%?) HP damage\./gi, 'Inflige daño de $1 de PS.');
    s = s.replace(/Negates unfavorable compatibility\./gi, 'Anula la desventaja de afinidad.');
    s = s.replace(/Nullifies unfavorable compatibility\./gi, 'Anula la desventaja de afinidad.');
    s = s.replace(/Inverts all stat changes of the target\./gi, 'Invierte todos los cambios de estadísticas del objetivo.');
    s = s.replace(/Steals all stat changes\./gi, 'Roba todos los cambios de estadísticas.');
    s = s.replace(/Removes all stat changes\./gi, 'Elimina todos los cambios de estadísticas.');
    s = s.replace(/Removes stat buffs\./gi, 'Elimina mejoras de estadísticas.');
    s = s.replace(/Removes stat debuffs\./gi, 'Elimina debilitamientos de estadísticas.');
    s = s.replace(/Removes status abnormalities, Injury, & Disease\./gi, 'Cura estados alterados, Herida y Enfermedad.');
    s = s.replace(/Removes status abnormalities\/ Injury\/ Disease\./gi, 'Cura estados alterados, Herida y Enfermedad.');
    s = s.replace(/Removes Injury & Disease\./gi, 'Cura Herida y Enfermedad.');
    s = s.replace(/Removes status abnormalities\./gi, 'Cura estados alterados.');

    // Recovery / Revive / Drain
    s = s.replace(/Revives from KO and greatly recovers HP\./gi, 'Revive del KO y recupera gran cantidad de PS.');
    s = s.replace(/Revives from KO and moderately recovers HP\./gi, 'Revive del KO y recupera moderadamente PS.');
    s = s.replace(/Greatly recovers HP\./gi, 'Recupera gran cantidad de PS.');
    s = s.replace(/Moderately recovers HP\./gi, 'Recupera moderadamente PS.');
    s = s.replace(/Slightly recovers HP\./gi, 'Recupera ligeramente PS.');
    s = s.replace(/Recovers HP based on user's SPI\./gi, 'Recupera PS según la ESP del usuario.');
    s = s.replace(/Recovers HP\/SP equal to (\d+%?) of damage(?: dealt)?\./gi, 'Recupera PS y PM equivalentes al $1 del daño infligido.');
    s = s.replace(/Recovers HP equal to (\d+%?) of damage dealt\./gi, 'Recupera PS equivalentes al $1 del daño infligido.');
    s = s.replace(/Recovers SP equal to (\d+%?) of damage dealt\./gi, 'Recupera PM equivalentes al $1 del daño infligido.');
    s = s.replace(/Recovers user's HP\/SP by (\d+%?)\./gi, 'Recupera $1 de PS y PM del usuario.');
    s = s.replace(/Recovers user's HP by (\d+%?)\./gi, 'Recupera $1 de PS del usuario.');
    s = s.replace(/Recovers user's SP by (\d+%?)\./gi, 'Recupera $1 de PM del usuario.');

    // Scaling
    s = s.replace(/The greater the user's stat buffs, the greater the damage\./gi, 'A más mejoras de estadísticas del usuario, mayor daño.');
    s = s.replace(/The lower the user's HP, the greater the damage\./gi, 'Cuantos menos PS tenga el usuario, mayor daño.');
    s = s.replace(/The lower the user's HP, the lower the damage\./gi, 'Cuantos menos PS tenga el usuario, menor daño.');
    s = s.replace(/The lower the user's SP, the lower the damage\./gi, 'Cuantos menos PM tenga el usuario, menor daño.');
    s = s.replace(/The more allies are KO'd, the greater the damage\./gi, 'A más aliados fuera de combate, mayor daño.');

    return s;
  }

  function makeTranslator(dict) {
    return function (val) {
      if (!val) return '';
      if (currentLang === 'en') return val;
      return dict[val] || val;
    };
  }

  function tDesc(slug, fallbackEn) {
    if (currentLang === 'es' && window.TS_DESC_ES && window.TS_DESC_ES[slug]) {
      return window.TS_DESC_ES[slug];
    }
    return fallbackEn || '';
  }

  window.TS_I18N = {
    getLang,
    setLang,
    GEN_ES,
    ATTR_ES,
    PERS_ES,
    AGENT_CAT_ES,
    STAT_ES,
    ELEM_ES,
    ITEM_ES,
    TYPE_ES,
    TRAIT_ES,
    tGen: makeTranslator(GEN_ES),
    tAttr: makeTranslator(ATTR_ES),
    tPers: makeTranslator(PERS_ES),
    tAgentCat: makeTranslator(AGENT_CAT_ES),
    tStat: makeTranslator(STAT_ES),
    tElem: makeTranslator(ELEM_ES),
    tItem: makeTranslator(ITEM_ES),
    tType: makeTranslator(TYPE_ES),
    tTrait: makeTranslator(TRAIT_ES),
    tSkillDesc,
    tDesc
  };
})();
