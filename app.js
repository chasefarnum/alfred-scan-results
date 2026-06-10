/* ============================================================================
   Alfred — Scan Results concept · interactivity
   AG Grid 34.3.x Community via CDN (UMD global `agGrid`), Theming API.
   ========================================================================== */
(function () {
  'use strict';

  var SCAN = window.SCAN, CATEGORIES = window.CATEGORIES, ISSUES = window.ISSUES;
  var byId = function (id) { return document.getElementById(id); };
  var nf = function (n) { return n.toLocaleString('en-US'); };

  // Worst-first ranking: critical above moderate, then by page spread.
  var sevRank = { critical: 0, moderate: 1 };
  var ranked = ISSUES.slice().sort(function (a, b) {
    if (sevRank[a.severity] !== sevRank[b.severity]) return sevRank[a.severity] - sevRank[b.severity];
    return b.pages - a.pages;
  });
  var maxPages = Math.max.apply(null, ISSUES.map(function (i) { return i.pages; }));

  var sevLabel = { critical: 'Critical', moderate: 'Moderate' };

  /* ── Icon system (lucide-style inline SVG) ───────────────────────────────── */
  function svgIcon(inner, size) {
    size = size || 16;
    return '<svg class="ico" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';
  }
  var CAT_ICONS = {
    accessibility:  '<circle cx="12" cy="12" r="3"/><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/>',
    'image-media':  '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',
    typography:     '<path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>',
    functionality:  '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
    content:        '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h8"/>',
    'error-states': '<path d="M10.3 3.9l-8 13.9A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.2l-8-13.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    animation:      '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',
    layout:         '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
    interactive:    '<path d="M5 3l14 9-6 1.5L9.5 19z"/>',
    seo:            '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>',
  };
  var SEV_ICONS = {
    critical: '<path d="M7.86 2h8.28L22 7.86v8.28L16.14 22H7.86L2 16.14V7.86z"/><path d="M12 8v4M12 16h.01"/>',
    moderate: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  };
  function catIcon(key, size) { return svgIcon(CAT_ICONS[key] || '', size); }

  /* Plain-language impact ("why it matters") — used in the priority cards + flyout */
  var IMPACT = {
    'img-alt': 'Screen-reader users and Google image search can’t tell what these photos show. It hurts accessibility and SEO.',
    'a11y-focus': 'Anyone navigating by keyboard can’t see where they are, so they can’t reliably use the site.',
    'a11y-sr-name': 'Blind visitors hear “button, button” with no idea what each does, so they can’t request a tour.',
    'a11y-hidden-trap': 'Screen-reader users get stuck reading hidden menus sighted visitors never see.',
    'a11y-contrast': 'Your older audience and anyone in bright light struggle to read faint text and miss key info.',
    'func-forms': 'Every visitor who tries to book a tour hits an error and gives up. Your highest-intent leads, lost.',
    'func-links': 'Visitors land on “page not found” and leave; it makes the whole site feel broken.',
    'type-size': 'Tiny text is hard for a senior-living audience to read, so people zoom in or give up.',
    'content-readability': 'Dense copy buries the details families need, so they leave without an answer.',
    'error-empty': 'When something breaks, visitors see a blank screen with no way forward.',
    'anim-pause': 'Motion that won’t stop can trigger dizziness and ignores visitors’ accessibility settings.',
    'interactive-target': 'Buttons too small to tap on a phone cause mis-taps and frustration.',
    'img-size': 'Heavy images make pages slow on phones, so visitors leave before the page appears.',
    'layout-shift': 'Content jumping as the page loads makes people tap the wrong thing.',
  };

  // Categories each issue touches — keys into CAT_ICONS, primary first;
  // many issues span more than one. Rendered with the same catChip as the table.
  // Canonical category taxonomy (team-confirmed). 'ai-analysis' and 'ecommerce'
  // exist in the product but have no findings in this DSL capture.
  var CAT_LABELS = {
    accessibility: 'Accessibility', 'image-media': 'Images & Media',
    typography: 'Typography & Readability', functionality: 'Site Functionality',
    content: 'Content & Links', 'error-states': 'Error Handling',
    animation: 'Animations & Motion', layout: 'Page Layout',
    interactive: 'Interactive Elements', 'ai-analysis': 'AI-Powered Analysis',
    ecommerce: 'E-Commerce & Payments', seo: 'SEO',
  };
  var CATS = {
    'img-alt':            ['image-media', 'accessibility', 'seo'],
    'a11y-focus':         ['accessibility'],
    'a11y-sr-name':       ['accessibility'],
    'a11y-hidden-trap':   ['accessibility', 'content'],
    'a11y-contrast':      ['accessibility', 'typography'],
    'func-forms':         ['functionality'],
    'func-links':         ['functionality', 'seo'],
    'type-size':          ['typography', 'accessibility'],
    'content-readability':['content', 'typography'],
    'error-empty':        ['error-states', 'content'],
    'anim-pause':         ['animation', 'accessibility'],
    'interactive-target': ['interactive', 'accessibility'],
    'img-size':           ['image-media', 'seo'],
    'layout-shift':       ['layout', 'image-media'],
  };

  /* ── Header + meta ───────────────────────────────────────────────────────── */
  byId('siteName').textContent = SCAN.site;
  byId('scanMeta').textContent = 'Scan completed ' + SCAN.scanTime + ' · ' + SCAN.pagesCrawled + ' pages · ' + ISSUES.length + ' issues to fix';

  /* ── Priority Score model — the "why it ranks" (severity × reach × share × audience × trend) */
  // effort: 'quick' = the issue's own recommendation is a small, contained fix
  // (e.g. a11y-focus: "one global CSS rule fixes this across all pages")
  var SIGNALS = {
    'img-alt':            { findings: 312, audience: 'high', trend: 'steady' },
    'a11y-focus':         { findings: 540, audience: 'high', trend: 'new', effort: 'quick' },
    'a11y-sr-name':       { findings: 420, audience: 'high', trend: 'steady' },
    'a11y-hidden-trap':   { findings: 210, audience: 'med',  trend: 'steady' },
    'a11y-contrast':      { findings: 380, audience: 'high', trend: 'worsening', effort: 'quick' },
    'func-forms':         { findings: 28,  audience: 'high', trend: 'new', effort: 'quick' },
    'func-links':         { findings: 47,  audience: 'high', trend: 'worsening' },
    'type-size':          { findings: 290, audience: 'med',  trend: 'steady', effort: 'quick' },
    'content-readability':{ findings: 120, audience: 'med',  trend: 'steady' },
    'error-empty':        { findings: 36,  audience: 'low',  trend: 'steady' },
    'anim-pause':         { findings: 102, audience: 'med',  trend: 'new' },
    'interactive-target': { findings: 88,  audience: 'med',  trend: 'steady', effort: 'quick' },
    'img-size':           { findings: 304, audience: 'med',  trend: 'worsening', effort: 'quick' },
    'layout-shift':       { findings: 60,  audience: 'low',  trend: 'new' },
  };
  var AUD_W = { high: 12, med: 7, low: 3 }, TREND_W = { worsening: 8, new: 5, steady: 0 };
  var TREND_LABEL = { worsening: 'Worsening', new: 'New this scan', steady: 'Steady' };
  function priority(issue) {
    var s = SIGNALS[issue.id] || { findings: 50, audience: 'low', trend: 'steady' };
    var sevW = issue.severity === 'critical' ? 40 : 22;
    var reachW = Math.round(issue.pages / SCAN.pagesCrawled * 26);
    var shareW = Math.round(Math.min(s.findings / 600, 1) * 14);
    var audW = AUD_W[s.audience], trendW = TREND_W[s.trend];
    return {
      score: sevW + reachW + shareW + audW + trendW,
      findings: s.findings, audience: s.audience, trend: s.trend,
      sharePct: Math.max(1, Math.round(s.findings / SCAN.totals.problems * 100)),
      factors: [
        { k: 'Severity', v: sevW, max: 40 },
        { k: 'Reach', v: reachW + shareW, max: 40 },
        { k: 'Audience', v: audW, max: 12 },
        { k: 'Trend', v: trendW, max: 8 },
      ],
    };
  }
  var scored = ISSUES.map(function (i) { return { issue: i, p: priority(i) }; })
    .sort(function (a, b) { return b.p.score - a.p.score; });

  /* ── COMMAND CENTER (dark band: verdict + 4 charts + stat strip) ─────────── */
  (function renderCommandCenter() {
    var t = SCAN.totals;
    // Count distinct issue TYPES, not raw findings — 4,246 findings is really ~14 issues
    var critN = ISSUES.filter(function (i) { return i.severity === 'critical'; }).length;
    var modN = ISSUES.filter(function (i) { return i.severity === 'moderate'; }).length;
    var ringColor = SCAN.score >= 80 ? 'var(--good)' : SCAN.score >= 60 ? 'var(--moderate)' : 'var(--critical)';
    var delta = (SCAN.scoreDelta >= 0 ? '▲ ' : '▼ ') + Math.abs(SCAN.scoreDelta) + ' pts since last scan';
    function stat(dot, label, val, cls, sub) {
      return '<div class="cstat' + (cls ? ' ' + cls : '') + (dot ? '' : ' cstat--nodot') + '">' +
        (dot ? '<span class="cstat__dot" style="background:' + dot + '"></span>' : '') +
        '<span class="cstat__k">' + label +
          (sub ? '<span class="cstat__sub">' + sub + '</span>' : '') + '</span>' +
        '<span class="cstat__v">' + val + '</span></div>';
    }
    function kidRow(sev, label, n, findings) {
      return '<div class="brk__kid">' +
        '<span class="brk__dot" style="background:var(--' + sev + ')"></span>' +
        '<span class="brk__kid-txt"><span class="brk__kid-l">' + label + '</span>' +
        '<span class="brk__kid-f">' + nf(findings) + ' findings</span></span>' +
        '<span class="brk__kid-n">' + n + '</span></div>';
    }
    function mod(title, hint, id, take) {
      return '<div class="cmod"><div class="cmod__head"><span class="cmod__title">' + title + '</span>' +
        '<span class="cmod__hint">' + hint + '</span></div><div class="cmod__chart" id="' + id + '"></div>' +
        '<p class="cmod__take">' + take + '</p></div>';
    }
    // What's working — a genuine positive read, used sparingly (green)
    var layout = CATEGORIES.filter(function (c) { return c.key === 'layout'; })[0];
    var layoutClean = layout ? Math.round(layout.pass / (layout.pass + layout.fail) * 100) : 99;

    // Score — one encoding per fact: letter (seal) · 68/100 (precision) ·
    // band word (translation) · calibrated meter (why 68 = C)
    var sev = ringColor; // amber for a C (moderate band)
    var gradeWord = SCAN.score >= 80 ? 'Good' : SCAN.score >= 60 ? 'Moderate' : 'Needs work';
    function scoreBlock() {
      return '<div class="cmd__score-x">' +
        '<div class="cmd__scorehead">' +
          '<p class="cmd__eyebrow">Site health</p>' +
          '<p class="cmd__delta cmd__delta--' + (SCAN.scoreDelta >= 0 ? 'up' : 'down') + '">' + delta + '</p>' +
        '</div>' +
        '<div class="gradeBig"><span class="gradeBig__g" style="color:' + sev + '">' + SCAN.grade + '</span>' +
        '<span class="gradeBig__s">' + SCAN.score + '<i>/100</i></span>' +
        '<span class="gradeBig__w" style="color:' + sev + '">' + gradeWord + '</span></div>' +
        '<div class="meter" data-name="Grade bands" data-sub="80 and up is Good · 60 to 79 is Moderate · below 60 Needs work">' +
          '<div class="meter__track">' +
            '<div class="meter__fill" style="width:' + SCAN.score + '%;background:' + sev + '"></div>' +
          '</div>' +
          '<span class="meter__mark" style="left:60%"><i></i>60</span>' +
          '<span class="meter__mark" style="left:80%"><i></i>80</span>' +
        '</div>' +
        '<p class="cmd__head">A few areas need attention. Most are quick wins.</p>' +
        '</div>';
    }
    // The ledger — the card reads as the scan's story:
    // 21 pages -> 4,246 findings -> what that means -> 14 issues -> 7 / 7
    var healthyN = Math.round(SCAN.pagesCrawled * SCAN.healthyPages / 100);
    byId('cmd').innerHTML =
      '<div class="cmd__glow"></div>' +
      '<div class="cmd__verdict" style="--sev:' + ringColor + '">' +
        scoreBlock() +
        '<div class="cmd__stats">' +
          '<div class="led">' +
            '<div class="led__row"><span class="led__l">Pages scanned</span><span class="led__n">' + SCAN.pagesCrawled + '</span></div>' +
            '<div class="led__row"><span class="led__l">Findings logged</span><span class="led__n">' + nf(t.problems) + '</span></div>' +
          '</div>' +
          '<div class="led__means"><span>what that means</span></div>' +
          '<div class="brk__head">' +
            '<span class="brk__eyebrow">Issues to fix</span>' +
            '<span class="brk__big">' + (critN + modN) + '</span>' +
          '</div>' +
          '<div class="brk__kids">' +
            kidRow('critical', 'Fix now', critN, t.fixNow) +
            kidRow('moderate', 'Fix soon', modN, t.fixSoon) +
          '</div>' +
          '<div class="brk__foot">' +
            '<span class="brk__dot" style="background:var(--good)"></span>' +
            '<span class="brk__kid-txt"><span class="brk__foot-l">Healthy pages</span>' +
            '<span class="brk__kid-f">' + healthyN + ' of ' + SCAN.pagesCrawled + ' pages, issue-free</span></span>' +
            '<span class="brk__foot-v">' + SCAN.healthyPages + '%</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="cmd__charts">' +
        mod('Health trend', 'last 8 scans', 'chartTrend', 'Up ' + SCAN.scoreDelta + ' points over the last 4 scans.') +
        mod('Where the problems are', 'failed findings', 'chartCat', 'Images and typography are most of it.') +
        mod('What’s changed', 'issues · since last scan', 'chartSev', 'Net positive: health is up ' + SCAN.scoreDelta + ' points even with 3 worsening.') +
        mod('Slowest pages', 'load time', 'chartPerf', '2 of 5 key pages load slowly.') +
      '</div>';
    if (window.agCharts && window.agCharts.AgCharts) buildCharts();
  })();

  function buildCharts() {
    var C = agCharts.AgCharts;
    // Conform the charts to the scorecard's natural height (it's the reference).
    // Sizing the containers BEFORE init means AG Charts renders at the right size
    // and never balloons. chartH solves: 2*(chartH + tileOverhead) + rowGap = scorecardH.
    var vEl = document.querySelector('.cmd__verdict');
    if (vEl) {
      var scorecardH = vEl.getBoundingClientRect().height;
      var tileOverhead = 62; // tile padding + header + takeaway
      var chartH = Math.max(104, Math.round((scorecardH - 14) / 2 - tileOverhead));
      ['chartTrend', 'chartCat', 'chartSev', 'chartPerf'].forEach(function (id) {
        var c = byId(id); if (c) c.style.height = chartH + 'px';
      });
    }
    // LIGHT theme — dark labels, faint light gridlines
    var axisLabel = { color: '#64748b', fontSize: 10, fontFamily: 'Inter Tight' };
    var catLabel = { color: '#475569', fontSize: 11, fontFamily: 'Inter Tight' };   // category names — must read clearly
    var valLabel = { enabled: true, color: '#334155', fontSize: 11, fontFamily: 'Geist Mono', placement: 'outside-end' };
    var faint = 'rgba(15,23,42,0.07)';
    var common = { background: { visible: false }, legend: { enabled: false }, padding: { top: 8, right: 18, bottom: 4, left: 6 } };
    function opts(o) { return Object.assign({}, common, o); }
    var SLATE = '#94a3b8';        // neutral data colour
    var SEV = ['#e11537', '#ef8a07'], PERF = { fast: '#0aa05f', moderate: '#ef8a07', slow: '#e11537' };
    // Health = the grade colour, so amber consistently reads "overall health is moderate"
    var HEALTH = SCAN.score >= 80 ? '#0aa05f' : SCAN.score >= 60 ? '#ef8a07' : '#e11537';

    // 1 — Health trend (area) — line carries the grade colour
    C.create(opts({
      container: byId('chartTrend'), data: SCAN.history,
      series: [{ type: 'area', xKey: 'label', yKey: 'score', yName: 'Health score',
        fill: HEALTH, fillOpacity: 0.12, stroke: HEALTH, strokeWidth: 2.5,
        marker: { enabled: true, size: 5, fill: HEALTH, stroke: '#fff', strokeWidth: 2 },
        tooltip: { renderer: function (p) {
          var grade = p.datum.score >= 80 ? 'B' : p.datum.score >= 60 ? 'C' : 'D';
          return '<div class="agt"><div class="agt__t">' + p.datum.label + '</div>' +
            '<div class="agt__c"><b>' + p.datum.score + '</b> / 100 · grade ' + grade + '</div></div>'; } } }],
      // AG Charts v13: axes is an OBJECT keyed by axis type (array form is ignored)
      axes: {
        category: { position: 'bottom', label: Object.assign({ rotation: 0, autoRotate: false }, axisLabel), line: { enabled: false }, gridLine: { enabled: false } },
        number: { position: 'left', min: 40, max: 100, interval: { step: 20 },
          label: Object.assign({}, axisLabel), line: { enabled: false }, gridLine: { enabled: true, style: [{ stroke: faint }] } },
      },
    }));

    // 2 — Where the problems are — icon-box labels (name on hover) + neutral bars
    var totalFindings = CATEGORIES.reduce(function (s, c) { return s + c.fail; }, 0);
    var cats = CATEGORIES.slice().sort(function (a, b) { return b.fail - a.fail; }).slice(0, 6);
    var maxFail = cats[0].fail;
    byId('chartCat').innerHTML = '<div class="catbars">' + cats.map(function (c) {
      var pct = Math.round(c.fail / totalFindings * 100);
      return '<div class="catbar" data-name="' + c.label + '" data-sub="' + nf(c.fail) + ' findings · ' + pct + '% of all problems">' +
        '<span class="catbar__ico">' + catIcon(c.key, 13) + '</span>' +
        '<span class="catbar__name">' + c.label + '</span>' +
        '<span class="catbar__track"><span class="catbar__fill" style="width:' + Math.round(c.fail / maxFail * 100) + '%"></span></span>' +
        '<span class="catbar__v">' + nf(c.fail) + '</span></div>';
    }).join('') + '</div>';
    // cursor-following tooltip — shared, same look as the chart tooltips
    var sharedTip = byId('cattip');
    if (!sharedTip) { sharedTip = document.createElement('div'); sharedTip.id = 'cattip'; sharedTip.className = 'cattip'; document.body.appendChild(sharedTip); }
    function wireTips(nodes) {
      Array.prototype.forEach.call(nodes, function (el) {
        el.addEventListener('mousemove', function (e) {
          sharedTip.innerHTML = '<div class="agt__t">' + el.dataset.name + '</div><div class="agt__c">' + el.dataset.sub + '</div>';
          sharedTip.style.display = 'block';
          var tw = sharedTip.offsetWidth, x = e.clientX + 16, y = e.clientY + 14;
          if (x + tw > window.innerWidth - 8) x = e.clientX - tw - 16;
          sharedTip.style.left = x + 'px'; sharedTip.style.top = y + 'px';
        });
        el.addEventListener('mouseleave', function () { sharedTip.style.display = 'none'; });
      });
    }
    wireTips(byId('chartCat').querySelectorAll('.catbar'));
    wireTips(document.querySelectorAll('.meter'));

    // 3 — What's changed — composed momentum cards, each hoverable with the issues behind it
    var trend = { worsening: 0, 'new': 0, steady: 0 };
    var tFind = { worsening: 0, 'new': 0, steady: 0 };
    var tTitles = { worsening: [], 'new': [], steady: [] };
    ISSUES.forEach(function (i) { var s = SIGNALS[i.id]; var k = s ? s.trend : 'steady'; trend[k]++; if (s) tFind[k] += s.findings; tTitles[k].push(i.title); });
    function fmtTitles(arr) { return arr.length <= 3 ? arr.join(' · ') : arr.slice(0, 2).join(' · ') + ' · and ' + (arr.length - 2) + ' more'; }
    var momRows = [
      { key: 'worsening', n: trend.worsening, f: tFind.worsening, chip: 'worsening', l: 'Worsening', d: 'getting worse' },
      { key: 'new', n: trend['new'], f: tFind['new'], chip: 'new', l: 'New this scan', d: 'newly flagged' },
      { key: 'steady', n: trend.steady, f: tFind.steady, chip: 'steady', l: 'Holding steady', d: 'still unfixed' },
    ];
    byId('chartSev').innerHTML = '<div class="mom">' + momRows.map(function (m) {
      return '<div class="mom__row" data-name="' + m.l + ' · ' + m.n + ' issues" data-sub="' + fmtTitles(tTitles[m.key]) + '">' +
        '<span class="mom__txt"><span class="pqtag pqtag--' + m.chip + '">' + m.l + '</span>' +
        '<span class="mom__f">' + nf(m.f) + ' findings ' + m.d + '</span></span>' +
        '<span class="mom__num"><span class="mom__n">' + m.n + '</span>' +
        '<span class="mom__u">issue' + (m.n === 1 ? '' : 's') + '</span></span></div>';
    }).join('') + '</div>';
    wireTips(byId('chartSev').querySelectorAll('.mom__row'));

    // 4 — Slowest pages — semantic green/amber/red is earned + value labels
    var perf = PAGESPEED.pages.slice().sort(function (a, b) { return b.seconds - a.seconds; });
    C.create(opts({
      container: byId('chartPerf'), data: perf,
      series: [{ type: 'bar', direction: 'horizontal', xKey: 'url', yKey: 'seconds', yName: 'Load time',
        cornerRadius: 3, itemStyler: function (p) { return { fill: PERF[p.datum.rating] || SLATE }; },
        label: Object.assign({}, valLabel, { formatter: function (p) { return p.value + 's'; } }),
        tooltip: { renderer: function (p) {
          var r = p.datum.rating;
          var verdict = r === 'slow' ? 'loads slowly; visitors may leave first' : r === 'moderate' ? 'a little slow' : 'loads fast';
          var name = p.datum.url === '/' ? 'Homepage (/)' : p.datum.url;
          return '<div class="agt"><div class="agt__t">' + name + '</div>' +
            '<div class="agt__c"><b>' + p.datum.seconds + 's</b> · ' + verdict + '<br><span class="agt__m">' + PAGESPEED.avg + 's site average</span></div></div>'; } } }],
      // AG Charts v13: axes is an OBJECT keyed by axis type (array form is ignored)
      axes: {
        category: { position: 'left', label: Object.assign({}, catLabel, { fontFamily: 'Geist Mono', fontSize: 10 }), line: { enabled: false }, gridLine: { enabled: false } },
        number: { position: 'bottom', label: { enabled: false }, line: { enabled: false }, gridLine: { enabled: false },
          max: Math.ceil(perf[0].seconds * 1.18 * 2) / 2 },  // headroom so outside-end labels don't clip
      },
    }));
  }

  /* ── ACTION PLAN — triage board: Start here / Needs attention / Quick wins.
     Re-runs after a dismiss/restore so dismissed issues drop out and lanes backfill. ── */
  function renderPriorityQueue() {
    var el = byId('priorityQueue');
    function trendTag(p) {
      return p.trend !== 'steady' ? '<span class="pqtag pqtag--' + p.trend + '">' + TREND_LABEL[p.trend] + '</span>' : '';
    }
    // Lane assignment (disjoint). Severity outranks effort: a critical issue never
    // lands under the relaxed green label, even if its fix is easy — criticals fill
    // Start here and overflow into Needs attention. Quick wins = easy non-critical fixes.
    var pool = scored.filter(function (c) { return c.issue.status !== 'dismissed'; });
    var taken = {};
    function take(list) { list.forEach(function (c) { taken[c.issue.id] = 1; }); return list; }
    var laneNow = take(pool.filter(function (c) { return c.issue.severity === 'critical'; }).slice(0, 3));
    var laneSoon = take(pool.filter(function (c) { return !taken[c.issue.id]; }).slice(0, 3));
    var laneQuick = pool.filter(function (c) {
      return !taken[c.issue.id] && c.issue.severity !== 'critical' && (SIGNALS[c.issue.id] || {}).effort === 'quick';
    }).slice(0, 3);
    function card(r) {
      var issue = r.issue, p = r.p;
      return '<button class="tri__card" type="button" data-id="' + issue.id + '">' +
        '<span class="tri__chips"><span class="pqsev pqsev--' + issue.severity + '">' + sevLabel[issue.severity] + '</span>' + trendTag(p) + '</span>' +
        '<span class="tri__title">' + issue.title + '</span>' +
        '<span class="tri__why">' + (IMPACT[issue.id] || '') + '</span>' +
        '<span class="tri__cats">' + (CATS[issue.id] || [issue.category]).map(function (k) {
          return catChip(k, CAT_LABELS[k] || k);
        }).join('') + '</span>' +
        '<span class="tri__foot"><span class="tri__meta">affects <b>' + issue.pages + '</b> of <b>' + SCAN.pagesCrawled + '</b> pages</span>' +
        '<span class="tri__chev">' + arrow() + '</span></span>' +
      '</button>';
    }
    function lane(mod, label, sub, list) {
      return '<div class="tri__lane tri__lane--' + mod + '">' +
        '<div class="tri__head"><span class="tri__dot"></span>' +
          '<span class="tri__label">' + label + '</span>' +
          '<span class="tri__sub">' + sub + '</span></div>' +
        list.map(card).join('') +
      '</div>';
    }
    el.innerHTML =
      lane('now', 'Start here', 'The most serious problems, in order.', laneNow) +
      lane('soon', 'Needs attention', 'Next up once the first column is moving.', laneSoon) +
      lane('quick', 'Quick wins', 'Easy fixes with a big payoff. Knock out anytime.', laneQuick);
    Array.prototype.forEach.call(el.querySelectorAll('[data-id]'), function (card) {
      card.addEventListener('click', function () {
        var issue = ISSUES.filter(function (x) { return x.id === card.dataset.id; })[0];
        if (issue) openDrill(issue);
      });
    });
  }
  renderPriorityQueue();

  function sevBadge(sev) {
    return '<span class="sev sev--' + sev + '"><span class="sev__dot"></span>' + sevLabel[sev] + '</span>';
  }
  function catChip(key, label) {
    return '<span class="catchip">' + catIcon(key, 14) + label + '</span>';
  }

  /* ── Jira ticket state (mocked — looks synced, isn't) ────────────────────── */
  var TICKETS = {
    'img-alt':        { key: 'DSL-142', status: 'inprogress', assignee: { name: 'Halo QA',   initials: 'HQ' } },
    'a11y-focus':     { key: 'DSL-138', status: 'inprogress', assignee: { name: 'Eva Ramos',  initials: 'ER' } },
    'a11y-sr-name':   { key: 'DSL-145', status: 'todo',       assignee: { name: 'Halo QA',   initials: 'HQ' } },
    'a11y-contrast':  { key: 'DSL-120', status: 'done',       assignee: { name: 'Marcus Tan', initials: 'MT' } },
    'func-forms':     { key: 'DSL-151', status: 'todo',       assignee: { name: 'Halo QA',   initials: 'HQ' } },
    'anim-pause':     { key: 'DSL-149', status: 'todo',       assignee: { name: 'Eva Ramos',  initials: 'ER' } },
  };
  // One-way Jira: an issue is either Open (not sent) or Sent (posted to Jira). No bi-directional status.
  ISSUES.forEach(function (i) {
    var t = TICKETS[i.id] || null;
    i.jira = t;
    i.status = t ? 'sent' : 'open';
    i.assignee = t ? t.assignee : null;
  });

  function jiraDotSm() { return '<svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M12 2l10 10-10 10L2 12z" fill="#2684FF"/></svg>'; }
  function jiraStatusPill(issue) {
    if (issue.status === 'dismissed') return '<span class="jstatus jstatus--dismissed">Dismissed</span>';
    return issue.jira
      ? '<span class="jkey-pill">' + jiraDotSm() + issue.jira.key + '</span>'
      : '<span class="jstatus jstatus--open">Open</span>';
  }
  var EXT = '<svg class="ico" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"/></svg>';
  function rowActions() {
    return '<div class="cell-actions"><button class="ract" type="button" data-act="view">View</button></div>';
  }
  function arrow() { return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'; }

  /* ── Filter chips (category + severity) ──────────────────────────────────── */
  var activeSeverity = 'all';   // all | critical | moderate
  var chipsEl = byId('chips');
  var chipDefs = [
    { key: 'all', label: 'All issues', n: ISSUES.length },
    { key: 'critical', label: 'Critical', n: ISSUES.filter(function (i) { return i.severity === 'critical'; }).length },
    { key: 'moderate', label: 'Moderate', n: ISSUES.filter(function (i) { return i.severity === 'moderate'; }).length },
  ];
  chipDefs.forEach(function (c) {
    var b = document.createElement('button');
    b.className = 'chip';
    b.type = 'button';
    b.dataset.key = c.key;
    b.setAttribute('aria-pressed', c.key === 'all' ? 'true' : 'false');
    var dot = c.key === 'critical' ? '<span class="chip__dot" style="background:var(--critical)"></span>'
      : c.key === 'moderate' ? '<span class="chip__dot" style="background:var(--moderate)"></span>' : '';
    b.innerHTML = dot + c.label + '<span class="chip__n">' + c.n + '</span>';
    b.addEventListener('click', function () {
      activeSeverity = c.key;
      Array.prototype.forEach.call(chipsEl.children, function (ch) {
        ch.setAttribute('aria-pressed', ch.dataset.key === c.key ? 'true' : 'false');
      });
      applyFilter();
    });
    chipsEl.appendChild(b);
  });

  /* ── AG Grid ─────────────────────────────────────────────────────────────── */
  var theme = agGrid.themeQuartz.withParams({
    fontFamily: "'Inter Tight', system-ui, sans-serif",
    backgroundColor: '#ffffff',
    foregroundColor: '#0b0f17',
    headerBackgroundColor: '#fbfafc',
    headerTextColor: '#97a3b4',
    headerFontWeight: 600,
    headerFontSize: 11,
    borderColor: '#e5eaed',
    rowBorder: { style: 'solid', width: 1, color: '#eef1f3' },
    columnBorder: false,
    rowHoverColor: '#fbfafc',
    oddRowBackgroundColor: '#ffffff',
    fontSize: 13,
    headerHeight: 36,
    cellHorizontalPadding: 14,
    wrapperBorderRadius: 0,
    wrapperBorder: false,
  });

  var sevComparator = function (a, b) { return sevRank[a] - sevRank[b]; };
  var statusOrder = { sent: 0, open: 1, dismissed: 2 };

  // Order: Issue · Category · Severity · Page Spread · Status · Action
  var columnDefs = [
    {
      headerName: 'ISSUE', field: 'title', flex: 2, minWidth: 300, sortable: true,
      tooltipValueGetter: function (p) { return p.data.plain; },
      cellRenderer: function (p) {
        return '<div class="cell-issue"><div class="cell-issue__t">' + p.data.title +
          '</div><div class="cell-issue__d">' + p.data.plain + '</div></div>';
      },
      autoHeight: true,
    },
    {
      headerName: 'CATEGORY', field: 'categoryLabel', width: 172, sortable: true,
      cellRenderer: function (p) { return '<div class="cell-mid">' + catChip(p.data.category, p.value) + '</div>'; },
    },
    {
      headerName: 'SEVERITY', field: 'severity', width: 118, sortable: true,
      comparator: sevComparator,
      cellRenderer: function (p) { return '<div class="cell-mid">' + sevBadge(p.value) + '</div>'; },
    },
    {
      headerName: 'PAGE SPREAD', field: 'pages', flex: 1, minWidth: 160, sortable: true, sort: 'desc',
      cellRenderer: function (p) {
        var pct = Math.round((p.value / maxPages) * 100);
        return '<div class="cell-pages"><div class="cell-pages__bar"><div class="cell-pages__fill" style="width:' +
          pct + '%"></div></div><span class="cell-pages__n">' + p.value + '</span></div>';
      },
    },
    {
      headerName: 'STATUS', field: 'status', width: 108, sortable: true,
      comparator: function (a, b) { return statusOrder[a] - statusOrder[b]; },
      cellRenderer: function (p) { return '<div class="cell-mid">' + jiraStatusPill(p.data) + '</div>'; },
    },
    {
      headerName: 'ACTION', field: 'actions', width: 88, sortable: false,
      cellRenderer: function (p) { return '<div class="cell-mid">' + rowActions(p.data) + '</div>'; },
    },
  ];

  var gridApi;
  var gridOptions = {
    theme: theme,
    columnDefs: columnDefs,
    rowData: ranked,
    rowHeight: 44,
    domLayout: 'autoHeight',
    enableBrowserTooltips: true,
    tooltipShowDelay: 300,
    suppressCellFocus: true,
    suppressMovableColumns: true,
    suppressDragLeaveHidesColumns: true,
    defaultColDef: { suppressMovable: true, resizable: false, lockPosition: true, sortable: true },
    rowClassRules: { 'row-dismissed': function (p) { return p.data.status === 'dismissed'; } },
    onRowClicked: function (e) { openDrill(e.data); },
    onGridReady: function (p) { gridApi = p.api; },
  };

  agGrid.createGrid(byId('issuesGrid'), gridOptions);

  /* ── Search + filter wiring ──────────────────────────────────────────────── */
  byId('search').addEventListener('input', function (e) {
    gridApi.setGridOption('quickFilterText', e.target.value);
  });

  function applyFilter() {
    if (!gridApi) return;
    if (activeSeverity === 'all') {
      gridApi.setGridOption('rowData', ranked);
    } else {
      gridApi.setGridOption('rowData', ranked.filter(function (i) { return i.severity === activeSeverity; }));
    }
  }

  /* ── Ticket flyout (Jira-flavored: view existing / create new) ───────────── */
  var scrim = byId('scrim'), drill = byId('drill');

  var ICO = {
    desc: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>',
    ev:   '<path d="M3 7h3l2-2h8l2 2h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
    fix:  '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1h6c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"/>',
    act:  '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    com:  '<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3 21l1.9-5.6A8.5 8.5 0 1 1 21 11.5z"/>',
    code: '<path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    alert: '<path d="M10.3 3.9l-8 13.9A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.2l-8-13.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  };
  function blockLabel(name, k) { return '<p class="drill__block-label">' + svgIcon(ICO[k], 13) + name + '</p>'; }

  var PAGE_POOL = ['/', '/floor-plans', '/amenities', '/contact', '/our-community', '/dining',
    '/care-levels', '/gallery', '/events', '/schedule-a-tour', '/blog', '/locations'];
  function affectedPages(issue) {
    var shown = PAGE_POOL.slice(0, Math.min(5, issue.pages));
    var more = issue.pages - shown.length;
    var chips = shown.map(function (p) { return '<span class="pagechip">' + p + '</span>'; }).join('');
    if (more > 0) chips += '<span class="pagechip pagechip--more">+' + more + ' more</span>';
    return '<div class="pagechips">' + chips + '</div>';
  }

  function priorityHtml(sev) {
    var crit = sev === 'critical';
    var arrow = crit ? 'M12 4v16M12 4l-5 5M12 4l5 5' : 'M5 12h14';
    return '<span class="jpri jpri--' + (crit ? 'critical' : 'moderate') + '"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + arrow + '"/></svg>' + (crit ? 'Highest' : 'Medium') + '</span>';
  }
  function avatarHtml(a) { return a ? '<span class="javatar">' + a.initials + '</span>' : '<span class="javatar javatar--none">+</span>'; }
  function metaItem(k, v) { return '<div class="jmeta__item"><span class="jmeta__k">' + k + '</span><span class="jmeta__v">' + v + '</span></div>'; }
  function statusCtl(issue) {
    if (issue.status === 'dismissed') return '<span class="jstatus jstatus--dismissed">Dismissed</span>';
    return issue.jira
      ? '<span class="jkey-pill">' + jiraDotSm() + issue.jira.key + '</span>'
      : '<span class="jstatus jstatus--open">Open · not sent</span>';
  }
  function wcagLabel(issue) { return issue.wcag ? '<span class="jlabel">' + issue.wcag.split('·')[0].trim() + '</span>' : ''; }

  function renderMeta(issue) {
    var out = '';
    out += metaItem('Jira status', statusCtl(issue));
    out += metaItem('Assignee', '<span class="jassignee">' + avatarHtml(issue.assignee) + (issue.assignee ? issue.assignee.name : 'Unassigned') + '</span>');
    out += metaItem('Priority', priorityHtml(issue.severity));
    out += metaItem('Pages affected', '<span class="jassignee"><b class="jnum">' + issue.pages + '</b>&nbsp;of ' + SCAN.pagesCrawled + '</span>');
    out += metaItem('Labels', '<span class="jlabels">' + (CATS[issue.id] || [issue.category]).map(function (k) {
      return catChip(k, CAT_LABELS[k] || k);
    }).join('') + wcagLabel(issue) + '</span>');
    out += metaItem('Detected by', '<span class="jassignee"><span class="javatar javatar--bot">AI</span>Alfred scan</span>');
    return out;
  }

  // Annotated screenshot — a believable mock: browser chrome + faux DSL page + a
  // crimson annotation box on the flagged element + a callout label.
  function shotHtml(issue) {
    var page = (PAGE_POOL.slice(0, Math.min(5, issue.pages))[0] || '/');
    return '<div class="shot">' +
      '<div class="shot__bar"><span class="shot__dots"><i></i><i></i><i></i></span>' +
        '<span class="shot__url">discoveryseniorliving.com' + page + '</span></div>' +
      '<div class="shot__page">' +
        '<div class="shot__nav"><span class="shot__logo"></span><span class="shot__navlinks"><i></i><i></i><i></i><i></i></span></div>' +
        '<div class="shot__hero"></div>' +
        '<div class="shot__lines"><i></i><i></i><i style="width:60%"></i></div>' +
        '<div class="shot__row"><span class="shot__thumb"></span><span class="shot__thumb"></span><span class="shot__thumb"></span></div>' +
        '<div class="shot__pin"></div>' +
        '<div class="shot__callout">' + issue.title + '</div>' +
      '</div>' +
      '<div class="shot__cap">' + issue.screenshot + '</div></div>';
  }

  // One-way activity: only events Alfred actually knows about (it can't read Jira back).
  function activityHtml(issue) {
    var items = [['Alfred', 'detected this in scan ', '#SC-0608', ' · Jun 8, 3:56 PM']];
    if (issue.jira) items.push(['Alfred', 'posted this to Jira as ', issue.jira.key, ' · Jun 8, 4:10 PM']);
    return '<ul class="activity">' + items.map(function (it) {
      return '<li class="activity__i"><span class="activity__dot"></span><span class="activity__t"><b>' + it[0] + '</b> ' + it[1] + '<b>' + it[2] + '</b>' + it[3] + '</span></li>';
    }).join('') + '</ul>';
  }
  var IMPACT = {
    'img-alt': 'Visitors using screen readers, and Google image search, can\'t tell what these photos show. It hurts both accessibility and your SEO.',
    'a11y-focus': 'Anyone navigating without a mouse (keyboard or assistive tech) can\'t see where they are on the page, so they can\'t reliably use your site.',
    'a11y-sr-name': 'Blind and low-vision visitors hear "button, button" with no idea what each does, so they can\'t complete key actions like requesting a tour.',
    'a11y-hidden-trap': 'Screen-reader users get stuck reading hidden menus that sighted visitors never see, making pages confusing and frustrating to navigate.',
    'a11y-contrast': 'Your older audience, exactly who this site is for, and anyone in bright sunlight struggle to read faint text and miss key information.',
    'func-forms': 'Every visitor who tries to book a tour hits an error and gives up. These are your highest-intent leads, lost silently.',
    'func-links': 'Visitors who click these links land on a "page not found" screen. Many leave, and it makes the site feel broken.',
    'type-size': 'Tiny text is hard for a senior-living audience to read. People zoom in awkwardly or give up on the page.',
    'content-readability': 'Dense, long copy buries the details families need about care levels, so they leave without the answer they came for.',
    'error-empty': 'When something goes wrong, visitors see a blank screen with no way forward and assume the whole site is broken.',
    'anim-pause': 'Motion that won\'t stop can trigger dizziness or nausea for sensitive visitors, and it ignores their accessibility settings.',
    'interactive-target': 'Buttons too small to tap on a phone cause mis-taps and frustration, especially for less dexterous visitors.',
    'img-size': 'Heavy images make pages slow to load, especially on phones. Visitors leave before the page even appears.',
    'layout-shift': 'Content jumping around as the page loads makes people tap the wrong thing and lose their place mid-read.',
  };

  /* Jira ticket content — written to be posted to Jira as-is (article-writing pass) */
  var TICKET_CONTENT = {
    'img-alt': {
      steps: ['Open any page with imagery (e.g. /amenities).', 'Inspect <img> elements or run a screen reader.', 'Note images with missing or empty alt attributes.'],
      expected: 'Every meaningful image exposes a descriptive alt attribute; decorative images use alt="".',
      actual: 'Images on 19 pages have missing or empty alt text; screen readers and search engines can\'t interpret them.',
      acceptance: ['All meaningful images have descriptive alt text.', 'Decorative images use empty alt="".', 'Re-scan returns 0 missing-alt findings.'],
    },
    'a11y-focus': {
      steps: ['Open any page (e.g. /).', 'Press Tab repeatedly to move through links and buttons.', 'Observe that the focused element shows no visible outline.'],
      expected: 'Each focusable element shows a clear visible focus ring (≥2px) when navigated by keyboard.',
      actual: 'Focused elements compute outline-width: 0 on 18 pages; keyboard users can\'t see where they are.',
      acceptance: ['A visible focus ring appears on every link, button, and form field.', 'Meets WCAG 2.4.7 (Focus Visible).', 'Verified on /, /floor-plans, /contact.'],
    },
    'a11y-sr-name': {
      steps: ['Open a page with icon-only buttons (e.g. the header).', 'Navigate with a screen reader.', 'Note controls announced as "button" with no name.'],
      expected: 'Every control exposes a meaningful accessible name (aria-label or text content).',
      actual: 'Icon-only controls on 16 pages expose empty accessible names.',
      acceptance: ['Every icon button has an aria-label describing its action.', 'Screen reader announces a meaningful name for each control.', 'Meets WCAG 4.1.2 (Name, Role, Value).'],
    },
    'a11y-hidden-trap': {
      steps: ['Open a page with a collapsed / off-canvas menu.', 'Tab through the page with the menu closed.', 'Observe focus entering hidden, off-screen content.'],
      expected: 'Hidden and off-screen content is removed from tab order and the a11y tree until shown.',
      actual: 'Off-canvas menus on 14 pages retain DOM focus and are read aloud while visually hidden.',
      acceptance: ['Collapsed content is aria-hidden / not focusable until opened.', 'No focus trap on hidden elements.', 'Meets WCAG 1.3.2 (Meaningful Sequence).'],
    },
    'a11y-contrast': {
      steps: ['Open a page with body or caption text (e.g. /our-community).', 'Measure text-to-background contrast.', 'Note ratios below 4.5:1.'],
      expected: 'All text meets a contrast ratio of at least 4.5:1 against its background.',
      actual: 'Secondary text renders at 3.1:1 on 8 pages, below the WCAG AA threshold.',
      acceptance: ['Secondary text darkened to ≥4.5:1 (e.g. #595959 on white).', 'Re-scan returns 0 contrast violations.', 'Meets WCAG 1.4.3 (Contrast).'],
    },
    'func-forms': {
      steps: ['Open /schedule-a-tour.', 'Complete and submit the form.', 'Observe a 500 response and no on-screen feedback.'],
      expected: 'The form submits successfully and shows a confirmation message.',
      actual: 'POST /tour-request returns 500 on 4 pages; the visitor sees nothing and the lead is lost.',
      acceptance: ['Form endpoint returns 2xx and stores the submission.', 'Visible success and error states.', 'Verified on all 4 affected forms.'],
    },
    'func-links': {
      steps: ['Open the site nav and footer.', 'Click each internal link.', 'Note links resolving to a 404.'],
      expected: 'All internal links resolve to a valid (2xx) page.',
      actual: '47 internal links across 9 pages resolve to 404, including nav and footer links.',
      acceptance: ['Broken links updated or redirected.', 'Nav and footer links verified sitewide.', 'Re-scan returns 0 broken internal links.'],
    },
    'type-size': {
      steps: ['Open a content page (e.g. /care-levels).', 'Inspect paragraph font-size.', 'Note text rendering below 16px.'],
      expected: 'Body text renders at a minimum of 16px and scales up, not down.',
      actual: 'Paragraph text drops to 12px on 11 pages, a real barrier for the senior-living audience.',
      acceptance: ['Body text ≥16px sitewide.', 'Text scales without breaking layout.', 'Verified on content templates.'],
    },
    'content-readability': {
      steps: ['Open a content-heavy page (e.g. /care-levels).', 'Assess sentence length and reading level.', 'Note dense, long-form paragraphs.'],
      expected: 'Copy reads at a Flesch score ≥60, plain and scannable.',
      actual: 'Reading level lands at 41–52 on 7 pages; key details are buried in long paragraphs.',
      acceptance: ['Long paragraphs broken up; plain language used.', 'Flesch ≥60 on affected pages.', 'Key info front-loaded per section.'],
    },
    'error-empty': {
      steps: ['Trigger an error or empty result (e.g. search with no matches).', 'Observe the resulting screen.', 'Note a blank panel with no guidance.'],
      expected: 'Error and empty states show a clear message and a way forward.',
      actual: 'Empty / error states on 3 pages render a blank container with no recovery action.',
      acceptance: ['Friendly message + "back to home" link on every error/empty state.', 'No dead-end screens.', 'Verified on search and 404.'],
    },
    'anim-pause': {
      steps: ['Enable "reduce motion" in OS settings.', 'Open the homepage hero / carousel.', 'Observe motion continuing to autoplay.'],
      expected: 'Motion respects prefers-reduced-motion and pauses large or auto-playing animation.',
      actual: 'Carousels and transitions on 10 pages ignore reduced-motion and keep autoplaying.',
      acceptance: ['prefers-reduced-motion honored sitewide.', 'Autoplay / large transitions pause when set.', 'Meets WCAG 2.3.3.'],
    },
    'interactive-target': {
      steps: ['Open the site at a 375px (phone) viewport.', 'Attempt to tap small controls (e.g. footer icons).', 'Note targets smaller than 24px.'],
      expected: 'Interactive targets are at least 24×24px (44px recommended on mobile).',
      actual: 'Buttons and links on 6 pages measure ~18px, causing mis-taps.',
      acceptance: ['All tap targets ≥24×24px.', 'Mobile spacing prevents adjacent mis-taps.', 'Meets WCAG 2.5.8 (Target Size).'],
    },
    'img-size': {
      steps: ['Open an image-heavy page (e.g. /gallery).', 'Inspect served image dimensions and weight.', 'Note full-resolution originals served unscaled.'],
      expected: 'Images are compressed, responsively sized, and served in modern formats.',
      actual: '2–5MB originals are served at display width on 12 pages, slowing load.',
      acceptance: ['Images resized to layout + WebP/AVIF.', 'LCP within budget on affected pages.', 'Re-scan returns 0 oversized-image findings.'],
    },
    'layout-shift': {
      steps: ['Open a page on a throttled connection (e.g. /).', 'Watch content as it loads.', 'Note elements jumping as images / embeds load.'],
      expected: 'Layout is stable on load (CLS ≤ 0.1).',
      actual: 'CLS measures 0.18–0.27 on 5 pages; content shifts as media loads.',
      acceptance: ['Space reserved for images and embeds.', 'CLS ≤ 0.1 on affected pages.', 'Verified on key templates.'],
    },
  };

  function tfield(label, body) { return '<div class="tfield"><div class="tfield__k">' + label + '</div>' + body + '</div>'; }
  var CHECK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h12M4 12h16M4 17h9"/></svg>';

  function renderBody(issue) {
    var tc = TICKET_CONTENT[issue.id] || {};
    var html = '';
    // Plain-language first — for the non-technical owner.
    html += tfield('What’s wrong', '<p class="tbody">' + issue.plain + '</p>');
    if (IMPACT[issue.id]) html += '<div class="tfield tfield--why">' + '<div class="tfield__k">Why it matters</div><p class="tbody">' + IMPACT[issue.id] + '</p></div>';
    if (tc.expected || tc.actual) {
      html += tfield('Expected vs. actual', '<div class="tea">' +
        '<div class="tea__col tea__col--ok"><div class="tea__k tea__k--ok">' + svgIcon(ICO.check, 12) + 'What should happen</div><p class="tbody">' + (tc.expected || '') + '</p></div>' +
        '<div class="tea__col tea__col--bad"><div class="tea__k tea__k--bad">' + svgIcon(ICO.alert, 12) + 'What’s happening now</div><p class="tbody">' + (tc.actual || '') + '</p></div></div>');
    }
    if (tc.steps) html += tfield('How to see it yourself', '<ol class="tsteps tcard">' + tc.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>');
    html += tfield('How to fix it', '<div class="tfix">' + svgIcon(ICO.fix, 16) + '<p class="tbody">' + issue.recommend + '</p></div>');
    if (tc.acceptance) html += tfield('Done when', '<ul class="tac tcard">' + tc.acceptance.map(function (a) { return '<li><span class="tac__box"></span>' + a + '</li>'; }).join('') + '</ul>');
    html += tfield('Affected pages', affectedPages(issue));
    html += tfield('Attachment', shotHtml(issue));
    // Detail kept, but secondary — for whoever picks up the ticket.
    html += '<details class="tech"><summary class="tech__sum">' + svgIcon(ICO.code, 14) + 'Technical detail (WCAG ref + raw check)</summary>' +
      '<pre class="tech__code">' + issue.technical + (issue.wcag ? '\n\n' + issue.wcag : '') + '\n\nEnvironment: all templates · Alfred scan #SC-0608 · Jun 8, 2026</pre></details>';
    html += tfield('Activity', activityHtml(issue));
    return html;
  }

  function jiraMarkSm() { return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M12 2l10 10-10 10L2 12z" fill="#2684FF"/></svg>'; }
  var HELP_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4.5"/><path d="M12 18h.01"/></svg>';
  // PRD F10: "Need help?" stays the owner's primary action (they can't fix code),
  // but compact. Create a ticket / Dismiss are the working actions.
  var DISMISS_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M5.7 5.7l12.6 12.6"/></svg>';
  var RESTORE_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M3 13a9 9 0 1 0 3-7.7L3 7"/></svg>';
  // The working actions: Create/Open ticket (primary) + Dismiss issue (explicit secondary).
  // Need help? demoted to tertiary.
  function jiraMarkWhite() { return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M12 2l10 10-10 10L2 12z" fill="#fff"/></svg>'; }
  function renderFoot(issue) {
    var dismiss = issue.status === 'dismissed'
      ? '<button class="btn" id="footRestore" type="button">' + RESTORE_ICON + 'Restore issue</button>'
      : '<button class="btn" id="footDismiss" type="button" title="Not a real problem? Remove it from this report.">' + DISMISS_ICON + 'Dismiss issue</button>';
    var jira = issue.jira
      ? '<button class="btn btn--jira" id="footOpen" type="button">' + jiraMarkWhite() + 'Open ticket</button>'
      : '<button class="btn btn--jira" id="footCreate" type="button">' + jiraMarkWhite() + 'Create a ticket</button>';
    var help = '<button class="btn btn--ghost btn--sm" id="footHelp" type="button">' + HELP_ICON + 'Need help?</button>';
    return help + dismiss + jira;
  }
  function wireFoot(issue) {
    var h = byId('footHelp'); if (h) h.addEventListener('click', function () { toast('Help request sent. We’ll email you with instructions.'); });
    var c = byId('footCreate'); if (c) c.addEventListener('click', function () { createTicket(issue); });
    var o = byId('footOpen'); if (o) o.addEventListener('click', function () { toast(jiraMarkSm() + '&nbsp;Opening <b>&nbsp;' + issue.jira.key + '</b>&nbsp;in Jira…'); });
    var d = byId('footDismiss'); if (d) d.addEventListener('click', function () {
      issue.status = 'dismissed';
      renderPriorityQueue(); refreshGrid(); closeDrill();
      toast('“' + issue.title + '” dismissed. Removed from your action plan.');
    });
    var r = byId('footRestore'); if (r) r.addEventListener('click', function () {
      issue.status = issue.jira ? 'sent' : 'open';
      renderPriorityQueue(); refreshGrid();
      toast('“' + issue.title + '” restored.');
      openDrill(issue);
    });
  }

  function refreshGrid() { if (gridApi) { gridApi.refreshCells({ force: true }); gridApi.redrawRows(); } }
  function createTicket(issue) {
    var key = 'DSL-' + (150 + Math.floor(Math.random() * 49));
    issue.jira = { key: key, assignee: { name: 'Halo QA', initials: 'HQ' } };
    issue.status = 'sent'; issue.assignee = issue.jira.assignee;
    refreshGrid();
    toast(jiraMarkSm() + '&nbsp;Posted <b>&nbsp;' + key + '</b>&nbsp;to Jira · assigned to Halo QA');
    openDrill(issue);
  }

  function openDrill(issue) {
    drill.dataset.mode = issue.jira ? 'sent' : 'open';
    byId('drillProjText').textContent = issue.jira ? ('DSL board · ' + issue.jira.key) : 'Preview, will post to DSL board';
    byId('drillTitle').textContent = issue.title;
    byId('drillMeta').innerHTML = renderMeta(issue);
    byId('drillBody').innerHTML = renderBody(issue);
    byId('drillFoot').innerHTML = renderFoot(issue);
    wireFoot(issue);
    scrim.dataset.open = 'true';
    drill.dataset.open = 'true';
    drill.setAttribute('aria-hidden', 'false');
    byId('drillClose').focus();
  }
  function closeDrill() {
    scrim.dataset.open = 'false';
    drill.dataset.open = 'false';
    drill.setAttribute('aria-hidden', 'true');
  }

  /* toast */
  var toastEl = byId('toast'), toastTimer;
  function toast(html) {
    toastEl.innerHTML = html;
    toastEl.dataset.show = 'true';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.dataset.show = 'false'; }, 3400);
  }

  byId('drillClose').addEventListener('click', closeDrill);
  scrim.addEventListener('click', closeDrill);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrill(); });

  // deep-link: ?ticket=<issue-id> opens that ticket on load
  var deep = (location.search.match(/ticket=([\w-]+)/) || [])[1];
  if (deep) {
    var di = ISSUES.filter(function (i) { return i.id === deep; })[0];
    if (di) openDrill(di);
  }
})();
