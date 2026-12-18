(function () {
  var D = window.FRJ, U = window.FRJ_T.ui, EVO = window.FRJ_T.evo;
  var app = document.getElementById('app');
  var page = document.body.getAttribute('data-page');
  var hashFns = [];
  function onHash(fn) { hashFns.push(fn); window.addEventListener('hashchange', fn); }
  (function () {
    var menu = document.querySelector('.menu'), on = menu && menu.querySelector('a.on');
    if (on && menu.scrollWidth > menu.clientWidth) menu.scrollLeft = Math.max(0, on.offsetLeft - 12);
  })();
  var comma = document.documentElement.lang.indexOf('en') !== 0;
  var TIER_LO = ['0', '3', '6', '8'], TIER_HI = ['2', '5', '7', '8'];
  var CAT = ['', U.cat_Physical, U.cat_Special, U.cat_Status];
  function catIcon(c) { return c ? '<img class="catic" src="assets/cat-' + c + '.png" alt="' + esc(CAT[c]) + '" title="' + esc(CAT[c]) + '">' : ''; }
  var STATS = ['stat_hp', 'stat_atk', 'stat_def', 'stat_spa', 'stat_spd', 'stat_spe'];

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); }
  function num(v) { var s = String(v); return comma ? s.replace('.', ',') : s; }
  function thou(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, comma ? '.' : ','); }
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function blocks(x, cls, rich) {
    var txt = rich || esc;
    return (Array.isArray(x) ? x : [x]).map(function (b) {
      if (!b) return '';
      if (typeof b === 'string') return '<p class="' + cls + '">' + txt(b) + '</p>';
      return '<div class="scroll"><table class="mini"><thead><tr>' + b.h.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
        '</tr></thead><tbody>' + b.r.map(function (r) {
          return '<tr>' + r.map(function (c, i) { return i ? '<td>' + esc(c) + '</td>' : '<th>' + esc(c) + '</th>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>';
    }).join('');
  }
  function pic(kind, name) { var m = window.FRJ_IMG && window.FRJ_IMG[kind]; return (m && m[name]) || 'assets/' + kind + '/' + name + '.png'; }
  function pad(n) { return String(n).padStart(3, '0'); }
  function typeName(i) { return D.types[i]; }
  function typeTag(i) { var n = typeName(i); return '<span class="type t-' + n.toLowerCase() + '">' + esc(n) + '</span>'; }
  function sprite(i, cls) {
    if (i < 0) return '';
    return '<img class="' + cls + '" src="' + pic('sprites', D.mons[i].s) + '" alt="" loading="lazy">';
  }
  function monLink(i) {
    if (i < 0) return '?';
    return '<a href="pokedex.html#' + D.mons[i].s + '">' + esc(D.mons[i].n) + '</a>';
  }
  function method(k) { return U['method_' + k]; }
  function tierLabel(n) { return n === 3 ? '8' : TIER_LO[n] + '-' + TIER_HI[n]; }
  function tierText(list) {
    if (list.length === 4) return U.any_badges;
    var out = [], start = list[0];
    for (var i = 0; i < list.length; i++) {
      if (list[i + 1] !== list[i] + 1) {
        out.push(TIER_LO[start] === TIER_HI[list[i]] ? TIER_LO[start] : TIER_LO[start] + '-' + TIER_HI[list[i]]);
        start = list[i + 1];
      }
    }
    return out.join(', ');
  }
  function seg(name, items, on) {
    return '<div class="seg" data-seg="' + name + '">' + items.map(function (x) {
      return '<button type="button" data-v="' + x[0] + '"' + (String(x[0]) === String(on) ? ' class="on"' : '') + '>' + esc(x[1]) + '</button>';
    }).join('') + '</div>';
  }
  function store(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch (e) {}
    return null;
  }
  function split(placeholder) {
    app.innerHTML = '<div class="split"><aside class="side"><div class="find"><input id="q" type="search" autocomplete="off" placeholder="' +
      esc(placeholder) + '"><span id="count"></span></div><div id="list" class="list"></div></aside>' +
      '<section id="detail" class="detail"></section></div>';
  }

  function slug(s) { return norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function moveLink(i) { return '<a href="moves.html#' + slug(D.moves[i][0]) + '">' + esc(D.moves[i][0]) + '</a>'; }
  function abilLink(i) { return '<a href="abilities.html#' + slug(D.abilities[i][0]) + '">' + esc(D.abilities[i][0]) + '</a>'; }

  var SHOTS = ['hackdex-1', 'hackdex-2', 'journey-10', 'hackdex-7', 'hackdex-4', 'journey-1', 'hackdex-3', 'journey-4', 'journey-8', 'hackdex-5', 'journey-9', 'journey-7', 'journey-5', 'journey-3', 'journey-2', 'journey-6'];

  function parentOf(i) {
    var edges = EVO[D.mons[i].r] || [];
    for (var k = 0; k < edges.length; k++) if (edges[k][1] === i) return edges[k][0];
    return -1;
  }
  function whereHtml(i) {
    var m = D.mons[i], out = '';
    if (m.loc.length) {
      out += '<table class="tbl"><thead><tr><th>' + esc(U.location) + '</th><th>' + esc(U.method) + '</th><th>' +
        esc(U.badges) + '</th><th class="num">' + esc(U.day) + '</th><th class="num">' + esc(U.night) + '</th></tr></thead><tbody>' +
        m.loc.map(function (x) {
          var l = D.locs[x[0]];
          return '<tr><td><a href="encounters.html#' + l.s + '">' + esc(l.n) + '</a></td><td>' + esc(method(x[1])) + '</td><td>' +
            esc(tierText(x[2])) + '</td><td class="num">' + (x[3] ? x[3] + '%' : '-') + '</td><td class="num">' + (x[4] ? x[4] + '%' : '-') + '</td></tr>';
        }).join('') + '</tbody></table>';
    }
    var extra = m.g.map(function (g) {
      return esc(U.gacha) + ': ' + esc(fill(U.gacha_row, { m: g[0], c: g[1].toLocaleString(document.documentElement.lang) })) +
        (g[2] ? ' (' + esc(fill(U.gacha_badges, { n: g[2] })) + ')' : '');
    });
    (m.o || []).forEach(function (o) {
      if (o[0] === 'tr') extra.push(fill(esc(U.src_trade), { p: esc(o[1]), s: o[2] >= 0 ? monLink(o[2]) : esc(o[3]),
        l: '<a href="systems.html#trades">' + esc(U.src_trade_l) + '</a>' }));
      if (o[0] === 'gc') extra.push(fill(esc(U.src_gc), { l: '<a href="gamecorner.html#prizes">' + esc(U.src_gc_l) + '</a>',
        n: esc(o[4]), sec: esc(o[1] === 'pseudos' ? U.gc_pseudos : U.gc_specials), c: thou(o[2]), lv: o[3] }));
      if (o[0] === 'fc') extra.push(fill(esc(U.src_fc), { i: esc(o[1]), p: esc(o[2]) }));
      if (o[0] === 'sp') extra.push(fill(esc(U.src_sp), { l: '<a href="legends.html">' + esc(U.src_sp_l) + '</a>', p: esc(o[1]) }));
      if (o[0] === 'fo') extra.push(fill(esc(U.src_fossil), { f: esc(o[1]) }) + (o[2] === 'mine' ? ' ' + fill(esc(U.src_fossil_mine), { l: '<a href="systems.html#mining">' + esc(U.sys_mining) + '</a>' }) : o[2] === 'amber' ? ' ' + esc(U.src_fossil_amber) : ''));
      if (o[0] === 'st') {
        extra.push(fill(esc(U.src_starter), { l: '<a href="systems.html#newgame">' + esc(U.sys_newgame) + '</a>' }));
        if (o[1]) extra.push(fill(esc(U.src_egg), { t: esc(U['egg_' + o[1]]), s: esc(U['shard_' + o[1]]), l: '<a href="guide.html">' + esc(U.src_egg_l) + '</a>' }));
      }
    });
    var pre = parentOf(i);
    if (pre >= 0) extra.push(fill(esc(U.evolve_from), { n: monLink(pre) }));
    if (extra.length) out += '<ul class="ways">' + extra.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
    return out || '<p class="muted">' + esc(U.not_wild) + '</p>';
  }

  function home() {
    var feats = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10'];
    app.innerHTML =
      '<section class="box home"><img class="cover" src="assets/shots/' + SHOTS[0] + '.png" alt=""><div class="home-text">' +
      '<p class="lead">' + esc(U.about) + '</p>' +
      '<ul class="feat">' + feats.map(function (k) { return '<li>' + esc(U[k]) + '</li>'; }).join('') + '</ul>' +
      '</div></section>' +
      '<div class="shots">' + SHOTS.slice(1).map(function (s) { return '<img src="assets/shots/' + s + '.png" alt="" loading="lazy">'; }).join('') + '</div>' +
      '<section class="box"><h2>' + esc(U.dl_title) + '</h2><ol class="steps">' +
      ['dl_1', 'dl_2', 'dl_3'].map(function (k) { return '<li>' + esc(U[k]) + '</li>'; }).join('') + '</ol></section>';
  }

  function lootItems() {
    var by = {};
    D.mons.forEach(function (m, i) { m.loot.forEach(function (x) { (by[x[0]] = by[x[0]] || []).push([i, x[1], x[2], x[3]]); }); });
    return Object.keys(by).sort(function (a, b) { return a.localeCompare(b); }).map(function (k) { return { name: k, rows: by[k] }; });
  }

  function drops() {
    var items = lootItems().map(function (it) {
      return { name: it.name, slug: slug(it.name), search: norm(it.name), rows: it.rows, tag: '<span class="muted small">' + it.rows.length + '</span>' };
    });
    simpleIndex({ placeholder: U.search_item, count: U.count_items, title: U.nav_drops, items: items, render: function (it) {
      var rows = it.rows.slice().sort(function (a, b) { return b[1] - a[1] || D.mons[a[0]].d - D.mons[b[0]].d; });
      return '<section class="box"><h1>' + esc(it.name) + '</h1><p class="desc muted">' + esc(U.drops_note) + '</p></section>' +
        '<section class="box"><h3>' + esc(U.dropped_by) + ' (' + rows.length + ')</h3><table class="tbl"><thead><tr><th></th><th>Pokémon</th><th>' +
        esc(U.type) + '</th><th class="num">' + esc(U.chance) + '</th><th class="num">' + esc(U.qty) + '</th></tr></thead><tbody>' + rows.map(function (r) {
          var m = D.mons[r[0]];
          return '<tr><td class="ico">' + sprite(r[0], 'mini') + '</td><td>' + monLink(r[0]) + '</td><td>' + m.t.map(typeTag).join(' ') +
            '</td><td class="num">' + r[1] + '%</td><td class="num">' + (r[2] === r[3] ? r[2] : r[2] + '-' + r[3]) + '</td></tr>';
        }).join('') + '</tbody></table></section>';
    } });
  }

  var learners = null, tmOf = {};
  function buildLearners() {
    if (learners) return learners;
    learners = D.moves.map(function () { return []; });
    D.mons.forEach(function (m, i) {
      var how = {};
      function add(mv, txt) { (how[mv] = how[mv] || []).push(txt); }
      m.lv.forEach(function (x) { add(x[1], x[0] === 0 ? U.evo_move : fill(U.by_level, { n: x[0] })); });
      m.tm.forEach(function (x) { tmOf[x[1]] = x[0]; add(x[1], 'TM' + String(x[0]).padStart(2, '0')); });
      m.eggm.forEach(function (x) { add(x, U.by_egg); });
      m.dz.forEach(function (x) { add(x[0], fill(x[3] ? U.by_daisy_p : U.by_daisy, { f: x[2] })); });
      Object.keys(how).forEach(function (mv) { learners[mv].push([i, how[mv].join(', ')]); });
    });
    return learners;
  }
  function moveCount() { return buildLearners().filter(function (l) { return l.length; }).length; }

  function simpleIndex(cfg) {
    split(cfg.placeholder);
    var list = document.getElementById('list'), detail = document.getElementById('detail');
    var q = document.getElementById('q'), count = document.getElementById('count');
    var items = cfg.items, current = -1;
    list.innerHTML = items.map(function (it, n) {
      return '<a class="row plain" href="#' + it.slug + '" data-i="' + n + '" data-s="' + esc(it.search) + '"><span class="nm">' + esc(it.name) +
        '</span>' + (it.tag || '') + '</a>';
    }).join('') + '<p class="empty" hidden>' + esc(U.no_results) + '</p>';
    var rows = list.querySelectorAll('.row');
    function filter() {
      var words = norm(q.value).split(/\s+/).filter(Boolean), n = 0;
      rows.forEach(function (r) {
        var s = r.getAttribute('data-s');
        var ok = words.every(function (w) { return w.indexOf('type:') === 0 ? s.indexOf('type:' + w.slice(5)) >= 0 : s.indexOf(w) >= 0; });
        r.hidden = !ok;
        if (ok) n++;
      });
      count.textContent = fill(cfg.count, { n: n });
      list.querySelector('.empty').hidden = n > 0;
    }
    function route() {
      var s = decodeURIComponent(location.hash.slice(1));
      var n = items.findIndex(function (it) { return it.slug === s; });
      if (n < 0) {
        if (current < 0) n = 0; else { document.body.classList.remove('showing'); return; }
        rows.forEach(function (r) { r.classList.toggle('on', +r.getAttribute('data-i') === n); });
        current = n; detail.innerHTML = cfg.render(items[n]); document.body.classList.remove('showing');
        return;
      }
      current = n;
      rows.forEach(function (r) { r.classList.toggle('on', +r.getAttribute('data-i') === n); });
      detail.innerHTML = '<a class="back" href="#">&larr; ' + esc(cfg.title) + '</a>' + cfg.render(items[n]);
      document.title = items[n].name + ' | Pokémon Journey';
      document.body.classList.add('showing');
      var r = rows[n];
      if (r.hidden) { q.value = ''; filter(); }
      var box = list.getBoundingClientRect(), rb = r.getBoundingClientRect();
      if (rb.top < box.top || rb.bottom > box.bottom) list.scrollTop += rb.top - box.top - box.height / 3;
      window.scrollTo(0, 0);
    }
    q.addEventListener('input', filter);
    onHash(route);
    count.textContent = fill(cfg.count, { n: items.length });
    route();
  }

  function monTable(rows, head) {
    if (!rows.length) return '<p class="muted">' + esc(U.nobody) + '</p>';
    return '<table class="tbl"><thead><tr><th></th><th>Pokémon</th><th>' + esc(U.type) + '</th><th>' + esc(head) + '</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var m = D.mons[r[0]];
        return '<tr><td class="ico">' + sprite(r[0], 'mini') + '</td><td>' + monLink(r[0]) + '</td><td>' + m.t.map(typeTag).join(' ') +
          '</td><td>' + esc(r[1]) + '</td></tr>';
      }).join('') + '</tbody></table>';
  }

  function moves() {
    var L = buildLearners(), tmByMove = {};
    D.itemData.tms.forEach(function (t) { tmByMove[t[1]] = t; });
    var items = [];
    D.moves.forEach(function (x, i) {
      if (!L[i].length) return;
      items.push({ i: i, name: x[0], slug: slug(x[0]), search: norm(x[0]) + ' type:' + norm(typeName(x[1])),
        tag: '<span class="tagcell">' + typeTag(x[1]) + '</span>' });
    });
    items.sort(function (a, b) { return a.name.localeCompare(b.name); });
    simpleIndex({ placeholder: U.search_move, count: U.count_moves, title: U.nav_moves, items: items, render: function (it) {
      var x = D.moves[it.i];
      var facts = [[U.type, typeTag(x[1])], [U.cat, catIcon(x[2])],
        [U.power, x[3] || '-'], [U.accuracy, x[4] || '-'], ['PP', x[5]]];
      var tm = tmByMove[it.i];
      if (tm || tmOf[it.i]) {
        var n = tm ? tm[0] : tmOf[it.i];
        var org = tm && tm[2].length ? tm[2].map(tmOrigin).join('<br>') : '<span class="muted">' + esc(U.src_none) + '</span>';
        facts.unshift(['TM', 'TM' + String(n).padStart(2, '0')], [U.tr_where, org]);
      }
      var rows = L[it.i].slice().sort(function (a, b) { return D.mons[a[0]].d - D.mons[b[0]].d; });
      return '<section class="box"><h1>' + esc(x[0]) + '</h1><p class="desc">' + esc(x[6] || '') + '</p><table class="tbl facts-t"><tbody>' +
        facts.map(function (f) { return '<tr><th>' + esc(f[0]) + '</th><td>' + f[1] + '</td></tr>'; }).join('') + '</tbody></table></section>' +
        '<section class="box"><h3>' + esc(U.learned_by) + ' (' + rows.length + ')</h3>' + monTable(rows, U.how) + '</section>';
    } });
  }

  function abilities() {
    var holders = D.abilities.map(function () { return []; });
    D.mons.forEach(function (m, i) {
      m.a.forEach(function (a) {
        if (Array.isArray(a)) holders[a[0]].push([i, U.slot_hidden]);
        else holders[a].push([i, U.slot_normal]);
      });
    });
    var items = D.abilities.map(function (x, i) { return { i: i, name: x[0], slug: slug(x[0]), search: norm(x[0] + ' ' + x[1]) }; })
      .filter(function (it) { return holders[it.i].length; })
      .sort(function (a, b) { return a.name.localeCompare(b.name); });
    simpleIndex({ placeholder: U.search_ability, count: U.count_abil, title: U.nav_abilities, items: items, render: function (it) {
      var x = D.abilities[it.i], rows = holders[it.i].slice().sort(function (a, b) { return D.mons[a[0]].d - D.mons[b[0]].d; });
      return '<section class="box"><h1>' + esc(x[0]) + '</h1><p class="desc">' + esc(x[1]) + '</p></section>' +
        '<section class="box"><h3>' + esc(U.had_by) + ' (' + rows.length + ')</h3>' + monTable(rows, U.how) + '</section>';
    } });
  }

  function monChip(i) {
    return '<span class="mc">' + sprite(i, 'big') + '<span>' + monLink(i) + '</span></span>';
  }

  function trainerTeam(tiers, labels) {
    return '<div class="team">' + tiers.map(function (m) {
      var known = m[0] >= 0, mon = known ? D.mons[m[0]] : null;
      var moves = m[5].map(function (x) {
        var nums = [catIcon(x[2]), x[3] ? U.power + ' ' + x[3] : '', x[4] ? U.accuracy + ' ' + x[4] : '', 'PP ' + x[5]].filter(Boolean).join(' &middot; ');
        return '<div class="tmv" title="' + esc(x[6]) + '"><span class="type t-' + typeName(x[1]).toLowerCase() + '">' + esc(typeName(x[1])) + '</span>' +
          '<span class="tmvn"><b>' + esc(x[0]) + '</b><small>' + nums + '</small></span></div>';
      }).join('');
      var info = [];
      if (m[2]) info.push('<div><span>' + esc(U.tr_item) + '</span><b>' + esc(m[2]) + '</b></div>');
      if (m[3]) info.push('<div><span>' + esc(U.tr_ability) + '</span><b>' + esc(m[3]) + '</b>' + (m[6] ? '<small>' + esc(m[6]) + '</small>' : '') + '</div>');
      if (m[4]) info.push('<div><span>' + esc(U.tr_nature) + '</span><b>' + esc(m[4]) + '</b></div>');
      var hasEv = m[8].some(function (v) { return v; });
      var stats = '<table class="tmst"><thead><tr><th></th>' + STATS.map(function (k) { return '<th>' + esc(U[k]) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        (known ? '<tr><th>' + esc(U.tr_base) + '</th>' + mon.st.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>' : '') +
        '<tr><th>' + esc(U.tr_ivs) + '</th>' + m[7].map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>' +
        (hasEv ? '<tr><th>' + esc(U.tr_evs) + '</th>' + m[8].map(function (v) { return '<td' + (v ? ' class="hi"' : '') + '>' + v + '</td>'; }).join('') + '</tr>' : '') +
        '</tbody></table>';
      return '<div class="tm"><div class="tmh">' + sprite(m[0], 'big') + '<div class="tmb"><b>' + (known ? monLink(m[0]) : esc(m[1])) + '</b>' +
        (known ? '<div>' + mon.t.map(typeTag).join(' ') + '</div>' : '') + '</div></div>' +
        '<div class="tmi">' + info.join('') + '</div>' + stats + '<div class="tmm">' + moves + '</div></div>';
    }).join('') + '</div>';
  }

  function trainers() {
    var KIND = { leader: U.tr_leader, e4: U.tr_e4, champ: U.tr_champ, ash: U.tr_ash };
    var RTIER = ['0-1', '2-3', '4-5', '6-7', U.tr_rematch];
    var items = [];
    D.trainers.forEach(function (t, n) {
      var sp = [];
      t.t.forEach(function (x) { x.m.forEach(function (m) { sp.push(m[1]); }); });
      items.push({ slug: slug(t.n), name: t.n, search: norm(t.n + ' ' + KIND[t.k] + ' ' + sp.join(' ')), tag: '<span class="muted small">' + esc(KIND[t.k]) + '</span>', sp: n, lead: true });
    });
    D.regs.forEach(function (r, n) {
      if (r[3] === 2) return;
      var sp = [];
      r[4].forEach(function (tier) { tier.forEach(function (i) { sp.push(D.mons[i].n); }); });
      items.push({ slug: slug(r[1] + ' ' + r[0] + ' ' + r[2]), name: r[3] === 2 ? r[0] : r[1] + ' ' + r[0], search: norm(r[0] + ' ' + r[1] + ' ' + r[2] + ' ' + sp.join(' ')),
        tag: '<span class="muted small">' + esc(r[2]) + '</span>', r: n });
    });
    var seen = {};
    items.forEach(function (it) { if (seen[it.slug]) it.slug += '-' + (it.r !== undefined ? 'r' + it.r : 's' + it.sp); seen[it.slug] = 1; });
    simpleIndex({ placeholder: U.search_trainer, count: U.count_trainers, title: U.nav_trainers, items: items, render: function (it) {
      if (it.lead) {
        var t = D.trainers[it.sp], multi = t.t.length > 1;
        var head = '<section class="box"><h1>' + esc(t.n) + '</h1><p class="muted">' + esc(KIND[t.k]) + '</p>' +
          '<p class="desc">' + esc(t.k === 'leader' ? U.tr_team_leader : t.k === 'champ' ? U.tr_team_champ : U.tr_team_same) + '</p>' +
          '<p class="desc muted small">' + esc(U.tr_levels) + '</p></section>';
        var body = t.t.map(function (x, k) {
          var mega = x.x ? '<p class="small">' + esc(fill(U.tr_mega, { item: x.x[0], n: x.x[1] + 1 })) + (x.x[2] ? esc(fill(U.tr_mega_badges, { n: x.x[2] })) : '') + '</p>' : '';
          return '<section class="box tier"' + (multi ? ' data-tier="' + k + '"' : '') + '><h3>' + (multi ? esc(U.tr_badges) + ': ' + esc(RTIER[k]) : esc(U.tr_team)) + '</h3>' +
            mega + trainerTeam(x.m) + '</section>';
        }).join('');
        return head + body;
      }
      var r = D.regs[it.r], tiers = r[4], groups = [], last = null;
      if (r[3] === 2) {
        return '<section class="box"><h1>' + esc(r[0]) + '</h1><p class="muted">' + esc(U.tr_rival) + ' &middot; ' + esc(r[2]) + '</p>' +
          '<p class="desc">' + esc(U.tr_rival_note) + ' ' + esc(U.tr_levels_short) + '</p></section>' +
          '<section class="box"><table class="tbl"><thead><tr><th>' + esc(U.tr_rival_with) + '</th><th>' + esc(U.tr_team) + '</th></tr></thead><tbody>' +
          tiers.map(function (tm, k) { return '<tr><td class="lead">' + esc(r[5][k]) + '</td><td>' + tm.map(monChip).join(' ') + '</td></tr>'; }).join('') +
          '</tbody></table></section>';
      }
      tiers.forEach(function (tm, k) {
        var key = tm.join(',');
        if (last && last.key === key) last.list.push(k); else { last = { key: key, team: tm, list: [k] }; groups.push(last); }
      });
      var kindName = r[3] === 1 ? U.tr_kind_ace : r[3] === 2 ? U.tr_rival : U.tr_kind_common;
      return '<section class="box"><h1>' + esc(r[1] + ' ' + r[0]) + '</h1><p class="muted">' + esc(kindName) + (r[2] ? ' &middot; ' + esc(r[2]) : '') + '</p>' +
        '<p class="desc">' + esc(r[3] === 2 ? U.tr_rival_note : U.tr_regular_note) + ' ' + esc(U.tr_levels_short) + '</p></section>' +
        '<section class="box"><table class="tbl"><thead><tr><th>' + esc(U.tr_badges) + '</th><th>' + esc(U.tr_team) + '</th></tr></thead><tbody>' +
        groups.map(function (g) {
          return '<tr><td class="lead">' + esc(groups.length === 1 ? U.any_badges : tierText(g.list)) + '</td><td>' + g.team.map(monChip).join(' ') + '</td></tr>';
        }).join('') + '</tbody></table></section>';
    } });
  }

  function bn(n) { return fill(Number(n) === 1 ? U.badge_1 : U.badges_n, { n: n }); }
  function money(n) { return '₽' + thou(n); }
  function badge(b) { return '<span class="bdg' + (b ? '' : ' free') + '">' + esc(b ? bn(b) : U.badges_0) + '</span>'; }
  function tmOrigin(s) {
    var k = s[0];
    if (k === 'shop') return esc(U.src_shop) + ' · ' + badge(s[2]) + ' · ' + money(s[3]);
    if (k === 'coin') return esc(U.src_coin) + ' · ' + esc(fill(U.coins_n, { n: thou(s[2]) }));
    if (k === 'leader') return esc(U.src_leader) + ': ' + esc(s[1]) + ' (' + esc(U['tier_' + [0, 3, 6][s[2]]]) + ')';
    if (k === 'ground' || k === 'hop' || k === 'hidden') return esc(U['src_' + k]) + ': ' + esc(s[1]) + ' (' + s[2] + ', ' + s[3] + ')';
    if (k === 'npc') return esc(U.src_npc) + ': ' + esc(s[1]) + '<br><span class="muted">' + esc(s[2]) + '</span>';
    return esc(U['src_' + k]) + ': ' + esc(s[1]);
  }
  function items() {
    var ID = D.itemData, tab = ['tms', 'gifts', 'hidden', 'leaders', 'ride'].indexOf(location.hash.slice(1)) >= 0 ? location.hash.slice(1) : 'marts';
    function mtable(m) {
      var rows = m.i.slice().sort(function (a, b) { return a[1] - b[1] || a[2] - b[2] || a[0].localeCompare(b[0]); });
      return '<div class="mgrid">' + rows.map(function (x) {
        return '<div class="it mi" data-s="' + esc(norm(x[0])) + '"><span class="mic">' + (x[3] ? '<img src="' + pic('items', x[3]) + '" alt="">' : '') + '</span><b>' + esc(x[0]) + '</b><span class="mp">' + money(x[2]) + '</span><span class="mb' + (x[1] ? '' : ' free') + '">' + badge(x[1]) + '</span></div>';
      }).join('') + '</div>';
    }
    function fold(m) {
      return '<details class="fold"><summary>' + esc(U['floor_' + m.k]) + ' <span class="muted">(' + m.i.length + ')</span></summary>' +
        (m.min ? '<p class="muted small">' + esc(fill(U.mart_min, { n: m.min })) + '</p>' : '') + mtable(m) + '</details>';
    }
    function box(title, body, extra) { return '<section class="box mart"><h3>' + esc(title) + '</h3>' + (extra || '') + body + '</section>'; }
    var M = ID.marts, marts = '';
    M.filter(function (m) { return m.g === 'common'; }).forEach(function (m) {
      marts += box(U.mart_common, mtable(m), '<p class="cities">' + m.cities.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</p>');
    });
    var ord = ['f2tp', 'f2ts', 'f2tt', 'f3', 'f3c', 'f4', 'f4m', 'f5', 'f5n'];
    var cel = M.filter(function (m) { return m.g === 'celadon'; }).sort(function (a, b) { return ord.indexOf(a.k) - ord.indexOf(b.k); });
    if (cel.length) marts += box('Celadon Dept. Store', cel.map(fold).join(''));
    var oth = M.filter(function (m) { return m.g === 'other'; });
    if (oth.length) marts += box(U.mart_other, oth.map(function (m) {
      var t = esc(m.p) + (m.k ? ': ' + esc(U['floor_' + m.k]) : '');
      return '<details class="fold"><summary>' + t + ' <span class="muted">(' + m.i.length + ')</span></summary>' + mtable(m) + '</details>';
    }).join(''));
    var tms = '<section class="box"><table class="tbl"><thead><tr><th></th><th class="num">TM</th><th>' + esc(U.nav_moves) + '</th><th>' + esc(U.type) + '</th><th></th></tr></thead><tbody>' +
      ID.tms.map(function (t) {
        var mv = D.moves[t[1]], org = t[2].length ? t[2].map(tmOrigin).join('<br>') : '<span class="muted">' + esc(U.src_none) + '</span>';
        return '<tr class="it" data-s="' + esc(norm('tm' + t[0] + ' ' + mv[0] + ' ' + t[2].map(function (s) { return s[1]; }).join(' '))) + '"><td class="ic"><img src="' + pic('items', 'tm-' + typeName(mv[1]).toLowerCase()) + '" alt=""></td><td class="num">' + String(t[0]).padStart(2, '0') + '</td><td>' +
          moveLink(t[1]) + '</td><td>' + typeTag(mv[1]) + '</td><td class="small">' + org + '</td></tr>';
      }).join('') + '</tbody></table></section>';
    var gifts = '<section class="box"><p class="muted">' + esc(U.gifts_intro) + '</p><table class="tbl"><thead><tr><th></th><th>' + esc(U.gifts_cols.split('|')[0]) + '</th><th>' + esc(U.gifts_cols.split('|')[1]) + '</th><th>' + esc(U.gifts_cols.split('|')[2]) + '</th></tr></thead><tbody>' +
      ID.gifts.map(function (g) {
        return '<tr class="it" data-s="' + esc(norm(g[0] + ' ' + g[2] + ' ' + g[3])) + '"><td class="ic">' + (g[1] ? '<img src="' + pic('items', g[1]) + '" alt="">' : '') + '</td><td><b>' + esc(g[0]) + '</b></td><td>' + esc(g[3]) + '<br><span class="muted small">' + esc(g[2]) + '</span></td><td class="small">' + esc(g[4]) + '</td></tr>';
      }).join('') + '</tbody></table></section>';
    var hid = '<section class="box"><p class="muted">' + esc(U.hidden_intro) + '</p><table class="tbl"><thead><tr><th></th><th>' + esc(U.hidden_item) + '</th><th>' + esc(U.hidden_loc) + '</th><th class="num">' + esc(U.hidden_pos) + '</th></tr></thead><tbody>' +
      D.sys.hidden.map(function (h) {
        return '<tr class="it" data-s="' + esc(norm(h[1] + ' ' + h[0])) + '"><td class="ic">' + (h[2] ? '<img src="' + pic('items', h[2]) + '" alt="">' : '') + '</td><td>' + esc(h[1]) + (h[3] > 1 ? ' ×' + h[3] : '') + '</td><td>' + esc(h[0]) + '</td><td class="num">' + h[4] + ', ' + h[5] + (h[6] ? '<br><span class="muted small">' + esc(U.hidden_under) + '</span>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></section>';
    var ride = '<section class="box"><p class="muted">' + esc(U.ride_intro) + '</p><table class="tbl"><thead><tr><th></th><th>' + esc(U.ride_cols.split('|')[0]) + '</th><th>' + esc(U.ride_cols.split('|')[1]) + '</th><th class="num">' + esc(U.ride_cols.split('|')[2]) + '</th></tr></thead><tbody>' +
      D.sys.ride.map(function (h) {
        return '<tr class="it" data-s="' + esc(norm(h[1] + ' ' + h[0])) + '"><td class="ic">' + (h[2] ? '<img src="' + pic('items', h[2]) + '" alt="">' : '') + '</td><td>' + esc(h[1]) + '</td><td>' + esc(h[0]) + '</td><td class="num">' + h[3] + ', ' + h[4] + '</td></tr>';
      }).join('') + '</tbody></table></section>';
    app.innerHTML = '<div class="items"><section class="box"><h1>' + esc(U.nav_items) + '</h1><p class="desc muted">' + esc(U.items_intro) + '</p>' +
      '<div class="ctrls"><input id="q" type="search" autocomplete="off"><span id="count"></span>' +
      seg('tab', [['marts', U.items_marts], ['tms', U.items_tms], ['gifts', U.items_gifts], ['hidden', U.items_hidden], ['leaders', U.guide_leaders], ['ride', U.items_ride]], tab) + '</div></section>' +
      '<div id="pm"' + (tab === 'marts' ? '' : ' hidden') + '>' + marts + '</div><div id="pt"' + (tab === 'tms' ? '' : ' hidden') + '>' + tms + '</div><div id="pg"' + (tab === 'gifts' ? '' : ' hidden') + '>' + gifts + '</div><div id="ph"' + (tab === 'hidden' ? '' : ' hidden') + '>' + hid + '</div><div id="pr"' + (tab === 'ride' ? '' : ' hidden') + '>' + ride + '</div><div id="pl"' + (tab === 'leaders' ? '' : ' hidden') + '>' + guideParts().leaders + '</div>' +
      '<p class="empty" hidden>' + esc(U.no_results) + '</p></div>';
    var q = document.getElementById('q'), count = document.getElementById('count');
    function filter() {
      var words = norm(q.value).split(/\s+/).filter(Boolean), n = 0;
      document.getElementById('pm').hidden = tab !== 'marts';
      document.getElementById('pt').hidden = tab !== 'tms';
      document.getElementById('ph').hidden = tab !== 'hidden';
      document.getElementById('pg').hidden = tab !== 'gifts';
      document.getElementById('pr').hidden = tab !== 'ride';
      document.getElementById('pl').hidden = tab !== 'leaders';
      q.hidden = tab === 'leaders';
      q.placeholder = tab === 'tms' ? U.search_tm : U.search_item;
      var scope = document.getElementById({ tms: 'pt', gifts: 'pg', hidden: 'ph', ride: 'pr' }[tab] || 'pm');
      scope.querySelectorAll('.it').forEach(function (r) {
        var ok = words.every(function (w) { return r.getAttribute('data-s').indexOf(w) >= 0; });
        r.hidden = !ok;
        if (ok) n++;
      });
      if (tab === 'marts') {
        document.querySelectorAll('details.fold').forEach(function (d) {
          var any = !!d.querySelector('.it:not([hidden])');
          d.hidden = !any;
          d.open = words.length > 0 && any;
        });
        document.querySelectorAll('.mart').forEach(function (m) { m.hidden = !m.querySelector('.it:not([hidden])'); });
      }
      count.textContent = tab === 'tms' ? fill(U.count_tms, { n: n }) : (tab === 'hidden' || tab === 'ride' || tab === 'gifts') ? String(n) : '';
      if (tab === 'leaders') n = 1;
      app.querySelector('.empty').hidden = n > 0;
    }
    app.querySelector('.seg').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      tab = b.getAttribute('data-v');
      history.replaceState(null, '', tab === 'marts' ? location.pathname + location.search : '#' + tab);
      this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      filter();
    });
    q.addEventListener('input', filter);
    filter();
  }

  function guideParts() {
    var G = D.guide;
    function img(x) { return x[1] ? '<img src="' + pic('items', x[1]) + '" alt="">' : ''; }
    function chip(x) { return '<span class="ichip">' + img(x) + esc(x[0]) + (x[2] > 1 ? ' ×' + x[2] : '') + '</span>'; }
    function tmChip(t) {
      var mv = D.moves[t[1]];
      return '<span class="ichip"><img src="' + pic('items', 'tm-' + typeName(mv[1]).toLowerCase()) + '" alt="">TM' + String(t[0]).padStart(2, '0') + ' ' + moveLink(t[1]) + '</span>';
    }
    var npcs = G.npcs.map(function (n) {
      return '<section class="box npc"><h3>' + esc(U['npc_' + n.id + '_t']) + '</h3><p class="cities"><span>' + esc(n.place) + '</span>' +
        (n.badges ? '<span class="bdg">' + esc('Needs ' + bn(n.badges)) + '</span>' : '') + '</p>' + (n.img ? shot('npc-' + n.id, '') : '') + '<p>' + esc(U['npc_' + n.id + '_d']) + '</p>' +
        (n.items.length ? '<p class="chips">' + n.items.map(chip).join('') + '</p>' : '') + '</section>';
    }).join('');
    var craft = '<section class="box"><p class="muted">' + esc(U.craft_intro) + '</p><table class="tbl"><thead><tr><th></th><th>' + esc(U.craft_result) + '</th><th>' + esc(U.craft_ingr) + '</th><th class="num">' + esc(U.mart_unlock) + '</th></tr></thead><tbody>' +
      G.recipes.map(function (r) {
        return '<tr class="it" data-s="' + esc(norm(r.r[0] + ' ' + r.i.map(function (x) { return x[0]; }).join(' '))) + '"><td class="ic">' + img(r.r) + '</td><td>' + esc(r.r[0]) + (r.r[2] > 1 ? ' ×' + r.r[2] : '') +
          '<br><span class="muted small">' + esc(U['craft_cat_' + r.c]) + '</span></td><td class="chips">' + r.i.map(chip).join('') + '</td><td class="num">' + '<span class="bdg' + (r.b ? '' : ' free') + '">' + esc(r.b ? bn(r.b) : U.badges_0) + '</span>' + '</td></tr>';
      }).join('') + '</tbody></table></section>';
    var days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    var curry = '<section class="box">' + shot('curry', 'Crafting a Sweet Curry at a campfire: the description shows the Ability it sets.') + '<p>' + esc(U.curry_intro) + '</p><p>' + esc(U.curry_rules) + '</p><p class="muted">' + esc(U.curry_get) + '</p><table class="tbl"><thead><tr><th></th><th>' + esc(U.curry_c_item) + '</th><th>' + esc(U.curry_c_abil) + '</th><th>' + esc(U.curry_c_rec) + '</th><th class="num">' + esc(U.curry_c_unlock) + '</th></tr></thead><tbody>' +
      G.curries.map(function (c) {
        var ai = D.abilities.findIndex(function (x) { return x[0] === c.ab; });
        return '<tr><td class="ic">' + img(c.it) + '</td><td>' + esc(c.it[0]) + '</td><td>' + (ai >= 0 ? abilLink(ai) : esc(c.ab)) + '</td><td class="chips">' + (c.rec.length ? c.rec.map(chip).join('') : '<span class="muted">' + esc(U.curry_mom_only) + '</span>') + '</td><td class="num">' +
          (c.b >= 0 ? '<span class="bdg' + (c.b ? '' : ' free') + '">' + esc(c.b ? bn(c.b) : U.badges_0) + '</span>' : '<span class="bdg">' + esc(U.curry_mom_only) + '</span>') + '</td></tr>';
      }).join('') + '</tbody></table></section>' +
      '<section class="box"><h2>' + esc(U.curry_mom_h) + '</h2><p class="muted">' + esc(U.curry_mom_intro) + '</p><table class="tbl"><thead><tr><th></th><th>' + esc(U.curry_c_item) + '</th>' + days.map(function (d) { return '<th class="num">' + esc(U['day_' + d]) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      G.curries.map(function (c) {
        return '<tr><td class="ic">' + img(c.it) + '</td><td>' + esc(c.it[0]) + '</td>' + c.mom.map(function (p) { return '<td class="num">' + p + '%</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></section>';
    var fires = '<section class="box">' + shot('campfire', 'The menu of a lit campfire: Rest, Crafting and Pass time.') + '<p>' + esc(U.fires_intro) + '</p><p class="muted">' + esc(U.fires_wood) + '</p><p class="cities">' +
      G.fires.map(function (f) { return '<span>' + esc(f) + '</span>'; }).join('') + '</p></section>';
    var leaders = '<section class="box"><p>' + esc(U.leaders_intro) + '</p><table class="tbl"><thead><tr><th></th><th>' + esc(U.tier_0) + '</th><th>' + esc(U.tier_3) + '</th><th>' + esc(U.tier_6) + '</th><th>' + esc(U.leaders_gem) + '</th></tr></thead><tbody>' +
      G.leaders.map(function (l) {
        return '<tr><td><b>' + esc(l.n) + '</b></td>' + l.tms.map(function (t) { return '<td>' + tmChip(t) + '</td>'; }).join('') + '<td>' + chip(l.gem) + '</td></tr>';
      }).join('') + '</tbody></table></section>';
    var legends = '<section class="box"><p class="muted">' + esc(U.legends_intro) + '</p></section>' + D.sys.legends.map(function (l) {
      return '<section class="box npc leg"><div class="legh"><span class="mic">' + (l.i >= 0 ? sprite(l.i, 'big') : '') + '</span><h3>' + (l.i >= 0 ? monLink(l.i) : esc(l.n)) + '</h3></div><p class="cities"><span>' + esc(l.place) + '</span><span>' + esc(U.legends_base) + ' ' + l.lv + '</span><span>' + esc(U.legends_aura) + ': ' + esc(U['aura_' + l.k]) + '</span></p><div class="gshots n1"><img src="assets/shots/' + l.img + '.png" alt="' + esc(l.n) + '" loading="lazy"></div><p>' + esc(U['leg_' + l.k]) + '</p></section>';
    }).join('') + '<section class="box"><h2>' + esc(U.special_h) + '</h2><p class="muted">' + esc(U.special_intro) + '</p></section>' + D.sys.special.map(function (l) {
      return '<section class="box npc leg"><div class="legh"><span class="mic">' + (l.i >= 0 ? sprite(l.i, 'big') : '') + '</span><h3>' + (l.i >= 0 ? monLink(l.i) : esc(l.n)) + '</h3></div><p class="cities"><span>' + esc(l.place) + '</span><span>' + esc(U.special_lvl) + ' ' + l.lv + '</span></p>' +
        '<div class="gshots n1"><img src="assets/shots/' + l.img + '.png" alt="' + esc(l.n) + '" loading="lazy"></div><p>' + esc(U['leg_' + l.k]) + '</p></section>';
    }).join('');
    var cheats = '<section class="box">' + shot('cheats', 'The cheat code entry screen.') + '<p>' + esc(U.cheats_intro) + '</p><table class="tbl"><thead><tr><th>' + esc(U.cheats_code) + '</th><th>' + esc(U.cheats_effect) + '</th><th>' + esc(U.cheats_type) + '</th></tr></thead><tbody>' +
      G.cheats.map(function (c) {
        return '<tr><td><b>' + esc(c.code) + '</b><br><span class="muted small">' + esc(c.name) + '</span></td><td>' + esc(U['cheat_' + c.code]) + '</td><td><span class="bdg free">' + esc(c.toggle ? U.cheats_toggle : U.cheats_once) + '</span></td></tr>';
      }).join('') + '</tbody></table></section>';
    return { npcs: npcs, craft: craft, curry: curry, fires: fires, leaders: leaders, legends: legends, cheats: cheats };
  }

  function guide() {
    var P = guideParts();
    app.innerHTML = '<div class="guide"><section class="box"><h1>' + esc(U.nav_guide) + '</h1><p class="desc muted">' + esc(U.guide_intro) + '</p></section>' + P.npcs + '</div>';
  }

  function legendsPage() {
    var P = guideParts();
    app.innerHTML = '<div class="guide"><section class="box"><h1>' + esc(U.nav_legends) + '</h1></section>' + P.legends + '</div>';
  }

  function gamecorner() {
    var S = D.sys, tabs = ['prizes', 'gacha', 'games'], tab = tabs.indexOf(location.hash.slice(1)) >= 0 ? location.hash.slice(1) : 'prizes';
    function coins(n) { return fill(U.gc_coins, { n: thou(n) }); }
    function monCards(sec) {
      return '<div class="mgrid">' + S.monPrizes.filter(function (m) { return m.sec === sec; }).map(function (m) {
        return '<div class="mi gcm"><span class="mic">' + (m.i >= 0 ? sprite(m.i, 'big') : m.f ? '<img class="big" src="' + pic('sprites', m.f) + '" alt="">' : '') + '</span><b>' + (m.i >= 0 ? monLink(m.i) : esc(m.n)) + '</b><span class="mp">' + esc(coins(m.c)) + '</span><span class="mb"><span class="bdg free">' + esc(fill(U.gc_lvl, { n: m.l })) + '</span></span></div>';
      }).join('') + '</div>';
    }
    var tmg = '<div class="mgrid">' + S.tmPrizes.slice().sort(function (a, b) { return a[2] - b[2] || a[0] - b[0]; }).map(function (t) {
      var mv = D.moves[t[1]];
      return '<div class="mi"><span class="mic"><img src="' + pic('items', 'tm-' + typeName(mv[1]).toLowerCase()) + '" alt=""></span><b>TM' + String(t[0]).padStart(2, '0') + ' ' + moveLink(t[1]) + '</b><span class="mp">' + esc(coins(t[2])) + '</span></div>';
    }).join('') + '</div>';
    var itg = '<div class="mgrid">' + S.itemPrizes.map(function (x) {
      return '<div class="mi"><span class="mic">' + (x[1] ? '<img src="' + pic('items', x[1]) + '" alt="">' : '') + '</span><b>' + esc(x[0]) + '</b><span class="mp">' + esc(coins(x[2])) + '</span></div>';
    }).join('') + '</div>';
    function box(t, d, body) { return '<section class="box"><h3>' + esc(t) + '</h3>' + (d ? '<p class="muted">' + esc(d) + '</p>' : '') + body + '</section>'; }
    var prizes = box(U.gc_mons, U.gc_mons_d, '<h4>' + esc(U.gc_specials) + '</h4>' + monCards('specials') + '<h4>' + esc(U.gc_pseudos) + '</h4>' + monCards('pseudos')) +
      box(U.gc_tms, U.gc_tms_d, tmg) + box(U.gc_items, '', itg) + box(U.gc_dolls, U.gc_dolls_d, '') + box(U.gc_lottery, U.gc_lottery_d, '');
    var gacha = '<section class="box"><p>' + esc(U.gacha_p1) + '</p><p class="muted">' + esc(U.gacha_p2) + '</p></section>' + S.gacha.map(function (g, gi) {
      return '<section class="box"><details class="fold"' + (gi === 0 ? ' open' : '') + '><summary><b>' + esc(g.n) + '</b> <span class="muted">(' + g.cnt + ' ' + esc(U.gacha_species) + ' · ' + esc(U.gacha_min) + ': ' + esc(coins(g.min)) + (gi === 3 ? ' · ' + esc(U.gacha_badges) : '') + ')</span></summary><div class="mgrid">' +
        g.p.map(function (m) {
          return '<div class="mi gcm"><span class="mic">' + (m[0] >= 0 ? sprite(m[0], 'big') : m[1] ? '<img class="big" src="' + pic('sprites', m[1]) + '" alt="">' : '') + '</span><b>' + (m[0] >= 0 ? monLink(m[0]) : esc(m[2])) + '</b><span class="mp">' + String(m[3]).replace('.', ',') + '%</span></div>';
        }).join('') + '</div></details></section>';
    }).join('');
    var games = '<section class="box"><p class="muted">' + esc(U.gc_guide) + '</p></section>' + S.games.map(function (g) {
      return '<section class="box"><h3>' + esc(g.n) + '</h3>' + (g.img && g.img.length ? '<div class="gshots n' + g.img.length + '">' + g.img.map(function (n) { return '<img src="assets/shots/game-' + n + '.png" alt="' + esc(g.n) + '" loading="lazy">'; }).join('') + '</div>' : '') + g.t.split('\n').map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</section>';
    }).join('');
    app.innerHTML = '<div class="gc"><section class="box"><h1>' + esc(U.nav_gc) + '</h1>' + shot('coins', 'The Game Corner clerk selling Coins: 50 for ₽1,000 or 500 for ₽10,000.') + '<p class="desc muted">' + esc(U.gc_intro) + '</p><div class="ctrls">' +
      seg('tab', [['prizes', U.gc_prizes], ['gacha', U.gc_gacha], ['games', U.gc_games]], tab) + '</div></section><div id="g-prizes">' + prizes + '</div><div id="g-gacha">' + gacha + '</div><div id="g-games">' + games + '</div></div>';
    function show() { tabs.forEach(function (k) { document.getElementById('g-' + k).hidden = k !== tab; }); }
    app.querySelector('.seg').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      tab = b.getAttribute('data-v');
      history.replaceState(null, '', tab === 'prizes' ? location.pathname + location.search : '#' + tab);
      this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      show();
    });
    show();
  }

  function systems() {
    var tabs = ['newgame', 'shiny', 'radar', 'craft', 'curry', 'survival', 'mining', 'fishing', 'trades', 'battle', 'cheats'], tab = tabs.indexOf(location.hash.slice(1)) >= 0 ? location.hash.slice(1) : 'newgame';
    function sec(t, body) { return '<section class="box"><h3>' + esc(t) + '</h3>' + body + '</section>'; }
    var ng = '<section class="box"><p class="muted">' + esc(U.ng_intro) + '</p></section>' + D.sys.setup.map(function (tb) {
      return '<section class="box"><h3>' + esc(U['ng_' + tb.t]) + '</h3>' + (tb.x ? '<p class="muted">' + esc(tb.x) + '</p>' : '') + tb.o.map(function (o) {
        return '<details class="fold"><summary>' + esc(o.n) + ' <span class="muted">(' + esc(U.ng_default) + ': ' + esc(o.v[o.d][0]) + ')</span></summary><table class="tbl"><tbody>' +
          o.v.map(function (v, i) { return '<tr><td><b>' + esc(v[0]) + '</b>' + (i === o.d ? ' <span class="bdg free">' + esc(U.ng_default) + '</span>' : '') + '</td><td>' + esc(v[1]) + '</td></tr>'; }).join('') + '</tbody></table>' + (o.x ? blocks(o.x, 'note') : '') + '</details>';
      }).join('') + '</section>';
    }).join('');
    var shiny = sec(U.shiny_t1, '<p>' + esc(U.shiny_p1) + '</p>') +
      sec(U.shiny_ts, '<p>' + esc(U.shiny_ps) + '</p><table class="tbl"><thead><tr>' + U.shiny_sh.split('|').map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + U.shiny_sr.split('|').map(function (l) { var c = l.split('~'); return '<tr><td><b>' + esc(c[0]) + '</b></td><td>' + esc(c[1]) + '</td></tr>'; }).join('') + '</tbody></table>') +
      sec(U.shiny_t2, '<table class="tbl"><tbody><tr><td><b>Catch combo 11–20</b></td><td>+3 re-rolls</td></tr><tr><td><b>Catch combo 21–30</b></td><td>+7 re-rolls</td></tr><tr><td><b>Catch combo 31+</b></td><td>+11 re-rolls</td></tr><tr><td><b>Poké Radar chain 50–99</b></td><td>+5 re-rolls</td></tr><tr><td><b>Poké Radar chain 100</b></td><td>+10 re-rolls</td></tr><tr><td><b>Poké Radar search</b></td><td>4% chance of +4 re-rolls</td></tr></tbody></table>') +
      sec(U.shiny_tx, '<p>' + esc(U.shiny_px) + '</p><div class="scroll"><table class="tbl"><thead><tr>' + U.shiny_xh.split('|').map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + U.shiny_xr.split('|').map(function (l) { var c = l.split('~'); return '<tr><td><b>' + esc(c[0]) + '</b></td><td>' + esc(c[1]) + '</td><td>' + esc(c[2]) + '</td></tr>'; }).join('') + '</tbody></table></div>') +
      sec(U.shiny_t3, '<p>' + esc(U.shiny_p3) + '</p><h4>' + esc(U.shiny_tiv) + '</h4><table class="tbl"><thead><tr>' + U.shiny_ivh.split('|').map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + U.shiny_ivr.split('|').map(function (l) { var c = l.split('~'); return '<tr><td><b>' + esc(c[0]) + '</b></td><td>' + esc(c[1]) + '</td></tr>'; }).join('') + '</tbody></table>') + sec(U.shiny_t4, '<p>' + esc(U.shiny_p4) + '</p>') + sec(U.shiny_t6, '<p>' + esc(U.shiny_p6) + '</p>');
    var radar = sec(U.radar_t1, shot('radar', 'The Poké Radar: Land, Water and Trees tabs, signal bars and the Loot panel.') + '<p>' + esc(U.radar_p1) + '</p>') +
      sec(U.radar_t2, '<table class="tbl"><tbody>' + U.radar_c.split('|').map(function (l) { var a = l.split(': '); return '<tr><td><b>' + esc(a[0]) + '</b></td><td>' + esc(a[1]) + '</td></tr>'; }).join('') + '</tbody></table>') +
      sec(U.radar_t3, '<p>' + esc(U.radar_p3) + '</p>') + sec(U.radar_t4, '<p>' + esc(U.radar_p4) + '</p>') + sec(U.radar_t5, '<p>' + esc(U.radar_p5) + '</p>');
    function chipi(n, ic) { return '<span class="ichip">' + (ic ? '<img src="' + pic('items', ic) + '" alt="">' : '') + esc(n) + '</span>'; }
    var mining = sec(U.mining_t1, '<div class="gshots n1"><img src="assets/shots/special-mining.png" alt="" loading="lazy"></div><p>' + esc(U.mining_p1) + '</p>') + sec(U.mining_t2, '<p>' + esc(U.mining_p2) + '</p>') +
      sec(U.mining_t3, '<p class="muted">' + esc(U.mining_p3) + '</p><table class="tbl"><tbody>' + D.sys.mining.map(function (c) {
        return '<tr><td><b>' + esc(U['mining_cat_' + c.k]) + '</b><br><span class="muted small">' + String(c.tot).replace('.', ',') + '% · ' + String(c.each).replace('.', ',') + '% ' + esc(U.mining_each) + '</span></td><td class="chips">' + c.i.map(function (x) { return chipi(x[0], x[1]); }).join('') + '</td></tr>';
      }).join('') + '</tbody></table>');
    var fishing = sec(U.fish_t1, shot('fishing', 'The fishing minigame.') + '<p>' + esc(U.fish_p1) + '</p>') + sec(U.fish_t2, '<p class="muted">' + esc(U.fish_p2) + '</p>' + D.sys.fishing.map(function (r) {
      return '<h4>' + esc(U['fish_' + r.k]) + '</h4><table class="tbl"><tbody>' + r.i.map(function (x) {
        return '<tr><td class="ic">' + (x[1] ? '<img src="' + pic('items', x[1]) + '" alt="">' : '') + '</td><td>' + esc(x[0]) + '</td><td class="num">' + String(x[2]).replace('.', ',') + '%</td></tr>';
      }).join('') + '</tbody></table>';
    }).join(''));
    function tmon(m, lbl) {
      return '<div class="tside"><span class="tl">' + esc(lbl) + '</span><span class="mic">' + (m[0] >= 0 ? sprite(m[0], 'big') : '<img class="big" src="' + pic('sprites', m[1]) + '" alt="">') + '</span><b>' + (m[0] >= 0 ? monLink(m[0]) : esc(m[2])) + '</b></div>';
    }
    var SV = D.sys.survival;
    var survival = '<section class="box">' + shot('survival', 'The Survival Dojo host asking which battle style you want.') + '<p>' + esc(fill(U.surv_p1, { n: SV.badges })) + '</p></section>' +
      sec(U.surv_t2, [1, 2, 3, 4, 5, 6].map(function (n) { return '<p>' + esc(U['surv_r' + n]) + '</p>'; }).join('')) +
      sec(U.surv_t3, [1, 2, 3, 4].map(function (n) { return '<p>' + esc(U['surv_m' + n]) + '</p>'; }).join('')) +
      sec(U.surv_t4, '<p>' + esc(U.surv_p4) + '</p><table class="tbl"><thead><tr><th>' + esc(U.surv_c_wins) + '</th><th>' + esc(U.surv_c_lv) + '</th><th>' + esc(U.surv_c_iv) + '</th><th>' + esc(U.surv_c_ev) + '</th><th>' + esc(U.surv_c_bst) + '</th><th>' + esc(U.surv_c_extra) + '</th><th>' + esc(U.surv_c_ai) + '</th></tr></thead><tbody>' +
        SV.tiers.map(function (t, i) {
          var next = SV.tiers[i + 1], wins = next ? t.from + '–' + (next.from - 1) : fill(U.surv_plus, { n: t.from });
          function sgn(v) { return v > 0 ? '+' + v : String(v); }
          var extra = [];
          if (t.mega) extra.push(fill(U.surv_mega, { n: t.mega }));
          if (t.sub) extra.push(U.surv_sub);
          if (t.ub) extra.push(U.surv_ub);
          if (t.res) extra.push(U.surv_res);
          return '<tr><td><b>' + wins + '</b></td><td>' + sgn(t.lv[0]) + ' to ' + sgn(t.lv[1]) + '</td><td>' + t.iv + '</td><td>' + t.ev + '%</td><td>' + t.bst[0] + (t.bst[1] < 900 ? '–' + t.bst[1] : '+') + '</td><td>' + esc(extra.length ? extra.join(', ') : U.surv_none) + '</td><td>' + esc(t.ai.join(' + ')) + '</td></tr>';
        }).join('') + '</tbody></table>') +
      sec(U.surv_t5, '<p>' + esc(fill(U.surv_p5, { m: SV.milestones.join(', ') })) + '</p>') +
      sec(U.surv_t6, '<p>' + esc(U.surv_p6) + '</p>');
    var trades = '<section class="box"><p>' + esc(U.trades_intro) + '</p></section><div class="tgrid">' + D.sys.trades.map(function (t) {
      return '<section class="box trade"><div class="trow">' + tmon(t.want, U.trade_give) + '<span class="tarr" aria-hidden="true">&rarr;</span>' + tmon(t.give, U.trade_get) + '</div><p class="small">' + esc(fill(U.trade_nick, { n: t.nick })) + (t.item ? ' ' + esc(fill(U.trade_item, { i: t.item })) : '') + '</p><p class="cities"><span>' + esc(t.place) + '</span></p></section>';
    }).join('') + '</div>';
    function kv(t) { return '<table class="tbl"><tbody>' + t.split('|').map(function (l) { var a = l.split(': '); return '<tr><td><b>' + esc(a[0]) + '</b></td><td>' + esc(a.slice(1).join(': ')) + '</td></tr>'; }).join('') + '</tbody></table>'; }
    var P = guideParts();
    var craftTab = '<div class="ctrls"><input id="q" type="search" autocomplete="off" placeholder="' + esc(U.search_recipe) + '"></div>' + P.fires + P.craft + '<p class="empty" hidden>' + esc(U.no_results) + '</p>';
    var battle = sec(U.bi_t1, shot('battle', 'The “R B-INFO” hint, marked in red, shows in the corner of the action menu. Press R while it is there.') + '<p>' + esc(U.bi_p1) + '</p>') + sec(U.bi_t2, kv(U.bi_c)) +
      sec(U.bi_t3, kv(U.bi_c2) + '<div class="shots4">' + shot('info', 'Info tab') + shot('stats', 'Stats tab') + shot('moves', 'Moves tab') + shot('field', 'Field card (SELECT)') + '</div>');
    app.innerHTML = '<div class="sys"><section class="box"><h1>' + esc(U.nav_sys) + '</h1><p class="desc muted">' + esc(U.sys_intro) + '</p><div class="ctrls">' +
      seg('tab', [['newgame', U.sys_newgame], ['shiny', U.sys_shiny], ['radar', U.sys_radar], ['craft', U.sys_craft], ['curry', U.sys_curry], ['survival', U.sys_survival], ['mining', U.sys_mining], ['fishing', U.sys_fishing], ['trades', U.sys_trades], ['battle', U.sys_battle], ['cheats', U.sys_cheats]], tab) + '</div></section><div id="g-newgame">' + ng + '</div><div id="g-shiny">' + shiny + '</div><div id="g-radar">' + radar + '</div><div id="g-craft">' + craftTab + '</div><div id="g-curry">' + P.curry + '</div><div id="g-survival">' + survival + '</div><div id="g-cheats">' + P.cheats + '</div><div id="g-mining">' + mining + '</div><div id="g-fishing">' + fishing + '</div><div id="g-trades">' + trades + '</div><div id="g-battle">' + battle + '</div></div>';
    var qs = document.getElementById('q');
    function show() {
      tabs.forEach(function (k) { document.getElementById('g-' + k).hidden = k !== tab; });
      var words = norm(qs.value).split(/\s+/).filter(Boolean), n = 0;
      document.querySelectorAll('#g-craft .it').forEach(function (r) {
        var ok = words.every(function (w) { return r.getAttribute('data-s').indexOf(w) >= 0; });
        r.hidden = !ok; if (ok) n++;
      });
      document.querySelector('#g-craft .empty').hidden = n > 0;
    }
    qs.addEventListener('input', show);
    app.querySelector('.seg').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      tab = b.getAttribute('data-v');
      history.replaceState(null, '', tab === 'newgame' ? location.pathname + location.search : '#' + tab);
      this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      show();
    });
    show();
  }

  function shot(n, cap) { return '<figure class="shot"><img src="assets/shots/info-' + n + '.png" alt="" loading="lazy">' + (cap ? '<figcaption class="muted small">' + esc(cap) + '</figcaption>' : '') + '</figure>'; }
  function trophies() {
    var TIERS = [0, 1, 2, 3], on = 'all';
    var groups = [];
    D.trophies.forEach(function (x) { (groups[x[0]] = groups[x[0]] || []).push(x); });
    app.innerHTML = '<div class="trophies"><section class="box"><h1>' + esc(U.nav_trophies) + '</h1>' + shot('trophies', 'The trophy list in the game.') + '<p class="desc muted">' + esc(U.trophy_intro) + '</p>' +
      '<div class="ctrls"><input id="q" type="search" autocomplete="off" placeholder="' + esc(U.search_trophy) + '"><span id="count"></span>' +
      seg('tier', [['all', U.all_trophies]].concat(TIERS.map(function (k) { return [k, U['trophy_tier_' + k]]; })), 'all') + '</div></section>' +
      groups.map(function (g, gi) {
        return '<section class="box grp"><h3>' + esc(U['trophy_grp_' + gi]) + '</h3><table class="tbl"><tbody>' + g.map(function (x) {
          var desc = U.trophy_desc ? U.trophy_desc[D.trophies.indexOf(x)] : x[2];
          return '<tr class="tr" data-t="' + x[3] + '" data-s="' + esc(norm(x[1] + ' ' + desc)) + '"><td class="trt"><img class="tico" src="assets/trophy-' + x[3] + '.png" alt="" width="32" height="32"><span class="tt tt-' + x[3] + '">' + esc(U['trophy_tier_' + x[3]]) + '</span></td><td><b>' +
            esc(x[1]) + '</b></td><td>' + esc(desc) + '</td></tr>';
        }).join('') + '</tbody></table></section>';
      }).join('') + '<p class="empty" hidden>' + esc(U.no_results) + '</p></div>';
    var q = document.getElementById('q'), count = document.getElementById('count');
    var rows = app.querySelectorAll('.tr');
    function filter() {
      var words = norm(q.value).split(/\s+/).filter(Boolean), n = 0;
      rows.forEach(function (r) {
        var ok = (on === 'all' || r.getAttribute('data-t') === String(on)) && words.every(function (w) { return r.getAttribute('data-s').indexOf(w) >= 0; });
        r.hidden = !ok;
        if (ok) n++;
      });
      app.querySelectorAll('.grp').forEach(function (g) { g.hidden = !g.querySelector('.tr:not([hidden])'); });
      count.textContent = fill(U.count_trophies, { n: n });
      app.querySelector('.empty').hidden = n > 0;
    }
    app.querySelector('.seg').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      on = b.getAttribute('data-v');
      this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      filter();
    });
    q.addEventListener('input', filter);
    filter();
  }

  function pokedex() {
    split(U.search_pokemon);
    var list = document.getElementById('list'), detail = document.getElementById('detail');
    var q = document.getElementById('q'), count = document.getElementById('count');
    var index = null, current = -1, moveTab = store('frj-moves') || 'lv';

    list.innerHTML = D.mons.map(function (m, i) {
      return '<a class="row" href="#' + m.s + '" data-i="' + i + '">' + sprite(i, 'mini') + '<span class="no">' + pad(m.d) + '</span>' +
        '<span class="nm">' + esc(m.n) + '</span><span class="dots">' + m.t.map(function (t) {
          return '<i class="t-' + typeName(t).toLowerCase() + '" title="' + esc(typeName(t)) + '"></i>';
        }).join('') + '</span></a>';
    }).join('') + '<p class="empty" hidden>' + esc(U.no_results) + '</p>';
    var rows = list.querySelectorAll('.row');

    var EV_SHORT = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];
    function evKey(s) { return norm(s).replace(/[^a-z0-9]/g, ''); }
    function evKeys(m) {
      var out = [];
      m.ev.forEach(function (e, n) { if (e) out.push(EV_SHORT[n], evKey(U[STATS[n]]), evKey(['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed'][n])); });
      return out;
    }

    function buildIndex() {
      index = D.mons.map(function (m) {
        var parts = [m.n, String(m.d)];
        m.a.forEach(function (a) { parts.push(D.abilities[Array.isArray(a) ? a[0] : a][0]); });
        m.lv.forEach(function (x) { parts.push(D.moves[x[1]][0]); });
        m.tm.forEach(function (x) { parts.push(D.moves[x[1]][0]); });
        m.eggm.forEach(function (x) { parts.push(D.moves[x][0]); });
        m.dz.forEach(function (x) { parts.push(D.moves[x[0]][0]); });
        m.loc.forEach(function (x) { parts.push(D.locs[x[0]].n); });
        m.loot.forEach(function (x) { parts.push(x[0]); });
        return { name: norm(m.n + ' ' + m.d), all: norm(parts.join(' | ')), types: m.t.map(function (t) { return norm(typeName(t)); }),
          evs: evKeys(m) };
      });
    }

    function filter() {
      if (!index) buildIndex();
      var words = norm(q.value).split(/\s+/).filter(Boolean), n = 0;
      function hit(i, field) {
        return words.every(function (w) {
          if (w.indexOf('type:') === 0) return index[i].types.indexOf(w.slice(5)) >= 0;
          if (w.indexOf('ev:') === 0) {
            var k = evKey(w.slice(3));
            return !!k && index[i].evs.some(function (e) { return e.indexOf(k) === 0; });
          }
          return index[i][field].indexOf(w) >= 0;
        });
      }
      var byName = words.length > 0 && index.some(function (x, i) { return hit(i, 'name'); });
      rows.forEach(function (r, i) {
        var ok = hit(i, byName ? 'name' : 'all');
        r.hidden = !ok;
        if (ok) n++;
      });
      count.textContent = fill(U.count_mons, { n: n });
      list.querySelector('.empty').hidden = n > 0;
    }

    function section(title, body, extra) {
      return '<section class="window"><div class="head"><h3>' + esc(title) + '</h3>' + (extra || '') + '</div>' + body + '</section>';
    }

    function movesTable(m) {
      var mt = moveTab === 'daisy' && !m.dz.length ? 'lv' : moveTab;
      var items = mt === 'daisy' ? m.dz.map(function (x) { return [fill(x[3] ? U.daisy_fr_p : U.daisy_fr, { f: x[2] }), x[0]]; }) : moveTab === 'tm' ? m.tm.map(function (x) { return ['TM' + String(x[0]).padStart(2, '0'), x[1]]; })
        : moveTab === 'egg' ? m.eggm.map(function (x) { return ['', x]; })
        : m.lv.map(function (x) { return [x[0] === 0 ? U.evo_move : x[0], x[1]]; });
      if (!items.length) return '<p class="muted">' + esc(U.none) + '</p>';
      return '<table class="tbl moves"><thead><tr><th>' + (mt === 'egg' ? '' : mt === 'tm' ? 'TM' : mt === 'daisy' ? esc(U.friendship) : esc(U.level)) +
        '</th><th>' + esc(U.move) + '</th><th>' + esc(U.type) + '</th><th>' + esc(U.cat) + '</th><th class="num">' + esc(U.power) +
        '</th><th class="num">' + esc(U.accuracy) + '</th><th class="num">PP</th></tr></thead><tbody>' + items.map(function (it) {
          var x = D.moves[it[1]];
          return '<tr><td class="lead">' + esc(it[0]) + '</td><td class="mv">' + moveLink(it[1]) + '</td><td>' + typeTag(x[1]) + '</td><td>' + catIcon(x[2]) + '</td><td class="num">' + (x[3] || '-') + '</td><td class="num">' + (x[4] || '-') +
            '</td><td class="num">' + x[5] + '</td></tr>';
        }).join('') + '</tbody></table>';
    }

    function evoChain(i, m) {
      var edges = EVO[m.r] || [];
      if (!edges.length) return '<p class="muted">' + esc(U.no_evolution) + '</p>';
      return '<div class="chain">' + edges.map(function (e) {
        function node(k) {
          return '<a class="node' + (k === i ? ' cur' : '') + '" href="#' + (k >= 0 ? D.mons[k].s : '') + '">' + sprite(k, 'mid') +
            '<span>' + esc(k >= 0 ? D.mons[k].n : '?') + '</span></a>';
        }
        return '<div class="step">' + node(e[0]) + '<div class="how">' + e[2].split('\n').map(function (h) { return '<span>' + esc(h) + '</span>'; }).join('') + '</div>' + node(e[1]) + '</div>';
      }).join('') + '</div>';
    }

    function show(i) {
      current = i;
      rows.forEach(function (r) { r.classList.toggle('on', +r.getAttribute('data-i') === i); });
      var m = D.mons[i];
      var total = m.st.reduce(function (a, b) { return a + b; }, 0);
      var stats = m.st.map(function (v, n) {
        return '<div class="stat"><span>' + esc(U[STATS[n]]) + '</span><b>' + v + '</b><i><em style="width:' +
          Math.min(100, v / 2.55).toFixed(1) + '%" class="' + (v >= 100 ? 'hi' : v >= 60 ? 'mid' : 'lo') + '"></em></i>' +
          (m.ev[n] ? '<u title="' + esc(U.ev_yield_tip) + '">+' + m.ev[n] + '</u>' : '<u></u>') + '</div>';
      }).join('') + '<div class="stat total"><span>' + esc(U.stat_total) + '</span><b>' + total + '</b><i></i><u></u></div>' +
        '<p class="evy"><span>' + esc(U.ev_yield) + '</span> ' + m.ev.map(function (e, n) {
          return e ? '<b>' + e + ' ' + esc(U[STATS[n]]) + '</b>' : '';
        }).filter(Boolean).join(', ') + '</p>';
      var abil = m.a.map(function (a) {
        var hidden = Array.isArray(a), x = D.abilities[hidden ? a[0] : a];
        return '<div class="abil' + (hidden ? ' hid' : '') + '"><b>' + abilLink(hidden ? a[0] : a) + (hidden ? ' <small>' + esc(U.hidden_ability) + '</small>' : '') +
          '</b><span>' + esc(x[1]) + '</span></div>';
      }).join('');
      var gender = m.f < 0 ? U.genderless : num(100 - m.f) + '% ' + U.male + ' / ' + num(m.f) + '% ' + U.female;
      var facts = [[U.catch_rate, m.cr], [U.gender, gender], [U.egg_groups, m.eg.join(', ')],
        [U.height, num(m.h / 10) + ' m'], [U.weight, num(m.w / 10) + ' kg']].map(function (f) {
        return '<div class="fact"><span>' + esc(f[0]) + '</span><b>' + esc(f[1]) + '</b></div>';
      }).join('');
      var where = whereHtml(i);
      var drops = m.loot.length ? '<div class="drops">' + m.loot.map(function (x) {
        return '<div class="drop"><span><a href="drops.html#' + slug(x[0]) + '">' + esc(x[0]) + '</a>' + (x[3] > 1 ? ' <small>x' + (x[2] === x[3] ? x[2] : x[2] + '-' + x[3]) + '</small>' : '') +
          '</span><i><em style="width:' + Math.max(2, x[1]) + '%"></em></i><b>' + x[1] + '%</b></div>';
      }).join('') + '</div><p class="muted small">' + esc(U.drops_note) + '</p>' : '<p class="muted">' + esc(U.no_drops) + '</p>';

      detail.innerHTML =
        '<a class="back" href="#">&larr; ' + esc(U.nav_pokedex) + '</a>' +
        '<div class="window card-head"><div class="frame">' + sprite(i, 'big') + '</div><div class="ident"><span class="no">No. ' + pad(m.d) +
        '</span><h1>' + esc(m.n) + '</h1><p class="cat">' + esc(m.c) + ' Pokémon</p><p>' + m.t.map(typeTag).join(' ') + '</p><p class="flavor">' +
        esc(m.x) + '</p></div></div>' +
        section(U.where, where) +
        '<div class="two">' + section(U.base_stats, stats) + section(U.abilities, abil + '<div class="facts">' + facts + '</div>') + '</div>' +
        section(U.evolutions, evoChain(i, m)) +
        section(U.tab_drops, drops) +
        section(U.tab_moves, '<div id="moves">' + movesTable(m) + '</div>',
          seg('moves', [['lv', U.level_up_moves], ['tm', U.tm_moves], ['egg', U.egg_moves]].concat(m.dz.length ? [['daisy', U.daisy_moves]] : []), moveTab === 'daisy' && !m.dz.length ? 'lv' : moveTab));
      document.title = m.n + ' | Pokémon Journey';
      document.body.classList.add('showing');
    }

    detail.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-seg="moves"] button');
      if (!b) return;
      moveTab = b.getAttribute('data-v');
      store('frj-moves', moveTab);
      b.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      document.getElementById('moves').innerHTML = movesTable(D.mons[current]);
    });

    function route() {
      var s = decodeURIComponent(location.hash.slice(1));
      var i = D.mons.findIndex(function (m) { return m.s === s; });
      if (i < 0) {
        if (current < 0) show(0);
        document.body.classList.remove('showing');
        return;
      }
      show(i);
      var r = rows[i];
      if (r.hidden) { q.value = ''; filter(); }
      var box = list.getBoundingClientRect(), rb = r.getBoundingClientRect();
      if (rb.top < box.top || rb.bottom > box.bottom) list.scrollTop += rb.top - box.top - box.height / 3;
      window.scrollTo(0, 0);
    }

    var timer;
    q.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(filter, 100); });
    onHash(route);
    count.textContent = fill(U.count_mons, { n: D.mons.length });
    route();
  }

  function encounters() {
    split(U.search_location);
    var list = document.getElementById('list'), detail = document.getElementById('detail');
    var q = document.getElementById('q'), count = document.getElementById('count');
    var tier = +(store('frj-tier') || 0), time = store('frj-time') || '1', current = -1;
    var areas = [], byArea = {};
    D.locs.forEach(function (l, i) {
      if (!byArea[l.a]) { byArea[l.a] = []; areas.push(l.a); }
      byArea[l.a].push(i);
    });
    list.innerHTML = areas.map(function (a) {
      var solo = byArea[a].length === 1 && D.locs[byArea[a][0]].n === a;
      return '<div class="group' + (solo ? ' solo' : '') + '">' + (solo ? '' : '<h4>' + esc(a) + '</h4>') + byArea[a].map(function (i) {
        var l = D.locs[i], names = [];
        l.p.forEach(function (p) { D.methods.forEach(function (k) { (p[k] || []).forEach(function (r) { if (r[0] >= 0) names.push(D.mons[r[0]].n); }); }); });
        var label = l.n.indexOf(a) === 0 && l.n !== a ? l.n.slice(a.length).trim() : l.n;
        return '<a class="row loc" href="#' + l.s + '" data-i="' + i + '" data-s="' + esc(norm(l.n + ' ' + names.join(' '))) + '"><span class="nm">' +
          esc(label) + '</span></a>';
      }).join('') + '</div>';
    }).join('') + '<p class="empty" hidden>' + esc(U.no_results) + '</p>';
    var rows = list.querySelectorAll('.row');
    var hits = document.createElement('div');
    hits.className = 'group hits';
    list.insertBefore(hits, list.firstChild);
    var monNames = D.mons.map(function (m) { return norm(m.n); });

    function filter() {
      var words = norm(q.value).split(/\s+/).filter(Boolean), n = 0, text = words.join(' ');
      var found = [];
      if (text.length >= 2) monNames.forEach(function (nm, i) { if (nm.indexOf(text) >= 0 && found.length < 8) found.push(i); });
      hits.innerHTML = found.length ? '<h4>' + esc(U.mon_results) + '</h4>' + found.map(function (i) {
        return '<a class="row mon" href="#p-' + D.mons[i].s + '">' + sprite(i, 'mini') + '<span class="nm">' + esc(D.mons[i].n) + '</span></a>';
      }).join('') : '';
      rows.forEach(function (r) {
        var s = r.getAttribute('data-s');
        var ok = words.every(function (w) { return s.indexOf(w) >= 0; });
        r.hidden = !ok;
        if (ok) n++;
      });
      list.querySelectorAll('.group').forEach(function (g) { g.hidden = !g.querySelector('.row:not([hidden])'); });
      count.textContent = fill(U.count_locs, { n: n });
      list.querySelector('.empty').hidden = n > 0 || found.length > 0;
    }

    function showMon(i) {
      rows.forEach(function (r) { r.classList.remove('on'); });
      detail.innerHTML = '<a class="back" href="#">&larr; ' + esc(U.nav_encounters) + '</a>' +
        '<div class="window loc-head"><div class="who-head">' + sprite(i, 'mid') + '<div><span class="no">' + esc(U.mon_results) + '</span><h1>' +
        esc(fill(U.where_is, { n: D.mons[i].n })) + '</h1></div></div></div>' +
        '<section class="window"><div class="head"><h3>' + esc(U.where) + '</h3></div>' + whereHtml(i) +
        '<p class="small"><a href="pokedex.html#' + D.mons[i].s + '">' + esc(U.nav_pokedex) + ': ' + esc(D.mons[i].n) + '</a></p></section>';
      document.title = D.mons[i].n + ' | Pokémon Journey';
      document.body.classList.add('showing');
    }

    function body(l) {
      var panel = l.p[l.t[tier]], col = +time;
      var same = D.methods.every(function (k) { return !panel[k] || panel[k].every(function (r) { return r[1] === r[2]; }); });
      var out = D.methods.filter(function (k) { return panel[k]; }).map(function (k) {
        var rs = panel[k].filter(function (r) { return r[col]; }).sort(function (a, b) { return b[col] - a[col]; });
        if (!rs.length) return '';
        return '<section class="window"><div class="head"><h3>' + esc(method(k)) + '</h3></div>' + rs.map(function (r) {
          return '<div class="enc">' + sprite(r[0], 'mid') + '<div class="who">' + monLink(r[0]) + '<small>' + esc(U.levels) + ' ' +
            (r[3] === r[4] ? r[3] : r[3] + '-' + r[4]) + '</small></div><i><em style="width:' + r[col] + '%"></em></i><b>' + r[col] + '%</b></div>';
        }).join('') + '</section>';
      }).join('');
      return (same ? '<p class="muted small">' + esc(U.day_night) + '</p>' : '') + '<div class="encs">' + out + '</div>';
    }

    function show(i) {
      current = i;
      rows.forEach(function (r) { r.classList.toggle('on', +r.getAttribute('data-i') === i); });
      var l = D.locs[i];
      detail.innerHTML = '<a class="back" href="#">&larr; ' + esc(U.nav_encounters) + '</a>' +
        '<div class="window loc-head"><div>' + (l.a !== l.n ? '<span class="no">' + esc(l.a) + '</span>' : '') + '<h1>' + esc(l.n) + '</h1></div>' +
        '<div class="ctrls"><label>' + esc(U.badges) + '</label>' + seg('tier', [0, 1, 2, 3].map(function (n) { return [n, tierLabel(n)]; }), tier) +
        seg('time', [['1', U.day], ['2', U.night]], time) + '</div><p class="muted small">' + esc(U.rule_time) + ' ' +
        esc(U.rule_levels) + ' ' + esc(U.rule_clamp) + '</p></div><div id="encbody">' + body(l) + '</div>';
      document.title = l.n + ' | Pokémon Journey';
      document.body.classList.add('showing');
    }

    detail.addEventListener('click', function (ev) {
      var b = ev.target.closest('.seg button');
      if (!b) return;
      var which = b.parentNode.getAttribute('data-seg');
      if (which === 'tier') { tier = +b.getAttribute('data-v'); store('frj-tier', tier); }
      if (which === 'time') { time = b.getAttribute('data-v'); store('frj-time', time); }
      b.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      document.getElementById('encbody').innerHTML = body(D.locs[current]);
    });

    function route() {
      var s = decodeURIComponent(location.hash.slice(1));
      if (s.indexOf('p-') === 0) {
        var mi = D.mons.findIndex(function (m) { return m.s === s.slice(2); });
        if (mi >= 0) { showMon(mi); window.scrollTo(0, 0); return; }
      }
      var i = D.locs.findIndex(function (l) { return l.s === s; });
      if (i < 0) {
        if (current < 0) show(0);
        document.body.classList.remove('showing');
        return;
      }
      show(i);
      window.scrollTo(0, 0);
    }

    q.addEventListener('input', filter);
    onHash(route);
    count.textContent = fill(U.count_locs, { n: D.locs.length });
    route();
  }

  function faq() {
    var FAQ = window.FRJ_T.faq || [];
    function rich(x) {
      return x.split(/(\{[^}|]+\|[^}]+\})/).map(function (part) {
        var m = /^\{([^}|]+)\|([^}]+)\}$/.exec(part);
        if (!m) return esc(part);
        var ext = /^https:/.test(m[1]);
        return '<a href="' + esc(m[1]) + '"' + (ext ? ' rel="noopener"' : '') + '>' + esc(m[2]) + '</a>';
      }).join('');
    }
    app.innerHTML = '<section class="box"><h1>' + esc(U.nav_faq) + '</h1><p class="muted">' + esc(U.faq_intro) +
      '</p><input id="fq" class="faq-q" type="search" placeholder="' + esc(U.search_faq) + '"></section>' +
      FAQ.map(function (c) {
        return '<section class="box faq-cat"><h3>' + esc(c[0]) + '</h3>' + c[1].map(function (qa) {
          return '<details class="fold" data-s="' + esc(norm(qa[0] + ' ' + (Array.isArray(qa[1]) ? qa[1].filter(function (b) { return typeof b === 'string'; }).join(' ') : qa[1]))) + '"><summary>' + esc(qa[0]) + '</summary>' + blocks(qa[1], 'ans', rich) + '</details>';
        }).join('') + '</section>';
      }).join('') + '<p class="empty muted" hidden>' + esc(U.no_results) + '</p>';
    var fq = document.getElementById('fq');
    fq.addEventListener('input', function () {
      var words = norm(fq.value).split(/\s+/).filter(Boolean), n = 0;
      app.querySelectorAll('.faq-cat').forEach(function (c) {
        var shown = 0;
        c.querySelectorAll('details').forEach(function (d) {
          var ok = words.every(function (w) { return d.getAttribute('data-s').indexOf(w) >= 0; });
          d.hidden = !ok;
          if (ok) shown++;
          d.open = ok && words.length > 0;
        });
        c.hidden = !shown;
        n += shown;
      });
      app.querySelector('.empty').hidden = n > 0;
    });
  }

  var PAGES = { faq: faq, pokedex: pokedex, encounters: encounters, moves: moves, abilities: abilities, drops: drops, trainers: trainers,
    items: items, guide: guide, legends: legendsPage, gamecorner: gamecorner, systems: systems, trophies: trophies };
  var baseTitle = document.title.split(' | ').slice(1).join(' | ') || 'Pokémon Journey Docs';

  function render(p) {
    hashFns.forEach(function (fn) { window.removeEventListener('hashchange', fn); });
    hashFns = [];
    page = PAGES[p] ? p : 'index';
    document.body.setAttribute('data-page', page);
    document.body.classList.remove('showing');
    var label = '';
    document.querySelectorAll('.menu a').forEach(function (x) {
      var on = x.getAttribute('href') === page + '.html';
      x.classList.toggle('on', on);
      if (on) label = x.textContent;
    });
    document.title = label + ' | ' + baseTitle;
    app.innerHTML = '';
    (PAGES[page] || home)();
    var mn = document.querySelector('.menu'), on = mn && mn.querySelector('a.on');
    if (on && mn.scrollWidth > mn.clientWidth) mn.scrollLeft = Math.max(0, on.offsetLeft - (mn.clientWidth - on.offsetWidth) / 2);
  }

  function pageOf(path) { var m = /([a-z]+)\.html$/.exec(path); return m ? m[1] : 'index'; }

  document.addEventListener('click', function (ev) {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var a = ev.target.closest('a[href]');
    if (!a || a.target) return;
    var m = /^([a-z]+)\.html(#.*)?$/.exec(a.getAttribute('href'));
    if (!m || !history.pushState) return;
    ev.preventDefault();
    if (m[1] === page) {
      if (m[2] && m[2] !== location.hash) location.hash = m[2];
      else if (!m[2]) { history.pushState(null, '', m[1] + '.html'); render(m[1]); window.scrollTo(0, 0); }
      return;
    }
    try { history.pushState(null, '', a.getAttribute('href')); } catch (e) { location.href = a.href; return; }
    render(m[1]);
    window.scrollTo(0, 0);
  });

  window.addEventListener('popstate', function () {
    var p = pageOf(location.pathname);
    if ((PAGES[p] ? p : 'index') !== page) render(p);
  });

  render(page);
})();
