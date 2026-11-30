/* DAR Region VIII — LAD Accomplishment & Optool Balance Interactive Dashboard */
(function () {
  'use strict';

  const SPREADSHEET_ID = '176xL0Hn-y1LeTyPwa7TVDCrm0vQNd5Tj_Vq9E782ZmE';
  const PINCS_TABS = [
    { sheet: 'Pincs(Biliran)',  gid: '521611622',  province: 'BILIRAN' },
    { sheet: 'Pincs(Esamar)',   gid: '1292233137', province: 'EASTERN SAMAR' },
    { sheet: 'Pincs(Leyte)',    gid: '41644386',   province: 'LEYTE' },
    { sheet: 'Pincs(Nsamar)',   gid: '1946131536', province: 'NORTHERN SAMAR' },
    { sheet: 'Pincs(Samar)',    gid: '57242801',   province: 'WESTERN SAMAR' },
    { sheet: 'Pincs(So.Leyte)', gid: '10004583',   province: 'SOUTHERN LEYTE' }
  ];
  const SHEET_GIDS = {
    Conso: '915109054',
    'NEP(CY2026 Target)': '125840710',
    OptoolBalance: '743732438',
    'Pincs(Biliran)': '521611622',
    'Pincs(Esamar)': '1292233137',
    'Pincs(Leyte)': '41644386',
    'Pincs(Nsamar)': '1946131536',
    'Pincs(Samar)': '57242801',
    'Pincs(So.Leyte)': '10004583'
  };
  const STORAGE_NEP_KEY = 'dar_r8_nep_overrides_v1';
  const STORAGE_CACHE_KEY = 'dar_r8_synced_cache_v5';
  const STORAGE_AUTOSYNC_KEY = 'dar_r8_auto_sync_v1';
  const AUTO_SYNC_INTERVAL_MS = 60000;
  let _syncInFlight = null;
  let _lastSyncAttemptAt = 0;
  let _autoSyncTimer = null;
  let _autoSyncEnabled = localStorage.getItem(STORAGE_AUTOSYNC_KEY) !== '0';

  const OFFICIAL_PROVINCES = [
    'BILIRAN',
    'EASTERN SAMAR',
    'LEYTE',
    'NORTHERN SAMAR',
    'WESTERN SAMAR',
    'SOUTHERN LEYTE'
  ];

  const PROVINCE_DISPLAY = {
    'BILIRAN': 'Biliran',
    'EASTERN SAMAR': 'Eastern Samar',
    'LEYTE': 'Leyte',
    'NORTHERN SAMAR': 'Northern Samar',
    'WESTERN SAMAR': 'Samar',
    'SOUTHERN LEYTE': 'Southern Leyte'
  };

  const MILESTONE_VISUALS = {
    'CF DOCUMENTATION': {
      label: 'CF Documentation',
      color: '#0284c7',
      icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>'
    },
    'LAND SURVEY': {
      label: 'Land Survey',
      color: '#16a34a',
      icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2L4.5 20.3l.7.7L12 18l6.8 3 .7-.7z"/></svg>'
    },
    'LAND VALUATION': {
      label: 'Land Valuation',
      color: '#f59e0b',
      icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="7" y1="9" x2="17" y2="9"/><line x1="7" y1="14" x2="12" y2="14"/></svg>'
    },
    'EP/CLOA REGISTRATION': {
      label: 'EP CLOA Registration',
      color: '#9333ea',
      icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="8" r="5"/><path d="M8.5 13L7 22l5-3 5 3-1.5-9"/></svg>'
    },
    'EP/CLOA DISTRIBUTED': {
      label: 'EP CLOA Distribution',
      color: '#0891b2',
      icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>'
    },
    'LEASEHOLD': {
      label: 'Leasehold',
      color: '#10b981',
      icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>'
    },
    'DOCUMENTATION OF DNYD': {
      label: 'Documentation of DNYD',
      color: '#0f766e',
      icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15l2 2 4-4"/></svg>'
    },
    'DOCUMENTATION OF DNYP': {
      label: 'Documentation of DNYP',
      color: '#d97706',
      icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="14" x2="15" y2="14"/><line x1="9" y1="18" x2="13" y2="18"/></svg>'
    },
    'ARB INSTALLATION': {
      label: 'ARB Installation',
      color: '#2563eb',
      icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>'
    },
    'INSTALLATION OF UNINSTALLED ARBs': {
      label: 'Installation (Uninstalled ARBs)',
      color: '#3b82f6',
      icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>'
    }
  };

  const OFFICIAL_MILESTONES = [
    'CF DOCUMENTATION',
    'LAND SURVEY',
    'LAND VALUATION',
    'EP/CLOA REGISTRATION',
    'EP/CLOA DISTRIBUTED',
    'LEASEHOLD'
  ];

  const EXCLUDED_MILESTONES = new Set([
    'ARB INSTALLATION',
    'INSTALLATION OF UNINSTALLED ARBS'
  ]);

  const OFFICIAL_PROGRAMS = [
    'REGULAR LAD',
    'DOCUMENTATION OF DNYD',
    'DOCUMENTATION OF DNYP'
  ];

  const EXCLUDED_PROGRAMS = new Set([
    'EO 75 LANDHOLDINGS',
    'EO 75'
  ]);

  function normProgram(p) {
    const s = String(p || '').trim().toUpperCase();
    if (!s) return '';
    if (s.includes('DNYP') || s.includes('DBYP') || s.includes('DBYD') || s.startsWith('REDOCUMENTATION')) return 'DOCUMENTATION OF DNYP';
    if (s.includes('DNYD') || s.includes('DYND')) return 'DOCUMENTATION OF DNYD';
    return s;
  }

  const STAGE_META = {
    'Pre-Documentation':     { color: '#64748b', codes: '1.0 – 2.c', order: 1 },
    'Survey & ARB ID':       { color: '#2563eb', codes: '3.0 – 4.b.8', order: 2 },
    'FI & CF Documentation': { color: '#0d9488', codes: '5.0 – 9.0', order: 3 },
    'Valuation & COD':       { color: '#d97706', codes: '10 – 12', order: 4 },
    'EP/CLOA & Registration':{ color: '#15803d', codes: '13 – 15', order: 5 },
    'No Status':             { color: '#dc2626', codes: 'Blank', order: 6 }
  };

  const CODE_DESCRIPTIONS = Object.assign({
    '1.0': 'Conducted Research and Gathered Documents',
    '2.a.1': 'Served NOC personally or substituted Service',
    '2.a.2': 'Posted NOC in 2 conspicuous places',
    '2.a.3': 'Conducted Pre-OCI',
    '2.b': 'Projected Landholding on LC Map',
    '2.c': 'Served Acceptance Letter for VOS to concerned LO',
    '3.0': 'Conducted Preliminary survey activities',
    '4.a': 'Conducted segregation survey and PLUM (multi-crops)',
    '4.b.1': 'Conducted Info Dissemination',
    '4.b.2': 'Prepared & Served Preliminary List of ARBs',
    '4.b.3': 'Conducted screening of potential ARBs',
    '4.b.4': 'Prepared Masterlist of ARBs',
    '4.b.5': 'Obtained BARC Certification',
    '4.b.6': "Served copies of PARO's approved Masterlist",
    '4.b.7': 'Posted Masterlist of ARBs',
    '4.b.8': 'Prepared APFU & arranged ARB oath-taking',
    '5.0': 'Prepared for conduct of Field Investigation (FI)',
    '6.0': 'Conducted Joint DAR-LBP Field Investigation',
    '7.a': 'Completed CF Documentation & Transmitted CF to DARPO',
    '7.b.1': 'Conducted subdivision survey & prepared survey returns',
    '7.b.2': 'Reviewed & submitted Survey Plan to LMS/LRA for IVAS',
    '8.0': 'Reviewed CF and transmitted to DAR-LBP PPU',
    '9.0': 'Conducted DAR-LBP Pre-Processing & submitted CF to LBP-AOC/HO',
    '10': 'Received ASP & Transmitted w/ APFU and LADIS to LBP-AOC/HO',
    '11': 'Received MOV, served copy to LO & posted Notice on NLVA',
    '12': 'Received Certificate of Deposit (COD)',
    '13': 'Prepared Land Distribution Folder (LDF)',
    '14': 'Generated EP/CLOA and had it signed & sealed',
    '15': 'Forwarded EP/CLOA to ROD for Registration',
    'NO STATUS': 'No Current Status Recorded'
  }, (window.DAR_DASHBOARD_SNAPSHOT && window.DAR_DASHBOARD_SNAPSHOT.codeDescriptions) || {});

  // ==================== APP STATE ====================
  const state = {
    meta: (window.DAR_DASHBOARD_SNAPSHOT && window.DAR_DASHBOARD_SNAPSHOT.meta) || {
      spreadsheetId: SPREADSHEET_ID,
      syncedAt: new Date().toISOString(),
      consoPlaceholders: []
    },
    conso: [],
    nep: [],
    optool: [],
    pincs: [],
    activeTab: 'nep',
    nepFilters: {
      province: 'ALL',
      programs: [],
      milestones: [],
      marpo: 'ALL',
      remarks: [],
      metric: 'area',
      includeBlankMarpo: true,
      marpoRankBy: 'weighted',
      marpoView: 'list',
      mcdView: 'list',
      mcdSearch: '',
      mcdColMcd: '',
      mcdStatus: 'ALL',
      mcdMarpoTag: 'ALL',
      mcdTargetFilter: 'ALL',
      mcdAccompFilter: 'ALL',
      mcdBalanceFilter: 'ALL',
      mcdLhsFilter: 'ALL',
      mcdSort: 'accomp_desc',
      search: '',
      page: 1,
      pageSize: 25
    },
    optFilters: {
      province: 'ALL',
      mcd: 'ALL',
      stage: 'ALL',
      codes: [],
      prob: 'ALL',
      year: 'ALL',
      targetYear: 'ALL',
      metric: 'lhs',
      mcdView: 'status',
      mcdSearch: '',
      statusView: 'summary',
      search: '',
      page: 1,
      pageSize: 25
    },
    pincsFilters: {
      province: 'ALL',
      milestone: 'ALL',
      agency: 'ALL',
      status: 'ALL',
      search: ''
    },
    colFilters: {
      mcd: {},
      conso: {},
      opt: {},
      optMcd: {}
    },
    tablePages: {}
  };

  // ==================== UTILITIES ====================
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function num(v) {
    if (v === null || v === undefined || v === '') return 0;
    const n = parseFloat(String(v).replace(/,/g, '').trim());
    return isNaN(n) ? 0 : n;
  }

  function fmtInt(n) {
    return Math.round(n || 0).toLocaleString('en-US');
  }

  function fmtArea(n) {
    return (n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  }

  function fmtAreaShort(n) {
    return (n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtMetric(val, metric) {
    if (metric === 'area' || metric === 'carpable' || metric === 'totalArea') {
      return fmtAreaShort(val) + ' Has';
    }
    return fmtInt(val);
  }

  function fmtPct(accompl, target) {
    if (!target || target <= 0) return null;
    return (accompl / target) * 100;
  }

  function fixMojibake(s) {
    if (!s) return '';
    return String(s).replace(/Ã‘/g, 'Ñ').replace(/Ã±/g, 'ñ').trim();
  }

  function normProvince(p) {
    const s = String(p || '').trim().toUpperCase();
    if (!s) return '';
    if (s === 'SAMAR' || s === 'W. SAMAR' || s === 'W.SAMAR') return 'WESTERN SAMAR';
    if (s === 'E. SAMAR' || s === 'E.SAMAR') return 'EASTERN SAMAR';
    if (s === 'N. SAMAR' || s === 'N.SAMAR') return 'NORTHERN SAMAR';
    if (s === 'SO. LEYTE' || s === 'SO.LEYTE' || s === 'S. LEYTE') return 'SOUTHERN LEYTE';
    return s;
  }

  function excelSerialToISO(v) {
    const s = String(v == null ? '' : v).trim();
    if (!s) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const gvizDate = s.match(/^Date\((\d+),(\d+),(\d+)\)$/);
    if (gvizDate) {
      const y = gvizDate[1];
      const m = String(parseInt(gvizDate[2], 10) + 1).padStart(2, '0');
      const d = String(parseInt(gvizDate[3], 10)).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    if (/^\d{5}(\.\d+)?$/.test(s)) {
      const serial = parseFloat(s);
      const d = new Date(Math.floor(serial - 25569) * 86400 * 1000);
      if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
    }
    const mdy = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
    if (mdy) {
      let yr = parseInt(mdy[3], 10);
      if (yr < 100) yr += 2000;
      return `${yr}-${String(parseInt(mdy[1], 10)).padStart(2, '0')}-${String(parseInt(mdy[2], 10)).padStart(2, '0')}`;
    }
    const dt = new Date(s);
    if (!isNaN(dt.getTime()) && /\d{4}/.test(s)) return dt.toISOString().slice(0, 10);
    return s;
  }

  function fmtDateDisplay(iso) {
    if (!iso) return '—';
    const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return iso;
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${months[parseInt(m[2], 10) - 1]} ${parseInt(m[3], 10)}, ${m[1]}`;
  }

  function codeRank(code) {
    if (!code || code === 'NO STATUS') return -1;
    const parts = String(code).trim().toLowerCase().split('.');
    const major = parseInt(parts[0], 10) || 0;
    let sub1 = 0;
    let sub2 = 0;
    if (parts.length > 1) {
      sub1 = /^\d+$/.test(parts[1]) ? parseInt(parts[1], 10) : (parts[1].charCodeAt(0) - 96);
    }
    if (parts.length > 2) {
      sub2 = /^\d+$/.test(parts[2]) ? parseInt(parts[2], 10) : (parts[2].charCodeAt(0) - 96);
    }
    return major * 10000 + sub1 * 100 + sub2;
  }

  function codeStage(code) {
    if (!code || code === 'NO STATUS') return 'No Status';
    const major = parseInt(String(code).split('.')[0], 10) || 0;
    if (major <= 2) return 'Pre-Documentation';
    if (major <= 4) return 'Survey & ARB ID';
    if (major <= 9) return 'FI & CF Documentation';
    if (major <= 12) return 'Valuation & COD';
    return 'EP/CLOA & Registration';
  }

  function parseHighestStatus(statusStr) {
    if (!statusStr || !String(statusStr).trim()) {
      return { code: 'NO STATUS', rank: -1, date: '', latestDate: '', count: 0 };
    }
    const entries = String(statusStr).split(',').map(s => s.trim()).filter(Boolean);
    let best = null;
    let latestISO = '';
    for (const entry of entries) {
      const m = entry.match(/^([0-9]+(?:\.[a-z0-9]+)*)\s*(?:\(([^)]+)\))?/i);
      if (!m) continue;
      const code = m[1].trim();
      const isoDate = excelSerialToISO(m[2] || '');
      const rank = codeRank(code);
      if (isoDate && isoDate > latestISO) latestISO = isoDate;
      if (!best || rank > best.rank || (rank === best.rank && isoDate > best.date)) {
        best = { code, rank, date: isoDate };
      }
    }
    if (!best) return { code: 'NO STATUS', rank: -1, date: '', latestDate: '', count: 0 };
    return { code: best.code, rank: best.rank, date: best.date, latestDate: latestISO || best.date, count: entries.length };
  }

  function parseCSV(text) {
    const clean = text.replace(/^\uFEFF/, '');
    const rows = [];
    let row = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (inQuotes) {
        if (ch === '"') {
          if (clean[i + 1] === '"') { cur += '"'; i++; }
          else inQuotes = false;
        } else cur += ch;
      } else {
        if (ch === '"') inQuotes = true;
        else if (ch === ',') { row.push(cur); cur = ''; }
        else if (ch === '\r') { if (clean[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
        else if (ch === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
        else cur += ch;
      }
    }
    if (cur.length > 0 || row.length > 0) { row.push(cur); rows.push(row); }
    return rows;
  }

  function downloadCSV(filename, headers, rows) {
    const escapeCell = (v) => {
      const s = String(v == null ? '' : v);
      return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const lines = [headers.map(escapeCell).join(',')];
    for (const r of rows) lines.push(r.map(escapeCell).join(','));
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 250);
  }

  function showToast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 3600);
  }

  // Tooltip helpers
  const tooltipEl = $('#chartTooltip');
  function bindTooltip(el, html) {
    el.addEventListener('mouseenter', (e) => {
      tooltipEl.innerHTML = html;
      tooltipEl.style.display = 'block';
      moveTooltip(e);
    });
    el.addEventListener('mousemove', moveTooltip);
    el.addEventListener('mouseleave', () => { tooltipEl.style.display = 'none'; });
  }
  function moveTooltip(e) {
    const pad = 14;
    let x = e.clientX + pad;
    let y = e.clientY + pad;
    if (x + 280 > window.innerWidth) x = e.clientX - 280 - pad;
    if (y + 120 > window.innerHeight) y = e.clientY - 120 - pad;
    tooltipEl.style.left = Math.max(8, x) + 'px';
    tooltipEl.style.top = Math.max(8, y) + 'px';
  }

  // ==================== ROW NORMALIZERS (for Snapshot, Live Sync, CSV) ====================
  function parseConsoRows(rows) {
    const out = [];
    const placeholders = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r || !r.length) continue;
      const lhid = String(r[0] || '').trim();
      if (/no data displayed/i.test(lhid)) { placeholders.push(lhid); continue; }
      const province = normProvince(r[6]);
      const milestone = String(r[17] || '').trim().toUpperCase();
      const marpo = fixMojibake(r[14]).toUpperCase();
      const area = num(r[11]);
      const lo = fixMojibake(r[2]);
      // Keep row if it has an LHID OR any real accomplishment data (e.g. Leasehold rows with blank LHID)
      if (!lhid && !province && !milestone && !marpo && !lo && area === 0) continue;
      out.push({
        lhid: lhid || '—',
        title: fixMojibake(r[1]),
        lo,
        moa: String(r[3] || '').trim(),
        phase: String(r[4] || '').trim(),
        region: String(r[5] || 'VIII').trim(),
        province,
        mcd: fixMojibake(r[7]).toUpperCase(),
        barangay: fixMojibake(r[8]).toUpperCase(),
        targetYear: String(r[9] || '').trim(),
        problematic: String(r[10] || '').trim() === '1' ? 1 : 0,
        area,
        surveyNo: fixMojibake(r[12]),
        lotNo: fixMojibake(r[13]),
        marpo,
        arbs: num(r[15]),
        program: normProgram(r[16]),
        milestone,
        date: excelSerialToISO(r[18]),
        remarks: fixMojibake(r[19])
      });
    }
    return { data: out, placeholders };
  }

  function parseNepRows(rows) {
    if (!rows || rows.length < 2) return [];
    const hdr = rows[0].map(h => String(h || '').trim().toLowerCase());
    // Detect "NEP(CY2026 Target)" format: Province_Code, Province, LHS, AREA, ARBs, Year, Milestone, Program
    const isCy2026Format = hdr[0] === 'province_code' || (hdr[2] === 'lhs' && hdr[3] === 'area');
    const progColIdx = hdr.indexOf('program') >= 0 ? hdr.indexOf('program') : 7;

    const out = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r || !r.some(c => String(c || '').trim())) continue;
      if (isCy2026Format) {
        const prov = normProvince(r[0] || r[1]);
        const milestone = String(r[6] || '').trim().toUpperCase();
        const program = normProgram(r[progColIdx]);
        const targetArea = num(r[3]);
        const targetLHs = num(r[2]);
        const targetARBs = num(r[4]);
        if (!prov && !milestone && !program) continue;
        // Skip placeholder province rows that have no milestone, no program, and all 0 targets
        if (!milestone && !program && targetArea === 0 && targetLHs === 0 && targetARBs === 0) continue;
        out.push({
          province: prov,
          mcd: '',
          marpo: '',
          program,
          milestone,
          targetYear: String(r[5] || '2026').trim(),
          targetArea,
          targetLHs,
          targetARBs,
          remarks: ''
        });
      } else {
        out.push({
          province: normProvince(r[0]),
          mcd: fixMojibake(r[1]).toUpperCase(),
          marpo: fixMojibake(r[2]).toUpperCase(),
          program: normProgram(r[3]),
          milestone: String(r[4] || '').trim().toUpperCase(),
          targetYear: String(r[5] || '').trim(),
          targetArea: num(r[6]),
          targetLHs: num(r[7]),
          targetARBs: num(r[8]),
          remarks: fixMojibake(r[9])
        });
      }
    }
    return out;
  }

  function parseOptoolRows(rows) {
    const out = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r || !r.length) continue;
      const lhid = String(r[0] || '').trim();
      if (!lhid) continue;
      const parsed = parseHighestStatus(r[20]);
      out.push({
        lhid,
        title: fixMojibake(r[1]),
        lo: fixMojibake(r[2]),
        moa: String(r[3] || '').trim(),
        phase: String(r[4] || '').trim(),
        province: normProvince(r[6]) || 'UNSPECIFIED',
        mcd: fixMojibake(r[7]).toUpperCase(),
        barangay: fixMojibake(r[8]).toUpperCase(),
        targetYear: String(r[10] || '').trim(),
        pipelineYear: String(r[11] || '').trim(),
        problematic: String(r[12] || '').trim() === '1' ? 1 : 0,
        totalArea: num(r[13]),
        computedArea: num(r[14]),
        distributedArea: num(r[15]),
        carpable: num(r[18]),
        nonCarpable: num(r[19]),
        rawStatus: String(r[20] || '').trim(),
        hCode: parsed.code,
        hRank: parsed.rank,
        hDate: parsed.date,
        latestDate: parsed.latestDate,
        statusCount: parsed.count,
        landSize: String(r[22] || '').trim()
      });
    }
    return out;
  }

  function parsePincsRows(rows, defaultProvince, sheetName) {
    if (!rows || !rows.length) return [];
    let headerIdx = -1;
    for (let i = 0; i < Math.min(rows.length, 6); i++) {
      const joined = (rows[i] || []).map(c => String(c || '').trim().toUpperCase()).join('|');
      if (joined.includes('PINCS') || (joined.includes('MILESTONE') && joined.includes('PROVINCE'))) {
        headerIdx = i;
        break;
      }
    }
    const startIdx = headerIdx >= 0 ? headerIdx + 1 : 1;
    const out = [];
    for (let i = startIdx; i < rows.length; i++) {
      const r = rows[i];
      if (!r || !r.length) continue;
      const milestone = String(r[0] || '').trim().toUpperCase();
      const issue = fixMojibake(r[1]);
      const province = normProvince(r[2]) || defaultProvince;
      const lhs = num(r[3]);
      const area = num(r[4]);
      const agencies = fixMojibake(r[5]);
      const recommended = fixMojibake(r[6]);
      const actionsTaken = fixMojibake(r[7]);
      if (!milestone && !issue && !agencies && !recommended && !actionsTaken && lhs === 0 && area === 0) continue;
      out.push({
        sourceSheet: sheetName,
        milestone,
        issue,
        province,
        lhs,
        area,
        agencies,
        recommended,
        actionsTaken
      });
    }
    return out;
  }

  // ==================== GOOGLE SHEETS LIVE JSONP SYNC ====================
  function fetchGvizSheet(sheetName) {
    return new Promise((resolve, reject) => {
      const cbName = '__gvizCb_' + sheetName.replace(/[^a-zA-Z0-9]/g, '') + '_' + Math.floor(Math.random() * 1e7);
      const timer = setTimeout(() => {
        cleanup();
        reject(new Error(`Timeout loading "${sheetName}". Ensure the Google Sheet is shared as "Anyone with the link can view", or use Import CSV.`));
      }, 12000);

      function cleanup() {
        clearTimeout(timer);
        delete window[cbName];
        if (script && script.parentNode) script.parentNode.removeChild(script);
      }

      window[cbName] = function (resp) {
        cleanup();
        if (!resp || resp.status === 'error' || !resp.table) {
          reject(new Error(`Could not read "${sheetName}" from Google Sheets.`));
          return;
        }
        const cols = resp.table.cols.map(c => c.label || '');
        const rows = [cols];
        for (const row of resp.table.rows) {
          const vals = (row.c || []).map(cell => {
            if (!cell) return '';
            if (cell.f !== undefined && cell.f !== null && String(cell.v || '').startsWith('Date(')) return cell.v;
            return cell.v !== undefined && cell.v !== null ? String(cell.v) : '';
          });
          rows.push(vals);
        }
        resolve(rows);
      };

      const script = document.createElement('script');
      script.onerror = () => {
        cleanup();
        reject(new Error(`Network or permission error fetching "${sheetName}".`));
      };
      script.src = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:json;responseHandler:${cbName}&sheet=${encodeURIComponent(sheetName)}&headers=1&_t=${Date.now()}`;
      document.head.appendChild(script);
    });
  }

  function saveSyncedCache() {
    try {
      const payload = {
        meta: state.meta,
        conso: state.conso,
        nep: state.nep,
        optool: state.optool,
        pincs: state.pincs
      };
      localStorage.setItem(STORAGE_CACHE_KEY, JSON.stringify(payload));
    } catch (_) {
      try {
        localStorage.setItem(STORAGE_CACHE_KEY, JSON.stringify({
          meta: state.meta,
          conso: state.conso,
          nep: state.nep,
          pincs: state.pincs
        }));
      } catch (_2) {}
    }
  }

  function loadSyncedCache() {
    try {
      const raw = localStorage.getItem(STORAGE_CACHE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  // Fetch unfiltered CSV via /api/sheet (works on BOTH Vercel serverless AND localhost server.js —
  // completely ignores all active Google Sheets Basic Filters!).
  // For OptoolBalance, NEVER fall back to gviz (which obeys Google Sheets filters and can hide rows!).
  async function fetchSheetUnfiltered(sheetName, opts) {
    const gid = SHEET_GIDS[sheetName];
    const allowGvizFallback = !(opts && opts.noGvizFallback);
    if (gid && location.protocol.startsWith('http')) {
      try {
        const resp = await fetch(`/api/sheet?gid=${encodeURIComponent(gid)}&_t=${Date.now()}`, { cache: 'no-store' });
        if (resp.ok) {
          const text = await resp.text();
          if (text && !/^\s*<!doctype html/i.test(text)) {
            return parseCSV(text);
          }
        }
      } catch (_) {
        // Fall through only if gviz fallback is allowed
      }
    }
    if (!allowGvizFallback) return null;
    return fetchGvizSheet(sheetName);
  }

  function computeDataFingerprint() {
    const str = JSON.stringify({
      c: state.conso,
      n: state.nep,
      o: state.optool,
      p: state.pincs
    });
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return `${state.conso.length}:${state.nep.length}:${state.optool.length}:${state.pincs.length}:${h >>> 0}`;
  }

  function updateAutoSyncUi(isSyncing) {
    const btn = $('#btnAutoSync');
    const topDot = $('#topAutoSyncDot');
    const topTxt = $('#topAutoSyncText');
    const sideLabel = $('#sidebarSyncLabel');
    if (btn) btn.classList.toggle('paused', !_autoSyncEnabled);
    if (topDot) {
      topDot.className = isSyncing
        ? 'status-dot status-sync'
        : (_autoSyncEnabled ? 'status-dot status-ok' : 'status-dot');
    }
    if (topTxt) {
      topTxt.textContent = isSyncing
        ? 'Syncing...'
        : (_autoSyncEnabled ? 'Auto-Sync: ON' : 'Auto-Sync: OFF');
    }
    if (sideLabel) {
      sideLabel.textContent = _autoSyncEnabled ? 'Auto-Sync (60s)' : 'Auto-Sync Paused';
    }
  }

  function syncFromGoogleSheets(opts) {
    if (_syncInFlight) return _syncInFlight;
    const isManual = !(opts && opts.silent);
    const isBackground = !!(opts && opts.background);
    const dot = $('#syncStatusDot');
    const txt = $('#syncStatusText');
    _lastSyncAttemptAt = Date.now();
    if (dot) dot.className = 'status-dot status-sync';
    if (txt) txt.textContent = isManual ? 'Syncing live from Google Sheets...' : 'Auto-syncing from Google Sheets...';
    updateAutoSyncUi(true);

    _syncInFlight = (async () => {
      try {
        const beforeSig = computeDataFingerprint();
        const settled = await Promise.allSettled([
          fetchSheetUnfiltered('Conso'),
          fetchSheetUnfiltered('NEP(CY2026 Target)'),
          // OptoolBalance ONLY accepts unfiltered /api/sheet CSV — never filtered gviz!
          fetchSheetUnfiltered('OptoolBalance', { noGvizFallback: true }),
          ...PINCS_TABS.map(t => fetchSheetUnfiltered(t.sheet))
        ]);

        const consoRes = settled[0];
        const nepRes = settled[1];
        const optRes = settled[2];
        const pincsRes = settled.slice(3);

        let updatedCoreCount = 0;
        let lastErrMsg = '';

        if (consoRes.status === 'fulfilled' && Array.isArray(consoRes.value)) {
          const parsedConso = parseConsoRows(consoRes.value);
          state.conso = parsedConso.data;
          state.meta.consoPlaceholders = parsedConso.placeholders;
          updatedCoreCount++;
        } else if (consoRes.status === 'rejected') {
          lastErrMsg = consoRes.reason?.message || 'Conso sync failed';
        }

        if (nepRes.status === 'fulfilled' && Array.isArray(nepRes.value)) {
          const parsedNep = parseNepRows(nepRes.value);
          // On silent auto-sync, preserve local in-app NEP edits if Google Sheet NEP still totals 0
          const sheetNepSum = parsedNep.reduce((s, r) => s + r.targetArea + r.targetLHs + r.targetARBs, 0);
          const hasLocalNep = !!localStorage.getItem(STORAGE_NEP_KEY);
          if (isManual || sheetNepSum > 0 || !hasLocalNep) {
            state.nep = parsedNep;
            if (isManual || sheetNepSum > 0) localStorage.removeItem(STORAGE_NEP_KEY);
          }
          updatedCoreCount++;
        } else if (nepRes.status === 'rejected' && !lastErrMsg) {
          lastErrMsg = nepRes.reason?.message || 'NEP sync failed';
        }

        if (optRes.status === 'fulfilled' && Array.isArray(optRes.value)) {
          const parsedOpt = parseOptoolRows(optRes.value);
          // Only update OptoolBalance from unfiltered CSV export; otherwise preserve existing full dataset
          if (parsedOpt && parsedOpt.length > 0) {
            state.optool = parsedOpt;
            updatedCoreCount++;
          }
        } else if (optRes.status === 'rejected' && !lastErrMsg) {
          lastErrMsg = optRes.reason?.message || 'Optool sync failed';
        }

        const anyPincsFulfilled = pincsRes.some(r => r.status === 'fulfilled');
        if (anyPincsFulfilled) {
          const parsedPincs = [];
          PINCS_TABS.forEach((t, idx) => {
            const res = pincsRes[idx];
            if (res && res.status === 'fulfilled') {
              parsedPincs.push(...parsePincsRows(res.value || [], t.province, t.sheet));
            } else {
              parsedPincs.push(...state.pincs.filter(p => p.province === t.province));
            }
          });
          state.pincs = parsedPincs;
        }

        if (updatedCoreCount === 0 && !anyPincsFulfilled) {
          throw new Error(lastErrMsg || 'Unable to reach Google Sheets right now.');
        }

        const afterSig = computeDataFingerprint();
        const dataChanged = afterSig !== beforeSig;

        state.meta.syncedAt = new Date().toISOString();
        state.meta.source = 'google-sheets-live';
        saveSyncedCache();

        const syncTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (dot) dot.className = 'status-dot status-ok';
        if (txt) txt.textContent = 'Live synced: ' + syncTimeStr;
        if ($('#lpSyncDot')) $('#lpSyncDot').className = 'status-dot status-ok';
        if ($('#lpSyncText')) $('#lpSyncText').textContent = (_autoSyncEnabled ? 'Auto-synced: ' : 'Live synced: ') + syncTimeStr;

        if (!isBackground || dataChanged) {
          populateFilterDropdowns();
          renderAll();
        }
        if (isManual) {
          showToast(`Live sync complete! Conso: ${state.conso.length}, NEP: ${state.nep.length}, Optool: ${state.optool.length}, PINCs: ${state.pincs.length}`);
        } else if (isBackground && dataChanged) {
          showToast(`Google Sheets updated (${syncTimeStr}) — dashboard refreshed automatically.`);
        }
      } catch (err) {
        if (isManual) {
          if (dot) dot.className = 'status-dot status-warn';
          if (txt) txt.textContent = 'Using saved data (set Sheet to Viewer link or Import CSV)';
          showToast(err.message);
        } else {
          if (dot) dot.className = 'status-dot status-warn';
          const dt = state.meta.syncedAt ? new Date(state.meta.syncedAt).toLocaleString() : 'Snapshot';
          if (txt) txt.textContent = (state.meta.source === 'google-sheets-live' ? 'Cached sync: ' : 'Snapshot: ') + dt;
        }
      } finally {
        _syncInFlight = null;
        updateAutoSyncUi(false);
      }
    })();

    return _syncInFlight;
  }

  function startAutoSyncLoop() {
    if (_autoSyncTimer) {
      clearInterval(_autoSyncTimer);
      _autoSyncTimer = null;
    }
    if (_autoSyncEnabled) {
      _autoSyncTimer = setInterval(() => {
        if (!document.hidden && navigator.onLine !== false) {
          syncFromGoogleSheets({ silent: true, background: true });
        }
      }, AUTO_SYNC_INTERVAL_MS);
    }
    updateAutoSyncUi(false);
  }

  function setAutoSyncEnabled(enabled) {
    _autoSyncEnabled = !!enabled;
    localStorage.setItem(STORAGE_AUTOSYNC_KEY, _autoSyncEnabled ? '1' : '0');
    startAutoSyncLoop();
    if (_autoSyncEnabled) {
      showToast('Auto-sync enabled — refreshing from Google Sheets every 60s.');
      syncFromGoogleSheets({ silent: true, background: true });
    } else {
      showToast('Auto-sync paused. Click "Sync Sheets" anytime to refresh manually.');
    }
  }

  // ==================== FILTER POPULATION ====================
  function fillSelect(id, values, allLabel, currentVal) {
    const el = $(id);
    if (!el) return;
    el.innerHTML = `<option value="ALL">${esc(allLabel)}</option>` +
      values.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
    if (values.includes(currentVal)) el.value = currentVal;
    else el.value = 'ALL';
  }

  const NON_LAD_SUBPROGRAMS = [
    'DOCUMENTATION OF DNYD',
    'DOCUMENTATION OF DNYP',
    'LEASEHOLD'
  ];

  const PROGRAM_DISPLAY = {
    'REGULAR LAD': 'REGULAR LAD',
    'DOCUMENTATION OF DNYD': 'DNYD (Non-LAD)',
    'DOCUMENTATION OF DNYP': 'DNYP (Non-LAD)',
    'LEASEHOLD': 'Leasehold (Non-LAD)'
  };

  function isNonLadProgram(prog) {
    if (Array.isArray(prog)) {
      return prog.length > 0 && prog.every(p => isNonLadProgram(p));
    }
    const p = String(prog || '').trim().toUpperCase();
    return p === 'NON-LAD' || NON_LAD_SUBPROGRAMS.includes(p);
  }

  function isRowNonLad(r) {
    const m = String(r.milestone || '').trim().toUpperCase();
    const p = normProgram(r.program);
    return m === 'LEASEHOLD' || p === 'NON-LAD' || p === 'DOCUMENTATION OF DNYD' || p === 'DOCUMENTATION OF DNYP';
  }

  function matchesSingleProgram(r, selectedProg, isNepRow) {
    if (!selectedProg || selectedProg === 'ALL') return true;
    const m = String(r.milestone || '').trim().toUpperCase();
    const p = normProgram(r.program);
    if (selectedProg === 'NON-LAD') return isRowNonLad(r);
    if (selectedProg === 'LEASEHOLD') return m === 'LEASEHOLD';
    if (selectedProg === 'DOCUMENTATION OF DNYD' || selectedProg === 'DOCUMENTATION OF DNYP') {
      if (m === 'LEASEHOLD') return false;
      return p === selectedProg;
    }
    // REGULAR LAD (and any other LAD program) excludes all Non-LAD rows (Leasehold, DNYD, DNYP)
    if (isRowNonLad(r)) return false;
    if (isNepRow) {
      const nepHasPrograms = state.nep.some(x => Boolean(normProgram(x.program)));
      if (nepHasPrograms) return p === selectedProg;
      if (p && p !== selectedProg) return false;
      return true;
    }
    return (p || '(UNSPECIFIED)') === selectedProg;
  }

  function matchesProgramFilter(r, selectedPrograms, isNepRow) {
    if (typeof selectedPrograms === 'string') return matchesSingleProgram(r, selectedPrograms, isNepRow);
    if (!Array.isArray(selectedPrograms) || selectedPrograms.length === 0) return true;
    return selectedPrograms.some(sp => matchesSingleProgram(r, sp, isNepRow));
  }

  function matchesMilestonesFilter(milestoneVal, selectedMilestones) {
    if (!Array.isArray(selectedMilestones) || selectedMilestones.length === 0) return true;
    const m = String(milestoneVal || '').trim().toUpperCase() || '(UNSPECIFIED)';
    return selectedMilestones.includes(m);
  }

  function formatProgramScope(programs) {
    if (!programs || !programs.length) return '';
    if (programs.length === 1) return PROGRAM_DISPLAY[programs[0]] || programs[0];
    if (programs.length === 3 && NON_LAD_SUBPROGRAMS.every(x => programs.includes(x))) return 'All Non-LAD';
    return programs.map(p => p === 'DOCUMENTATION OF DNYD' ? 'DNYD' : p === 'DOCUMENTATION OF DNYP' ? 'DNYP' : p).join(' + ');
  }

  function syncNepCascadingFilters() {
    const f = state.nepFilters;
    const prov = f.province;
    const provConso = prov === 'ALL' ? state.conso : state.conso.filter(r => r.province === prov);
    const provNep = prov === 'ALL' ? state.nep : state.nep.filter(r => r.province === prov);

    // 1. Multi-Select Programs owned by selected Province
    const progList = ['REGULAR LAD', ...NON_LAD_SUBPROGRAMS];
    const progCounts = {};
    progList.forEach(p => { progCounts[p] = 0; });
    const extraSet = new Set();
    for (const r of provConso) {
      const p = normProgram(r.program);
      if (p && !EXCLUDED_PROGRAMS.has(p) && p !== 'NON-LAD' && !progList.includes(p)) {
        extraSet.add(p);
      }
      for (const opt of [...progList, ...extraSet]) {
        if (matchesSingleProgram(r, opt, false)) progCounts[opt] = (progCounts[opt] || 0) + 1;
      }
    }
    for (const r of provNep) {
      const p = normProgram(r.program);
      if (p && !EXCLUDED_PROGRAMS.has(p) && p !== 'NON-LAD' && !progList.includes(p)) {
        extraSet.add(p);
      }
    }
    const allProgOpts = [...progList, ...Array.from(extraSet).sort()];
    state._scopedPrograms = allProgOpts;
    state._scopedProgramCounts = progCounts;
    f.programs = f.programs.filter(p => allProgOpts.includes(p));
    renderNepProgMultiList();

    // 2. Multi-Select Milestones owned by selected Province (+ Selected Programs)
    const isValidMilestone = (m) => {
      const v = String(m || '').trim().toUpperCase();
      return Boolean(v) && !OFFICIAL_PROGRAMS.includes(v) && !EXCLUDED_PROGRAMS.has(v) && !EXCLUDED_MILESTONES.has(v);
    };
    const progConso = provConso.filter(r => matchesProgramFilter(r, f.programs, false));
    const progNep = provNep.filter(r => matchesProgramFilter(r, f.programs, true));
    const mileSet = new Set();
    if (prov === 'ALL' && f.programs.length === 0) OFFICIAL_MILESTONES.forEach(m => mileSet.add(m));
    const mileCounts = {};
    progConso.forEach(r => {
      if (isValidMilestone(r.milestone)) {
        mileSet.add(r.milestone);
        mileCounts[r.milestone] = (mileCounts[r.milestone] || 0) + 1;
      }
    });
    progNep.forEach(r => {
      if (isValidMilestone(r.milestone) && (r.targetArea > 0 || r.targetLHs > 0 || r.targetARBs > 0 || prov === 'ALL')) {
        mileSet.add(r.milestone);
      }
    });
    const miles = Array.from(mileSet).sort((a, b) => {
      const ia = OFFICIAL_MILESTONES.indexOf(a);
      const ib = OFFICIAL_MILESTONES.indexOf(b);
      if (ia >= 0 && ib >= 0) return ia - ib;
      if (ia >= 0) return -1;
      if (ib >= 0) return 1;
      return a.localeCompare(b);
    });
    state._scopedMilestones = miles;
    state._scopedMilestoneCounts = mileCounts;
    f.milestones = f.milestones.filter(m => miles.includes(m));
    renderNepMileMultiList();

    // 3. MARPOs owned by selected Province (+ Programs + Milestones)
    const mileConso = progConso.filter(r => matchesMilestonesFilter(r.milestone, f.milestones));
    const mileNep = progNep.filter(r => matchesMilestonesFilter(r.milestone, f.milestones));
    const namedMarpos = Array.from(new Set([
      ...mileConso.map(r => r.marpo),
      ...mileNep.map(r => r.marpo)
    ].filter(Boolean))).sort();
    const hasBlankMarpo = mileConso.some(r => !r.marpo);
    const marpoOpts = hasBlankMarpo ? ['(UNASSIGNED / BLANK)', ...namedMarpos] : namedMarpos;
    if (f.marpo !== 'ALL' && !marpoOpts.includes(f.marpo)) f.marpo = 'ALL';
    fillSelect('#nepMarpoFilter', marpoOpts, marpoOpts.length ? 'All MARPOs' : 'No MARPOs', f.marpo);

    // 4. Remarks owned by selected Province (+ Program + Milestone + MARPO)
    const marpoConso = f.marpo === 'ALL'
      ? mileConso
      : (f.marpo === '(UNASSIGNED / BLANK)' ? mileConso.filter(r => !r.marpo) : mileConso.filter(r => r.marpo === f.marpo));
    const remCounts = {};
    for (const r of marpoConso) {
      const k = (r.remarks || '').trim() || '(NO REMARKS / BLANK)';
      remCounts[k] = (remCounts[k] || 0) + 1;
    }
    const remOpts = Object.keys(remCounts).sort((a, b) => {
      if (a === '(NO REMARKS / BLANK)') return 1;
      if (b === '(NO REMARKS / BLANK)') return -1;
      return remCounts[b] - remCounts[a] || a.localeCompare(b);
    });
    state._scopedRemarks = remOpts;
    state._scopedRemarkCounts = remCounts;
    f.remarks = f.remarks.filter(x => remOpts.includes(x));
    renderNepRemarksMultiList();
  }

  function toggleNepProgSelection(prog) {
    const idx = state.nepFilters.programs.indexOf(prog);
    if (idx >= 0) state.nepFilters.programs.splice(idx, 1);
    else state.nepFilters.programs.push(prog);
    state.nepFilters.page = 1;
    renderNepTab();
  }

  function renderNepProgMultiList() {
    const listEl = $('#nepProgList');
    const trigEl = $('#nepProgTrigger');
    const trigText = $('#nepProgTriggerText');
    const infoEl = $('#nepProgCountInfo');
    if (!listEl) return;

    const selected = state.nepFilters.programs;
    if (selected.length === 0) {
      trigText.textContent = 'All Programs';
      trigEl.classList.remove('has-selection');
      trigEl.title = 'All Programs';
      infoEl.textContent = 'All programs shown';
    } else if (selected.length === 1) {
      const lbl = PROGRAM_DISPLAY[selected[0]] || selected[0];
      trigText.textContent = lbl;
      trigEl.classList.add('has-selection');
      trigEl.title = 'Selected: ' + lbl;
      infoEl.textContent = '1 program selected';
    } else {
      trigText.textContent = formatProgramScope(selected);
      trigEl.classList.add('has-selection');
      trigEl.title = 'Selected: ' + selected.join(', ');
      infoEl.textContent = `${selected.length} programs selected`;
    }

    const q = ($('#nepProgSearch') ? $('#nepProgSearch').value : '').trim().toLowerCase();
    const allProgs = state._scopedPrograms || [];
    const counts = state._scopedProgramCounts || {};
    const visible = q
      ? allProgs.filter(x => `${x} ${PROGRAM_DISPLAY[x] || ''}`.toLowerCase().includes(q))
      : allProgs;

    listEl.innerHTML = visible.length ? visible.map(p => {
      const checked = selected.includes(p);
      const disp = PROGRAM_DISPLAY[p] || p;
      const groupTag = NON_LAD_SUBPROGRAMS.includes(p)
        ? '<span class="badge badge-amber" style="font-size:9.5px;padding:1px 5px;margin-right:4px;">NON-LAD</span>'
        : '<span class="badge badge-green" style="font-size:9.5px;padding:1px 5px;margin-right:4px;">LAD</span>';
      return `
        <label class="ms-option ${checked ? 'checked' : ''}" data-prog="${esc(p)}">
          <input type="checkbox" value="${esc(p)}" ${checked ? 'checked' : ''} />
          ${groupTag}
          <span class="ms-opt-desc" title="${esc(disp)}">${esc(disp)}</span>
          <span class="ms-opt-count">${fmtInt(counts[p] || 0)}</span>
        </label>
      `;
    }).join('') : '<div class="muted" style="padding:12px;text-align:center;">No matching programs</div>';

    listEl.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener('change', () => toggleNepProgSelection(cb.value));
    });
  }

  function toggleNepMileSelection(mile) {
    const idx = state.nepFilters.milestones.indexOf(mile);
    if (idx >= 0) state.nepFilters.milestones.splice(idx, 1);
    else state.nepFilters.milestones.push(mile);
    state.nepFilters.page = 1;
    renderNepTab();
  }

  function renderNepMileMultiList() {
    const listEl = $('#nepMileList');
    const trigEl = $('#nepMileTrigger');
    const trigText = $('#nepMileTriggerText');
    const infoEl = $('#nepMileCountInfo');
    if (!listEl) return;

    const selected = state.nepFilters.milestones;
    if (selected.length === 0) {
      trigText.textContent = 'All Milestones';
      trigEl.classList.remove('has-selection');
      trigEl.title = 'All Milestones';
      infoEl.textContent = 'All milestones shown';
    } else if (selected.length === 1) {
      const lbl = (MILESTONE_VISUALS[selected[0]] && MILESTONE_VISUALS[selected[0]].label) || selected[0];
      trigText.textContent = lbl;
      trigEl.classList.add('has-selection');
      trigEl.title = 'Selected: ' + lbl;
      infoEl.textContent = '1 milestone selected';
    } else {
      trigText.textContent = `${selected.length} milestones selected`;
      trigEl.classList.add('has-selection');
      trigEl.title = 'Selected: ' + selected.join(', ');
      infoEl.textContent = `${selected.length} milestones selected`;
    }

    const q = ($('#nepMileSearch') ? $('#nepMileSearch').value : '').trim().toLowerCase();
    const allMiles = state._scopedMilestones || [];
    const counts = state._scopedMilestoneCounts || {};
    const visible = q ? allMiles.filter(x => x.toLowerCase().includes(q)) : allMiles;

    listEl.innerHTML = visible.length ? visible.map(m => {
      const checked = selected.includes(m);
      const disp = (MILESTONE_VISUALS[m] && MILESTONE_VISUALS[m].label) || m;
      return `
        <label class="ms-option ${checked ? 'checked' : ''}" data-mile="${esc(m)}">
          <input type="checkbox" value="${esc(m)}" ${checked ? 'checked' : ''} />
          <span class="ms-opt-desc" title="${esc(m)}">${esc(disp)}</span>
          <span class="ms-opt-count">${fmtInt(counts[m] || 0)}</span>
        </label>
      `;
    }).join('') : '<div class="muted" style="padding:12px;text-align:center;">No matching milestones</div>';

    listEl.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener('change', () => toggleNepMileSelection(cb.value));
    });
  }

  function toggleNepRemarkSelection(rem) {
    const idx = state.nepFilters.remarks.indexOf(rem);
    if (idx >= 0) state.nepFilters.remarks.splice(idx, 1);
    else state.nepFilters.remarks.push(rem);
    state.nepFilters.page = 1;
    renderNepTab();
  }

  function renderNepRemarksMultiList() {
    const listEl = $('#nepRemarksList');
    const trigEl = $('#nepRemarksTrigger');
    const trigText = $('#nepRemarksTriggerText');
    const infoEl = $('#nepRemarksCountInfo');
    if (!listEl) return;

    const selected = state.nepFilters.remarks;
    if (selected.length === 0) {
      trigText.textContent = 'All Remarks';
      trigEl.classList.remove('has-selection');
      trigEl.title = 'All Remarks';
      infoEl.textContent = 'All remarks shown';
    } else if (selected.length === 1) {
      trigText.textContent = selected[0];
      trigEl.classList.add('has-selection');
      trigEl.title = 'Selected: ' + selected[0];
      infoEl.textContent = '1 remark selected';
    } else {
      trigText.textContent = `${selected.length} remarks selected`;
      trigEl.classList.add('has-selection');
      trigEl.title = 'Selected: ' + selected.join(', ');
      infoEl.textContent = `${selected.length} remarks selected`;
    }

    const q = ($('#nepRemarksSearch') ? $('#nepRemarksSearch').value : '').trim().toLowerCase();
    const allRems = state._scopedRemarks || [];
    const counts = state._scopedRemarkCounts || {};
    const visible = q ? allRems.filter(x => x.toLowerCase().includes(q)) : allRems;

    listEl.innerHTML = visible.length ? visible.map(rem => {
      const checked = selected.includes(rem);
      return `
        <label class="ms-option ${checked ? 'checked' : ''}" data-rem="${esc(rem)}">
          <input type="checkbox" value="${esc(rem)}" ${checked ? 'checked' : ''} />
          <span class="ms-opt-desc" title="${esc(rem)}">${esc(rem)}</span>
          <span class="ms-opt-count">${fmtInt(counts[rem] || 0)}</span>
        </label>
      `;
    }).join('') : '<div class="muted" style="padding:12px;text-align:center;">No matching remarks</div>';

    listEl.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener('change', () => toggleNepRemarkSelection(cb.value));
    });
  }

  function populateFilterDropdowns() {
    const consoProvs = new Set([...OFFICIAL_PROVINCES, ...state.conso.map(r => r.province), ...state.nep.map(r => r.province)].filter(Boolean));
    fillSelect('#nepProvFilter', Array.from(consoProvs).sort(), 'All Provinces', state.nepFilters.province);
    syncNepCascadingFilters();

    const optProvs = Array.from(new Set(state.optool.map(r => r.province).filter(Boolean))).sort();
    fillSelect('#optProvFilter', optProvs, 'All Provinces', state.optFilters.province);
    populateOptMcd();

    const optCodes = Array.from(new Set(state.optool.map(r => r.hCode))).sort((a, b) => codeRank(a) - codeRank(b));
    state._allOptCodes = optCodes;
    state.optFilters.codes = state.optFilters.codes.filter(c => optCodes.includes(c));
    renderOptCodeMultiList();

    const optYears = Array.from(new Set(state.optool.map(r => (r.hDate || '').slice(0, 4)).filter(Boolean))).sort().reverse();
    fillSelect('#optYearFilter', optYears, 'All Years', state.optFilters.year);

    const optTargetYears = Array.from(new Set(state.optool.map(r => r.targetYear || '(BLANK)'))).sort((a, b) => {
      if (a === '(BLANK)') return 1;
      if (b === '(BLANK)') return -1;
      return b.localeCompare(a, undefined, { numeric: true });
    });
    fillSelect('#optTargetYearFilter', optTargetYears, 'All Target Years', state.optFilters.targetYear);

    $('#pillConsoCount').textContent = fmtInt(state.conso.length);
    $('#pillOptoolCount').textContent = fmtInt(state.optool.length);
    if ($('#pillPincsCount')) $('#pillPincsCount').textContent = fmtInt(state.pincs.length);
    populatePincsDropdowns();
  }

  function populatePincsDropdowns() {
    const f = state.pincsFilters;
    const provs = Array.from(new Set([...OFFICIAL_PROVINCES, ...state.pincs.map(r => r.province)].filter(Boolean))).sort();
    fillSelect('#pincsProvFilter', provs, 'All Provinces', f.province);

    const scoped = f.province === 'ALL' ? state.pincs : state.pincs.filter(r => r.province === f.province);
    const miles = Array.from(new Set([...(f.province === 'ALL' ? OFFICIAL_MILESTONES : []), ...scoped.map(r => r.milestone)].filter(Boolean)));
    if (f.milestone !== 'ALL' && !miles.includes(f.milestone)) f.milestone = 'ALL';
    fillSelect('#pincsMileFilter', miles, 'All Milestones', f.milestone);

    const agencies = Array.from(new Set(scoped.map(r => r.agencies).filter(Boolean))).sort();
    if (f.agency !== 'ALL' && !agencies.includes(f.agency)) f.agency = 'ALL';
    fillSelect('#pincsAgencyFilter', agencies, 'All Agencies', f.agency);
  }

  function populateOptMcd() {
    const prov = state.optFilters.province;
    const mcds = Array.from(new Set(
      state.optool
        .filter(r => prov === 'ALL' || r.province === prov)
        .map(r => r.mcd)
        .filter(Boolean)
    )).sort();
    fillSelect('#optMcdFilter', mcds, 'All Municipalities', state.optFilters.mcd);
    if (state.optFilters.mcd !== 'ALL' && !mcds.includes(state.optFilters.mcd)) {
      state.optFilters.mcd = 'ALL';
    }
  }

  // ==================== TAB 1: NEP vs ACCOMPLISHMENT ====================
  function matchesNepRemarks(r) {
    const rems = state.nepFilters.remarks;
    if (!rems || !rems.length) return true;
    const val = (r.remarks || '').trim() || '(NO REMARKS / BLANK)';
    return rems.includes(val);
  }

  function getFilteredConso() {
    const f = state.nepFilters;
    return state.conso.filter(r => {
      if (f.province !== 'ALL' && r.province !== f.province) return false;
      if (!matchesProgramFilter(r, f.programs, false)) return false;
      if (!matchesMilestonesFilter(r.milestone, f.milestones)) return false;
      if (f.marpo !== 'ALL') {
        if (f.marpo === '(UNASSIGNED / BLANK)') { if (r.marpo) return false; }
        else if (r.marpo !== f.marpo) return false;
      }
      if (!matchesNepRemarks(r)) return false;
      return true;
    });
  }

  function getFilteredNep() {
    const f = state.nepFilters;
    return state.nep.filter(r => {
      if (f.province !== 'ALL' && r.province !== f.province) return false;
      if (!matchesProgramFilter(r, f.programs, true)) return false;
      if (!matchesMilestonesFilter(r.milestone, f.milestones)) return false;
      if (f.marpo !== 'ALL') {
        if (f.marpo === '(UNASSIGNED / BLANK)') { if (r.marpo) return false; }
        else if (r.marpo !== f.marpo) return false;
      }
      return true;
    });
  }

  function getMetricValConso(r, metric) {
    if (metric === 'area') return r.area;
    if (metric === 'lhs') return 1;
    return r.arbs;
  }

  function getMetricValNep(r, metric) {
    if (metric === 'area') return r.targetArea;
    if (metric === 'lhs') return r.targetLHs;
    return r.targetARBs;
  }

  function statusBadgeHtml(pct, target, accomp) {
    if (!target || target <= 0) {
      return accomp > 0
        ? '<span class="badge badge-blue">Accomplished (No Target)</span>'
        : '<span class="badge badge-slate">No Target Set</span>';
    }
    if (pct >= 100) return '<span class="badge badge-green">Target Met</span>';
    if (pct >= 75) return '<span class="badge badge-green">On Track</span>';
    if (pct >= 40) return '<span class="badge badge-amber">In Progress</span>';
    return '<span class="badge badge-red">Needs Action</span>';
  }

  function fmtUnitVal(val, metric) {
    if (metric === 'area') return fmtAreaShort(val) + ' Has';
    if (metric === 'lhs') return fmtInt(val) + ' LHs';
    return fmtInt(val) + ' ARBs';
  }

  function fmtUnitCompact(val, metric) {
    if (metric === 'area') return Math.round(val || 0).toLocaleString('en-US');
    return fmtInt(val);
  }

  function isAccomplished(r) {
    const d = String((r && r.date) || '').trim();
    if (!d) return false;
    // Any real entry in Column S (date, month name e.g. "MARCH", etc.) counts as accomplished
    return !/^(-|—|n\/?a|none)$/i.test(d);
  }

  function renderNepTab() {
    syncNepCascadingFilters();
    const f = state.nepFilters;
    const metric = f.metric;
    const conso = getFilteredConso();
    const consoAccomp = conso.filter(isAccomplished);
    const nep = getFilteredNep();
    const isMarpoScoped = f.marpo !== 'ALL';

    const totalTargetAll = state.nep.reduce((s, r) => s + r.targetArea + r.targetLHs + r.targetARBs, 0);
    const nepBanner = $('#nepZeroBanner');
    if (nepBanner) nepBanner.style.display = totalTargetAll === 0 ? 'block' : 'none';

    // Regional / Provincial / Milestone Target comes from NEP(CY2026 Target);
    // When filtered to a specific MARPO, Target comes from all Conso rows assigned to that MARPO (Col O & R),
    // and Accomplishment = rows where Col S (Date Accomplished) has a date.
    const targetVal = isMarpoScoped
      ? conso.reduce((s, r) => s + getMetricValConso(r, metric), 0)
      : nep.reduce((s, r) => s + getMetricValNep(r, metric), 0);
    const accompVal = consoAccomp.reduce((s, r) => s + getMetricValConso(r, metric), 0);
    const pct = targetVal > 0 ? (accompVal / targetVal) * 100 : 0;
    const balance = Math.max(0, targetVal - accompVal);

    const untaggedMarpoRows = consoAccomp.filter(r => !r.marpo).length;
    const untaggedMilestoneRows = conso.filter(r => !r.milestone).length;
    const mileScopeLabel = f.milestones.length === 0
      ? 'All Milestones'
      : f.milestones.length === 1
        ? ((MILESTONE_VISUALS[f.milestones[0]] && MILESTONE_VISUALS[f.milestones[0]].label) || f.milestones[0])
        : `${f.milestones.length} Milestones`;
    const scopeParts = [];
    if (f.programs.length > 0) scopeParts.push(formatProgramScope(f.programs));
    if (isMarpoScoped) scopeParts.push(f.marpo);
    else scopeParts.push(mileScopeLabel);
    const scopeLabel = `(${scopeParts.join(' • ')})`;

    // 4 Vibrant Gradient KPI Cards matching reference design
    const ringR = 20;
    const ringC = 2 * Math.PI * ringR;
    const ringOff = ringC * (1 - Math.min(100, pct) / 100);

    $('#nepKpiGrid').innerHTML = `
      <div class="kpi-hero kpi-hero-red">
        <div class="kpi-hero-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        </div>
        <div class="kpi-hero-meta">
          <div class="kpi-hero-label">${isMarpoScoped ? 'MARPO Downloaded Target' : 'Regional Target'}</div>
          <div class="kpi-hero-sub">${esc(scopeLabel)}</div>
          <div class="kpi-hero-val">${fmtUnitVal(targetVal, metric)}</div>
        </div>
      </div>

      <div class="kpi-hero kpi-hero-green">
        <div class="kpi-hero-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        </div>
        <div class="kpi-hero-meta">
          <div class="kpi-hero-label">${isMarpoScoped ? 'MARPO Accomplishment' : 'Regional Accomplishment'}</div>
          <div class="kpi-hero-sub">${esc(scopeLabel)} • Entry in Col S</div>
          <div class="kpi-hero-val">${fmtUnitVal(accompVal, metric)}</div>
        </div>
      </div>

      <div class="kpi-hero kpi-hero-teal">
        <svg class="kpi-hero-ring" viewBox="0 0 54 54">
          <circle cx="27" cy="27" r="${ringR}" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="5"/>
          <circle cx="27" cy="27" r="${ringR}" fill="none" stroke="#4ade80" stroke-width="5" stroke-linecap="round"
            stroke-dasharray="${ringC.toFixed(1)}" stroke-dashoffset="${ringOff.toFixed(1)}" transform="rotate(-90 27 27)"/>
          <text x="27" y="30" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="800">${pct.toFixed(1)}%</text>
        </svg>
        <div class="kpi-hero-meta">
          <div class="kpi-hero-label">Overall Accomplishment</div>
          <div class="kpi-hero-sub">${esc(scopeLabel)}</div>
          <div class="kpi-hero-val">${pct.toFixed(2)}%</div>
        </div>
      </div>

      <div class="kpi-hero kpi-hero-orange">
        <div class="kpi-hero-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3v18"/><path d="M5 10l7-7 7 7" transform="rotate(180 12 12)"/><line x1="4" y1="20" x2="20" y2="20"/></svg>
        </div>
        <div class="kpi-hero-meta">
          <div class="kpi-hero-label">Remaining Balance</div>
          <div class="kpi-hero-sub">${esc(scopeLabel)}</div>
          <div class="kpi-hero-val">${fmtUnitVal(balance, metric)}</div>
        </div>
      </div>
    `;

    // Data quality badges in header
    const qBadges = [];
    if (untaggedMilestoneRows > 0) {
      qBadges.push(`<span class="badge badge-amber" title="Conso target rows without Milestone">${fmtInt(untaggedMilestoneRows)} missing Milestone</span>`);
    }
    if (untaggedMarpoRows > 0) {
      qBadges.push(`<span class="badge badge-red" title="Accomplished Conso rows without MARPO">${fmtInt(untaggedMarpoRows)} accomplished missing MARPO</span>`);
    }
    $('#nepDataQualityBadge').innerHTML = qBadges.join('');

    // Provincial Performance data (respects Program / Milestone / MARPO filters, shows all 6 provinces for comparison)
    const provPerf = OFFICIAL_PROVINCES.map(p => {
      const pConso = state.conso.filter(r => {
        if (r.province !== p) return false;
        if (!matchesProgramFilter(r, f.programs, false)) return false;
        if (!matchesMilestonesFilter(r.milestone, f.milestones)) return false;
        if (f.marpo !== 'ALL') {
          if (f.marpo === '(UNASSIGNED / BLANK)') { if (r.marpo) return false; }
          else if (r.marpo !== f.marpo) return false;
        }
        if (!matchesNepRemarks(r)) return false;
        return true;
      });
      const pConsoAccomp = pConso.filter(isAccomplished);
      const pNep = state.nep.filter(r => {
        if (r.province !== p) return false;
        if (!matchesProgramFilter(r, f.programs, true)) return false;
        if (!matchesMilestonesFilter(r.milestone, f.milestones)) return false;
        return true;
      });
      const t = isMarpoScoped
        ? pConso.reduce((s, r) => s + getMetricValConso(r, metric), 0)
        : pNep.reduce((s, r) => s + getMetricValNep(r, metric), 0);
      const a = pConsoAccomp.reduce((s, r) => s + getMetricValConso(r, metric), 0);
      return {
        province: p,
        label: PROVINCE_DISPLAY[p] || p,
        target: t,
        accomp: a,
        lhs: pConsoAccomp.length,
        pct: t > 0 ? (a / t) * 100 : 0
      };
    }).sort((a, b) => {
      if (Math.abs(b.pct - a.pct) > 1e-9) return b.pct - a.pct;
      if (Math.abs(b.accomp - a.accomp) > 1e-9) return b.accomp - a.accomp;
      if (Math.abs(b.target - a.target) > 1e-9) return b.target - a.target;
      return a.label.localeCompare(b.label);
    });

    renderProvincialColumnChart(provPerf, metric);
    renderProvincialDonuts(provPerf, metric);

    // Aggregate per Milestone (official order, scoped to multi-selected Programs & Milestones)
    const LAD_CORE_MILESTONES = [
      'CF DOCUMENTATION',
      'LAND SURVEY',
      'LAND VALUATION',
      'EP/CLOA REGISTRATION',
      'EP/CLOA DISTRIBUTED'
    ];
    const progs = f.programs || [];
    const hasSingleDny = progs.length === 1 && (progs[0] === 'DOCUMENTATION OF DNYD' || progs[0] === 'DOCUMENTATION OF DNYP');
    const splitNonLadProgRows = !hasSingleDny && f.milestones.length === 0;

    let DISPLAY_MILESTONE_ORDER;
    if (progs.length === 0) {
      DISPLAY_MILESTONE_ORDER = splitNonLadProgRows
        ? [...LAD_CORE_MILESTONES, 'LEASEHOLD', 'DOCUMENTATION OF DNYD', 'DOCUMENTATION OF DNYP']
        : [...LAD_CORE_MILESTONES, 'LEASEHOLD'];
    } else if (hasSingleDny) {
      DISPLAY_MILESTONE_ORDER = ['CF DOCUMENTATION', 'LAND SURVEY'];
    } else {
      const ordSet = new Set();
      if (progs.some(p => !NON_LAD_SUBPROGRAMS.includes(p) && p !== 'NON-LAD')) {
        LAD_CORE_MILESTONES.forEach(m => ordSet.add(m));
      }
      if (progs.includes('LEASEHOLD') || progs.includes('NON-LAD')) ordSet.add('LEASEHOLD');
      if (progs.includes('DOCUMENTATION OF DNYD') || progs.includes('NON-LAD')) {
        if (splitNonLadProgRows) ordSet.add('DOCUMENTATION OF DNYD');
        else { ordSet.add('CF DOCUMENTATION'); ordSet.add('LAND SURVEY'); }
      }
      if (progs.includes('DOCUMENTATION OF DNYP') || progs.includes('NON-LAD')) {
        if (splitNonLadProgRows) ordSet.add('DOCUMENTATION OF DNYP');
        else { ordSet.add('CF DOCUMENTATION'); ordSet.add('LAND SURVEY'); }
      }
      DISPLAY_MILESTONE_ORDER = Array.from(ordSet);
    }
    if (f.milestones.length > 0) {
      DISPLAY_MILESTONE_ORDER = DISPLAY_MILESTONE_ORDER.filter(m => f.milestones.includes(m));
    }

    const resolveSummaryKey = (r) => {
      if (splitNonLadProgRows) {
        const p = normProgram(r.program);
        if (p === 'DOCUMENTATION OF DNYD' || p === 'DOCUMENTATION OF DNYP') return p;
      }
      return r.milestone || '(UNSPECIFIED)';
    };

    const mileMap = new Map();
    DISPLAY_MILESTONE_ORDER.forEach(m => mileMap.set(m, {
      milestone: m, target: 0, accomp: 0,
      targetArea: 0, accompArea: 0, targetLHs: 0, accompLHs: 0, targetARBs: 0, accompARBs: 0
    }));
    if (isMarpoScoped) {
      for (const r of conso) {
        const k = resolveSummaryKey(r);
        if (!mileMap.has(k)) mileMap.set(k, { milestone: k, target: 0, accomp: 0, targetArea: 0, accompArea: 0, targetLHs: 0, accompLHs: 0, targetARBs: 0, accompARBs: 0 });
        const it = mileMap.get(k);
        it.target += getMetricValConso(r, metric);
        it.targetArea += r.area;
        it.targetLHs += 1;
        it.targetARBs += r.arbs;
      }
    } else {
      for (const r of nep) {
        const k = resolveSummaryKey(r);
        if (!mileMap.has(k)) mileMap.set(k, { milestone: k, target: 0, accomp: 0, targetArea: 0, accompArea: 0, targetLHs: 0, accompLHs: 0, targetARBs: 0, accompARBs: 0 });
        const it = mileMap.get(k);
        it.target += getMetricValNep(r, metric);
        it.targetArea += r.targetArea;
        it.targetLHs += r.targetLHs;
        it.targetARBs += r.targetARBs;
      }
    }
    for (const r of consoAccomp) {
      const k = resolveSummaryKey(r);
      if (!mileMap.has(k)) mileMap.set(k, { milestone: k, target: 0, accomp: 0, targetArea: 0, accompArea: 0, targetLHs: 0, accompLHs: 0, targetARBs: 0, accompARBs: 0 });
      const it = mileMap.get(k);
      it.accomp += getMetricValConso(r, metric);
      it.accompArea += r.area;
      it.accompLHs += 1;
      it.accompARBs += r.arbs;
    }
    const mileRows = Array.from(mileMap.values());
    renderMilestoneTable(mileRows, metric);
    renderQuickInsights(provPerf, mileRows, targetVal, accompVal, balance, pct, metric);

    // Aggregate per MARPO from Conso:
    // Col O = MARPO, Col R = Milestone -> All assigned rows = MARPO NEP Target;
    // Rows with a Date in Col S (Date Accomplished) = MARPO Accomplishment!
    const marpoMap = new Map();
    const ensureMarpo = (name, prov, mcd) => {
      const key = name || '(UNASSIGNED / BLANK)';
      if (!marpoMap.has(key)) {
        marpoMap.set(key, {
          marpo: key,
          provinces: new Set(),
          mcds: new Set(),
          milestones: new Map(),
          target: 0, accomp: 0,
          targetArea: 0, accompArea: 0,
          targetLHs: 0, accompLHs: 0,
          targetARBs: 0, accompARBs: 0
        });
      }
      const m = marpoMap.get(key);
      if (prov) m.provinces.add(prov);
      if (mcd) m.mcds.add(mcd);
      return m;
    };

    for (const r of conso) {
      if (!f.includeBlankMarpo && !r.marpo) continue;
      const m = ensureMarpo(r.marpo, r.province, r.mcd);
      // Every assigned row in Conso counts toward that MARPO's NEP Target
      m.target += getMetricValConso(r, metric);
      m.targetArea += r.area;
      m.targetLHs += 1;
      m.targetARBs += r.arbs;
      // Only rows with a Date in Column S count as Accomplishment
      if (isAccomplished(r)) {
        m.accomp += getMetricValConso(r, metric);
        m.accompArea += r.area;
        m.accompLHs += 1;
        m.accompARBs += r.arbs;
        const mk = r.milestone || '(UNSPECIFIED)';
        m.milestones.set(mk, (m.milestones.get(mk) || 0) + getMetricValConso(r, metric));
      }
    }

    const rawMarpoRows = Array.from(marpoMap.values())
      .filter(m => m.accomp > 0 || m.target > 0 || m.targetLHs > 0);
    const namedMarposForScale = rawMarpoRows.filter(m => m.marpo !== '(UNASSIGNED / BLANK)');
    const maxNamedAccomp = Math.max(1, ...namedMarposForScale.map(m => m.accomp));
    rawMarpoRows.forEach(m => {
      const rate = m.target > 0 ? Math.min(100, (m.accomp / m.target) * 100) : 0;
      const vol = m.marpo === '(UNASSIGNED / BLANK)' ? 0 : Math.min(100, (m.accomp / maxNamedAccomp) * 100);
      m.rateScore = rate;
      m.volScore = vol;
      m.weightedScore = m.accomp > 0 ? (0.5 * rate + 0.5 * vol) : 0;
    });

    const rankBy = f.marpoRankBy || 'weighted';
    const marpoRows = rawMarpoRows.sort((a, b) => {
      if (a.marpo === '(UNASSIGNED / BLANK)') return 1;
      if (b.marpo === '(UNASSIGNED / BLANK)') return -1;
      const pctA = a.target > 0 ? (a.accomp / a.target) * 100 : -1;
      const pctB = b.target > 0 ? (b.accomp / b.target) * 100 : -1;
      if (rankBy === 'weighted') {
        if (Math.abs(b.weightedScore - a.weightedScore) > 1e-9) return b.weightedScore - a.weightedScore;
        if (Math.abs(b.accomp - a.accomp) > 1e-9) return b.accomp - a.accomp;
        if (Math.abs(b.accompArea - a.accompArea) > 1e-9) return b.accompArea - a.accompArea;
      } else if (rankBy === 'volume') {
        if (Math.abs(b.accomp - a.accomp) > 1e-9) return b.accomp - a.accomp;
        if (Math.abs(pctB - pctA) > 1e-9) return pctB - pctA;
        if (Math.abs(b.accompArea - a.accompArea) > 1e-9) return b.accompArea - a.accompArea;
      } else {
        if (Math.abs(pctB - pctA) > 1e-9) return pctB - pctA;
        if (Math.abs(b.accomp - a.accomp) > 1e-9) return b.accomp - a.accomp;
        if (Math.abs(b.accompArea - a.accompArea) > 1e-9) return b.accompArea - a.accompArea;
      }
      if (Math.abs(b.target - a.target) > 1e-9) return b.target - a.target;
      return a.marpo.localeCompare(b.marpo);
    });

    renderMarpoChart(marpoRows, metric);
    renderMarpoTable(marpoRows, metric);

    // Aggregate per Municipality (from Conso: all assigned = Target, dated in Col S = Accomplishment)
    const mcdMap = new Map();
    for (const r of conso) {
      const mcdName = r.mcd || '(UNSPECIFIED MUNICIPALITY)';
      const provName = r.province || 'UNSPECIFIED';
      const key = `${provName}||${mcdName}`;
      if (!mcdMap.has(key)) {
        mcdMap.set(key, {
          key,
          mcd: mcdName,
          province: provName,
          marpos: new Set(),
          milestones: new Map(),
          target: 0, accomp: 0,
          targetArea: 0, accompArea: 0,
          targetLHs: 0, accompLHs: 0,
          targetARBs: 0, accompARBs: 0
        });
      }
      const it = mcdMap.get(key);
      if (r.marpo) it.marpos.add(r.marpo);
      it.target += getMetricValConso(r, metric);
      it.targetArea += r.area;
      it.targetLHs += 1;
      it.targetARBs += r.arbs;
      if (isAccomplished(r)) {
        it.accomp += getMetricValConso(r, metric);
        it.accompArea += r.area;
        it.accompLHs += 1;
        it.accompARBs += r.arbs;
        const mk = r.milestone || '(UNSPECIFIED)';
        it.milestones.set(mk, (it.milestones.get(mk) || 0) + getMetricValConso(r, metric));
      }
    }
    const mcdRows = Array.from(mcdMap.values()).sort((a, b) => b.accomp - a.accomp || b.target - a.target || a.mcd.localeCompare(b.mcd));
    state._lastMcdRows = mcdRows;
    renderMunicipalityChart(mcdRows, metric);
    renderMunicipalityTable(mcdRows, metric);

    renderConsoLedger(conso);
  }

  function renderProvincialColumnChart(provPerf, metric) {
    const wrap = $('#chartProvincialPerf');
    const f = state.nepFilters;
    const W = 580, H = 330;
    const padL = 56, padR = 16, padT = 26, padB = 68;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    // Upper Milestone Display Banner
    const selMiles = f.milestones || [];
    const mileKey = selMiles.length === 1 ? selMiles[0] : 'ALL';
    const mileVis = mileKey !== 'ALL' ? MILESTONE_VISUALS[mileKey] : null;
    const mileAccent = mileVis ? mileVis.color : '#092c4c';
    const mileTitle = selMiles.length === 0
      ? 'All Milestones'
      : selMiles.length === 1
        ? (mileVis ? mileVis.label : mileKey)
        : selMiles.map(m => (MILESTONE_VISUALS[m] && MILESTONE_VISUALS[m].label) || m).join(', ');
    const mileIcon = mileVis
      ? mileVis.icon
      : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>';
    const extraScope = [];
    if (f.province !== 'ALL') extraScope.push(PROVINCE_DISPLAY[f.province] || f.province);
    if (f.programs && f.programs.length > 0) extraScope.push(formatProgramScope(f.programs));
    if (f.marpo !== 'ALL') extraScope.push('MARPO: ' + f.marpo);
    const scopedProvs = f.province !== 'ALL'
      ? provPerf.filter(p => p.province === f.province)
      : provPerf;
    const sumTarget = scopedProvs.reduce((s, p) => s + p.target, 0);
    const sumAccomp = scopedProvs.reduce((s, p) => s + p.accomp, 0);
    const overallPct = sumTarget > 0 ? (sumAccomp / sumTarget) * 100 : 0;
    const overallPctCls = overallPct >= 70 ? 'pct-high' : overallPct > 0 ? 'pct-mid' : 'pct-zero';
    const fmtPctShort = (v) => (v > 0 && v < 0.1 ? v.toFixed(2) : v.toFixed(1)) + '%';

    const topBannerHtml = `
      <div class="vbar-top-banner" style="--mile-accent:${mileAccent};">
        <div class="vbar-mile-group">
          <span class="vbar-mile-icon">${mileIcon}</span>
          <div class="vbar-mile-meta">
            <span class="vbar-mile-kicker">Displayed Milestone</span>
            <span class="vbar-mile-name">${esc(mileTitle)}${extraScope.length ? `<span class="vbar-mile-scope">• ${esc(extraScope.join(' • '))}</span>` : ''}</span>
          </div>
        </div>
        <div class="vbar-overall-pill">
          <span>${f.province !== 'ALL' ? esc(PROVINCE_DISPLAY[f.province] || f.province) : 'Region VIII'}: <strong>${fmtUnitVal(sumAccomp, metric)}</strong> / ${fmtUnitVal(sumTarget, metric)}</span>
          <span class="vbar-overall-pct ${overallPctCls}">${fmtPctShort(overallPct)}</span>
        </div>
      </div>
    `;

    const rawMax = Math.max(10, ...provPerf.map(p => Math.max(p.target, p.accomp)));
    const niceStep = (() => {
      const rough = rawMax / 6;
      const pow = Math.pow(10, Math.floor(Math.log10(rough)));
      const norm = rough / pow;
      const step = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
      return step * pow;
    })();
    const maxY = Math.ceil(rawMax / niceStep) * niceStep;
    const ticks = 6;
    const yAxisTitle = metric === 'area' ? 'Area (Has)' : metric === 'lhs' ? 'No. of LHs' : 'No. of ARBs';

    let gridSvg = '';
    for (let i = 0; i <= ticks; i++) {
      const val = (maxY / ticks) * i;
      const y = padT + plotH - (val / maxY) * plotH;
      gridSvg += `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="${i === 0 ? '#cbd5e1' : '#e2e8f0'}" stroke-dasharray="${i === 0 ? '' : '3,3'}" stroke-width="1"/>
        <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#64748b" font-size="10.5">${Math.round(val).toLocaleString('en-US')}</text>
      `;
    }

    const groupW = plotW / provPerf.length;
    const barW = Math.min(20, groupW * 0.25);
    const barGap = 6;

    const barsSvg = provPerf.map((p, idx) => {
      const cx = padL + groupW * idx + groupW / 2;
      const tH = Math.max(p.target > 0 ? 3 : 2, (p.target / maxY) * plotH);
      const aH = Math.max(p.accomp > 0 ? 3 : 2, (p.accomp / maxY) * plotH);
      const tX = cx - barW - barGap / 2;
      const aX = cx + barGap / 2;
      const tY = padT + plotH - tH;
      const aY = padT + plotH - aH;
      const isSelected = state.nepFilters.province === p.province;
      const isDimmed = state.nepFilters.province !== 'ALL' && !isSelected;
      const cls = isSelected ? 'selected' : isDimmed ? 'dimmed' : '';
      const pctLabel = fmtPctShort(p.pct);
      const pillW = Math.max(46, pctLabel.length * 6.4 + 12);
      const pillFill = p.pct >= 70 ? '#dcfce7' : p.pct > 0 ? '#e0f2fe' : '#f1f5f9';
      const pillStroke = p.pct >= 70 ? '#86efac' : p.pct > 0 ? '#7dd3fc' : '#cbd5e1';
      const pillText = p.pct >= 70 ? '#15803d' : p.pct > 0 ? '#0369a1' : '#64748b';
      const labelWords = String(p.label || '').split(' ');
      const labelSvg = labelWords.length > 1
        ? `<text x="${cx.toFixed(1)}" y="${H - 47}" text-anchor="middle" fill="#1e293b" font-size="11" font-weight="700"><tspan x="${cx.toFixed(1)}" dy="0">${esc(labelWords[0])}</tspan><tspan x="${cx.toFixed(1)}" dy="12.5">${esc(labelWords.slice(1).join(' '))}</tspan></text>`
        : `<text x="${cx.toFixed(1)}" y="${H - 40}" text-anchor="middle" fill="#1e293b" font-size="11.5" font-weight="700">${esc(p.label)}</text>`;
      return `
        <g class="vbar-group ${cls}" data-prov="${esc(p.province)}">
          <rect class="vbar-hit" x="${(padL + groupW * idx + 3).toFixed(1)}" y="${padT - 8}" width="${(groupW - 6).toFixed(1)}" height="${plotH + 68}" rx="6" fill="transparent"/>
          <rect x="${tX.toFixed(1)}" y="${tY.toFixed(1)}" width="${barW}" height="${tH.toFixed(1)}" rx="4" fill="#dc2626"/>
          <text x="${(tX + barW / 2).toFixed(1)}" y="${(tY - 5).toFixed(1)}" text-anchor="middle" fill="#b91c1c" font-size="10.5" font-weight="700">${fmtUnitCompact(p.target, metric)}</text>
          <rect x="${aX.toFixed(1)}" y="${aY.toFixed(1)}" width="${barW}" height="${aH.toFixed(1)}" rx="4" fill="#16a34a"/>
          <text x="${(aX + barW / 2).toFixed(1)}" y="${(aY - 5).toFixed(1)}" text-anchor="middle" fill="#15803d" font-size="10.5" font-weight="700">${fmtUnitCompact(p.accomp, metric)}</text>
          ${labelSvg}
          <rect x="${(cx - pillW / 2).toFixed(1)}" y="${H - 24}" width="${pillW.toFixed(1)}" height="17" rx="8.5" fill="${pillFill}" stroke="${pillStroke}" stroke-width="0.9"/>
          <text x="${cx.toFixed(1)}" y="${H - 12.5}" text-anchor="middle" fill="${pillText}" font-size="9.8" font-weight="800">${pctLabel}</text>
        </g>
      `;
    }).join('');

    wrap.innerHTML = `
      ${topBannerHtml}
      <svg class="vbar-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Provincial Performance Chart">
        <text x="15" y="${(padT + plotH / 2).toFixed(1)}" text-anchor="middle" fill="#475569" font-size="11.5" font-weight="700" transform="rotate(-90 15 ${(padT + plotH / 2).toFixed(1)})">${esc(yAxisTitle)}</text>
        ${gridSvg}
        ${barsSvg}
      </svg>
    `;

    $$('#chartProvincialPerf .vbar-group').forEach((g, idx) => {
      const p = provPerf[idx];
      bindTooltip(g, `<strong>#${idx + 1} ${esc(p.label)}</strong><br>Target: ${fmtUnitVal(p.target, metric)}<br>Accomplishment: ${fmtUnitVal(p.accomp, metric)} (${fmtInt(p.lhs)} LHs)<br>Rate: <strong>${p.pct.toFixed(2)}%</strong>`);
      g.addEventListener('click', () => {
        state.nepFilters.province = state.nepFilters.province === p.province ? 'ALL' : p.province;
        $('#nepProvFilter').value = state.nepFilters.province;
        state.nepFilters.page = 1;
        renderNepTab();
      });
    });
  }

  function renderProvincialDonuts(provPerf, metric) {
    const grid = $('#provDonutGrid');
    const r = 27;
    const circ = 2 * Math.PI * r;
    const unitSuffix = metric === 'area' ? 'Has' : metric === 'lhs' ? 'LHs' : 'ARBs';

    grid.innerHTML = provPerf.map(p => {
      const clamped = Math.min(100, p.pct);
      const off = circ * (1 - clamped / 100);
      const strokeColor = clamped >= 70 ? '#16a34a' : clamped > 0 ? '#0284c7' : '#e2e8f0';
      const isSelected = state.nepFilters.province === p.province;
      const isDimmed = state.nepFilters.province !== 'ALL' && !isSelected;
      const cls = isSelected ? 'active' : isDimmed ? 'dimmed' : '';
      return `
        <div class="donut-item ${cls}" data-prov="${esc(p.province)}" title="Click to filter ${esc(p.label)}">
          <div class="donut-prov">${esc(p.label)}</div>
          <svg width="68" height="68" viewBox="0 0 68 68">
            <circle cx="34" cy="34" r="${r}" fill="none" stroke="#e5e7eb" stroke-width="6.5"/>
            <circle cx="34" cy="34" r="${r}" fill="none" stroke="${strokeColor}" stroke-width="6.5" stroke-linecap="round"
              stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 34 34)"/>
            <text x="34" y="38" text-anchor="middle" fill="#0f172a" font-size="11.5" font-weight="800">${p.pct.toFixed(2)}%</text>
          </svg>
          <div class="donut-sub">${fmtUnitCompact(p.accomp, metric)} / ${fmtUnitCompact(p.target, metric)} ${unitSuffix}</div>
        </div>
      `;
    }).join('');

    $$('#provDonutGrid .donut-item').forEach(el => {
      el.addEventListener('click', () => {
        const prov = el.dataset.prov;
        state.nepFilters.province = state.nepFilters.province === prov ? 'ALL' : prov;
        $('#nepProvFilter').value = state.nepFilters.province;
        state.nepFilters.page = 1;
        renderNepTab();
      });
    });
  }

  function renderQuickInsights(provPerf, mileRows, targetVal, accompVal, balance, pct, metric) {
    const selectedProv = state.nepFilters.province;
    const provMap = new Map(provPerf.map(p => [p.province, p]));
    const selData = selectedProv !== 'ALL' ? provMap.get(selectedProv) : null;

    const topProv = provPerf.slice().sort((a, b) => b.target - a.target || b.accomp - a.accomp)[0];
    const trackedMiles = mileRows.filter(m => {
      const k = String(m.milestone || '').trim().toUpperCase();
      return k && k !== '(UNSPECIFIED)' && k !== 'REGULAR LAD' && !EXCLUDED_PROGRAMS.has(k) && !EXCLUDED_MILESTONES.has(k);
    });
    const onTrackCount = trackedMiles.filter(m => m.target > 0 && (m.accomp / m.target) * 100 >= 70).length;
    const checkSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>';

    const scopePrefix = selData ? `${esc(selData.label)} LAD` : 'Overall LAD';
    const thirdLine = selData
      ? `<strong>${esc(selData.label)}</strong> has <strong>${fmtInt(selData.lhs)} LHs</strong> recorded (${fmtUnitVal(selData.accomp, metric)} accomplished)`
      : (topProv && topProv.target > 0
        ? `<strong>${esc(topProv.label)}</strong> has the largest target at <strong>${fmtUnitVal(topProv.target, metric)}</strong>`
        : (topProv && topProv.accomp > 0
          ? `<strong>${esc(topProv.label)}</strong> leads current accomplishment with <strong>${fmtUnitVal(topProv.accomp, metric)}</strong>`
          : `Click any province on the map to inspect its data`));

    // Geographic SVG shapes for the 6 Provinces of Region VIII (Eastern Visayas)
    const MAP_PROVS = [
      {
        key: 'NORTHERN SAMAR',
        short: 'N. Samar',
        lx: 83, ly: 22,
        d: 'M55 24 L60 13 L73 10 L92 10 L108 14 L117 21 L113 30 L96 31 L77 32 L63 32 Z'
      },
      {
        key: 'WESTERN SAMAR',
        short: 'Samar',
        lx: 77, ly: 56,
        d: 'M63 32 L77 32 L92 31 L90 48 L95 62 L92 78 L80 86 L68 79 L62 67 L64 52 L57 42 Z'
      },
      {
        key: 'EASTERN SAMAR',
        short: 'E. Samar',
        lx: 106, ly: 63,
        d: 'M92 31 L113 30 L119 42 L117 59 L121 76 L128 91 L122 97 L111 88 L104 82 L92 78 L95 62 L90 48 Z'
      },
      {
        key: 'BILIRAN',
        short: 'Biliran',
        lx: 43, ly: 65,
        d: 'M36 59 L47 57 L52 65 L47 73 L37 72 L33 65 Z'
      },
      {
        key: 'LEYTE',
        short: 'Leyte',
        lx: 49, ly: 103,
        d: 'M24 73 L34 75 L46 78 L58 80 L66 86 L68 103 L64 123 L57 129 L46 124 L37 120 L29 107 L27 91 Z'
      },
      {
        key: 'SOUTHERN LEYTE',
        short: 'So. Leyte',
        lx: 59, ly: 141,
        d: 'M37 120 L46 124 L57 129 L64 123 L73 130 L77 146 L72 158 L66 154 L63 141 L55 138 L52 150 L44 152 L39 140 Z'
      }
    ];

    const shapesSvg = MAP_PROVS.map(mp => {
      const p = provMap.get(mp.key);
      const isSelected = selectedProv === mp.key;
      const isDimmed = selectedProv !== 'ALL' && !isSelected;
      const hasData = p && (p.accomp > 0 || p.target > 0);
      const cls = isSelected ? 'active' : isDimmed ? 'dimmed' : (hasData ? 'has-data' : '');
      return `
        <path class="r8-prov-shape ${cls}" data-prov="${esc(mp.key)}" d="${mp.d}" tabindex="0" role="button" aria-label="${esc(PROVINCE_DISPLAY[mp.key] || mp.key)}"/>
        <text class="r8-prov-lbl ${cls}" x="${mp.lx}" y="${mp.ly}">${esc(mp.short)}</text>
      `;
    }).join('');

    const rightCaption = selData ? `
      <div class="map-selected-pill">
        <strong>${esc(selData.label)}</strong>
        <div>Accomp: ${fmtUnitVal(selData.accomp, metric)}</div>
        <div>Target: ${fmtUnitVal(selData.target, metric)}</div>
        <button type="button" class="map-clear-btn" id="btnClearMapProv">All Region VIII</button>
      </div>
    ` : `<div class="map-hint">Click a province on the map to highlight &amp; filter data</div>`;

    $('#quickInsightsBody').innerHTML = `
      <ul class="insights-list">
        <li><span class="insight-check">${checkSvg}</span><span>${scopePrefix} accomplishment is at <strong>${pct.toFixed(2)}%</strong></span></li>
        <li><span class="insight-check">${checkSvg}</span><span><strong>${fmtUnitVal(balance, metric)}</strong> remaining to meet the target</span></li>
        <li><span class="insight-check">${checkSvg}</span><span>${thirdLine}</span></li>
        <li><span class="insight-check">${checkSvg}</span><span><strong>${onTrackCount} of ${trackedMiles.length}</strong> milestones on track (&ge;70%)</span></li>
      </ul>
      <div class="insights-brand">
        <div class="dar-r8-wordmark">
          <div class="dar-r8-big">DAR</div>
          <div class="dar-r8-sub">Region VIII</div>
          <div class="dar-r8-bar"></div>
          ${rightCaption}
        </div>
        <svg class="r8-map-svg" viewBox="18 4 118 160" role="img" aria-label="Interactive Region VIII Map">
          ${shapesSvg}
        </svg>
      </div>
    `;

    $$('#quickInsightsBody .r8-prov-shape').forEach(shape => {
      const provKey = shape.dataset.prov;
      const p = provMap.get(provKey);
      const label = PROVINCE_DISPLAY[provKey] || provKey;
      if (p) {
        bindTooltip(shape, `<strong>${esc(label)}</strong> (Click to ${selectedProv === provKey ? 'show all' : 'highlight & filter'})<br>Target: ${fmtUnitVal(p.target, metric)}<br>Accomplishment: ${fmtUnitVal(p.accomp, metric)} (${fmtInt(p.lhs)} LHs)<br>Rate: ${p.pct.toFixed(2)}%`);
      }
      const toggleProv = () => {
        state.nepFilters.province = state.nepFilters.province === provKey ? 'ALL' : provKey;
        $('#nepProvFilter').value = state.nepFilters.province;
        state.nepFilters.page = 1;
        renderNepTab();
      };
      shape.addEventListener('click', toggleProv);
      shape.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleProv(); } });
    });

    const clearBtn = $('#btnClearMapProv');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.nepFilters.province = 'ALL';
        $('#nepProvFilter').value = 'ALL';
        state.nepFilters.page = 1;
        renderNepTab();
      });
    }
  }

  function renderMilestoneTable(rows, metric) {
    const unitHdr = metric === 'area' ? '(Has)' : metric === 'lhs' ? '(LHs)' : '(ARBs)';
    const fmtCell = (v) => metric === 'area' ? fmtAreaShort(v) : fmtInt(v);

    // Keep official LAD milestones + dedicated Non-LAD program rows (DNYD, DNYP, Leasehold); exclude REGULAR LAD & removed rows
    const visibleRows = rows.filter(r => {
      const k = String(r.milestone || '').trim().toUpperCase();
      if (!k || k === '(UNSPECIFIED)' || EXCLUDED_MILESTONES.has(k) || EXCLUDED_PROGRAMS.has(k)) return false;
      if (k === 'REGULAR LAD') return false;
      return true;
    });
    state._lastMileRows = visibleRows;

    const totTarget = visibleRows.reduce((s, r) => s + r.target, 0);
    const totAccomp = visibleRows.reduce((s, r) => s + r.accomp, 0);
    const totBal = Math.max(0, totTarget - totAccomp);
    const totPct = totTarget > 0 ? (totAccomp / totTarget) * 100 : 0;

    $('#tblMilestoneSummary').innerHTML = `
      <thead>
        <tr>
          <th class="col-center">PROGRAM</th>
          <th>MILESTONE</th>
          <th class="num">NEP TARGET<br><span class="th-unit">${unitHdr}</span></th>
          <th class="num">ACCOMPLISHMENT<br><span class="th-unit">${unitHdr}</span></th>
          <th class="col-center">% ACCOMPLISHMENT</th>
          <th class="num">BALANCE<br><span class="th-unit">${unitHdr}</span></th>
        </tr>
      </thead>
      <tbody>
        ${visibleRows.map(r => {
          const vis = MILESTONE_VISUALS[r.milestone] || {
            label: r.milestone === '(UNSPECIFIED)' ? 'Untagged / Blank Milestone' : r.milestone,
            color: '#64748b',
            icon: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/></svg>'
          };
          const mkUpper = String(r.milestone || '').trim().toUpperCase();
          const isNonLadProgRow = mkUpper === 'DOCUMENTATION OF DNYD' || mkUpper === 'DOCUMENTATION OF DNYP';
          const selProgs = state.nepFilters.programs || [];
          const onlyDnyd = selProgs.length === 1 && selProgs[0] === 'DOCUMENTATION OF DNYD';
          const onlyDnyp = selProgs.length === 1 && selProgs[0] === 'DOCUMENTATION OF DNYP';
          const isNonLad = mkUpper === 'LEASEHOLD' || isNonLadProgRow || isNonLadProgram(selProgs);
          const progBadge = (onlyDnyd || mkUpper === 'DOCUMENTATION OF DNYD')
            ? '<span class="badge-prog badge-nonlad">Non-LAD • DNYD</span>'
            : (onlyDnyp || mkUpper === 'DOCUMENTATION OF DNYP')
              ? '<span class="badge-prog badge-nonlad">Non-LAD • DNYP</span>'
              : isNonLad
                ? '<span class="badge-prog badge-nonlad">Non-LAD</span>'
                : '<span class="badge-prog badge-lad">LAD</span>';
          const pct = r.target > 0 ? (r.accomp / r.target) * 100 : 0;
          const bal = Math.max(0, r.target - r.accomp);
          const isRowSel = isNonLadProgRow ? selProgs.includes(r.milestone) : (state.nepFilters.milestones || []).includes(r.milestone);
          return `
            <tr class="clickable ${isRowSel ? 'row-selected' : ''}" data-mile="${esc(r.milestone)}">
              <td class="col-center">${progBadge}</td>
              <td>
                <div class="mile-cell">
                  <span class="mile-icon-badge" style="background:${vis.color};">${vis.icon}</span>
                  <span>${esc(vis.label)}</span>
                </div>
              </td>
              <td class="num val-target">${fmtCell(r.target)}</td>
              <td class="num val-accomp">${fmtCell(r.accomp)}</td>
              <td class="col-center">
                <div class="mile-pct-wrap">
                  <div class="mile-pct-track"><span class="mile-pct-fill" style="width:${Math.min(100, pct)}%;"></span></div>
                  <span class="val-pct">${pct.toFixed(2)}%</span>
                </div>
              </td>
              <td class="num val-balance">${fmtCell(bal)}</td>
            </tr>
          `;
        }).join('')}
      </tbody>
      <tfoot>
        <tr>
          <td colspan="2">TOTAL (ALL MILESTONES)</td>
          <td class="num">${fmtCell(totTarget)}</td>
          <td class="num">${fmtCell(totAccomp)}</td>
          <td class="col-center">${totPct.toFixed(2)}%</td>
          <td class="num">${fmtCell(totBal)}</td>
        </tr>
      </tfoot>
    `;

    $$('#tblMilestoneSummary tbody tr').forEach(tr => {
      tr.addEventListener('click', () => {
        const m = tr.dataset.mile;
        if (m === '(UNSPECIFIED)') return;
        if (m === 'DOCUMENTATION OF DNYD' || m === 'DOCUMENTATION OF DNYP') {
          const idx = state.nepFilters.programs.indexOf(m);
          if (idx >= 0) state.nepFilters.programs.splice(idx, 1);
          else state.nepFilters.programs.push(m);
          state.nepFilters.milestones = [];
        } else {
          const idx = state.nepFilters.milestones.indexOf(m);
          if (idx >= 0) state.nepFilters.milestones.splice(idx, 1);
          else state.nepFilters.milestones.push(m);
        }
        state.nepFilters.page = 1;
        renderNepTab();
      });
    });

    // No pagination on LAD Milestone Summary (only 6 rows — show all cleanly)
    const oldMilePag = $('#tblMilestoneSummary').closest('.table-wrap');
    if (oldMilePag && oldMilePag.nextElementSibling && oldMilePag.nextElementSibling.classList.contains('pagination-bar')) {
      oldMilePag.nextElementSibling.remove();
    }
  }

  function ribbonMedalSvg(rank) {
    const palettes = {
      1: { medal: '#f59e0b', ring: '#fef08a', stroke: '#b45309', ribbon: '#dc2626', ribbonDark: '#991b1b', text: '#ffffff' },
      2: { medal: '#94a3b8', ring: '#f1f5f9', stroke: '#475569', ribbon: '#2563eb', ribbonDark: '#1d4ed8', text: '#ffffff' },
      3: { medal: '#d97706', ring: '#ffedd5', stroke: '#92400e', ribbon: '#15803d', ribbonDark: '#166534', text: '#ffffff' },
      4: { medal: '#16a34a', ring: '#dcfce7', stroke: '#14532d', ribbon: '#eab308', ribbonDark: '#ca8a04', text: '#ffffff' },
      5: { medal: '#0d9488', ring: '#ccfbf1', stroke: '#115e59', ribbon: '#f59e0b', ribbonDark: '#d97706', text: '#ffffff' }
    };
    const p = palettes[rank] || palettes[4];
    return `
      <svg class="ribbon-medal" viewBox="0 0 28 34" aria-label="Top ${rank} Ribbon" role="img">
        <polygon points="8,19 4,33 10.5,29.5 14,33 14,20" fill="${p.ribbon}" stroke="${p.ribbonDark}" stroke-width="0.6"/>
        <polygon points="20,19 24,33 17.5,29.5 14,33 14,20" fill="${p.ribbonDark}" stroke="${p.ribbonDark}" stroke-width="0.6"/>
        <circle cx="14" cy="12" r="10.2" fill="${p.medal}" stroke="${p.stroke}" stroke-width="1.4"/>
        <circle cx="14" cy="12" r="7.5" fill="none" stroke="${p.ring}" stroke-width="1.2" stroke-dasharray="2.2 1.4"/>
        <text x="14" y="15.5" text-anchor="middle" fill="${p.text}" font-size="10.5" font-weight="900" font-family="Segoe UI, sans-serif">${rank}</text>
      </svg>
    `;
  }

  function renderMarpoChart(rows, metric) {
    const box = $('#chartMarpo');
    if (!rows.length) {
      box.innerHTML = '<div class="muted" style="padding:36px 0;text-align:center;">No MARPO records match current filters.</div>';
      return;
    }
    const provSelected = state.nepFilters.province !== 'ALL';
    const top = provSelected ? rows : rows.slice(0, 20);
    // Exclude (UNASSIGNED / BLANK) from maxVal so giant untagged target pools never squish named MARPO bars
    const namedTop = top.filter(r => r.marpo !== '(UNASSIGNED / BLANK)');
    const scaleSource = namedTop.length ? namedTop : top;
    const maxVal = Math.max(1, ...scaleSource.map(r => Math.max(r.target, r.accomp)));
    const provLabel = PROVINCE_DISPLAY[state.nepFilters.province] || state.nepFilters.province;
    const rankBy = state.nepFilters.marpoRankBy || 'weighted';
    const rankDesc = rankBy === 'weighted'
      ? 'Weighted Fair Award (50% Rate + 50% Volume)'
      : rankBy === 'volume'
        ? 'Highest Accomplishment Volume'
        : '% Accomp. vs. Downloaded Target';
    const scopeNote = provSelected
      ? `Ranked by ${rankDesc} • Showing all ${fmtInt(top.length)} MARPOs in ${esc(provLabel)}`
      : `Ranked by ${rankDesc} • Showing Top ${fmtInt(top.length)} of ${fmtInt(rows.length)} MARPOs`;
    const legend = `
      <div class="chart-legend">
        <span class="legend-item"><span class="legend-swatch" style="background:linear-gradient(90deg,#eab308,#16a34a);"></span>Top 5 Performers (Ribbon Highlight)</span>
        <span class="legend-item"><span class="legend-swatch" style="background:#dc2626;"></span>Downloaded Target</span>
        <span class="legend-item"><span class="legend-swatch" style="background:#166534;"></span>Accomplishment</span>
        <span class="legend-item"><span class="legend-swatch" style="background:#94a3b8;"></span>Unassigned / Blank MARPO</span>
        <span class="muted" style="margin-left:auto;font-size:11.5px;font-weight:600;">${scopeNote}</span>
      </div>
    `;

    let namedRank = 0;
    const list = top.map(r => {
      const isBlank = r.marpo === '(UNASSIGNED / BLANK)';
      const rank = !isBlank ? ++namedRank : 0;
      const isTop5 = rank >= 1 && rank <= 5 && r.accomp > 0;
      const tW = Math.min(100, (r.target / maxVal) * 100);
      const aW = Math.min(100, (r.accomp / maxVal) * 100);
      const pct = fmtPct(r.accomp, r.target);
      const provStr = Array.from(r.provinces).join(', ') || '—';
      const sel = state.nepFilters.marpo === r.marpo ? 'selected' : '';
      const topCls = isTop5 ? `marpo-top-row marpo-top-${rank}` : '';
      const barBg = isBlank
        ? '#94a3b8'
        : rank === 1 && isTop5
          ? 'linear-gradient(90deg, #ca8a04 0%, #eab308 35%, #16a34a 100%)'
          : isTop5
            ? 'linear-gradient(90deg, #15803d 0%, #22c55e 100%)'
            : '#166534';

      return `
        <div class="hbar-row ${topCls} ${sel}" data-marpo="${esc(r.marpo)}">
          <div class="hbar-label" title="${esc(r.marpo)}">
            <div class="marpo-label-wrap">
              ${isTop5 ? ribbonMedalSvg(rank) : ''}
              <div class="marpo-label-text">
                <div class="marpo-name-line">
                  <strong>${esc(r.marpo)}</strong>
                  ${isTop5 ? `<span class="top-pill top-pill-${rank}">TOP ${rank}</span>` : ''}
                </div>
                <small>${esc(provStr)}</small>
              </div>
            </div>
          </div>
          <div class="hbar-track-group">
            <div class="hbar-track thin"><div class="hbar-fill" style="width:${tW}%;background:#dc2626;"></div></div>
            <div class="hbar-track"><div class="hbar-fill" style="width:${aW}%;background:${barBg};"></div></div>
          </div>
          <div class="hbar-val">
            <span>${rankBy === 'weighted'
              ? (isBlank ? '—' : `${(r.weightedScore || 0).toFixed(1)} pts`)
              : rankBy === 'volume'
                ? fmtMetric(r.accomp, metric)
                : (pct === null ? '—' : pct.toFixed(1) + '%')}</span>
            <small>${rankBy === 'weighted'
              ? `${pct === null ? '—' : pct.toFixed(0) + '%'} • ${metric === 'area' ? `${fmtAreaShort(r.accomp)}/${fmtAreaShort(r.target)} Has` : `${fmtInt(r.accomp)}/${fmtInt(r.target)} ${metric === 'lhs' ? 'LHs' : 'ARBs'} • ${fmtAreaShort(r.accompArea)} Has`}`
              : rankBy === 'volume'
                ? `${pct === null ? '—' : pct.toFixed(0) + '%'}${metric === 'area' ? ` • ${fmtInt(r.accompLHs)} LHs` : ` • ${fmtAreaShort(r.accompArea)} Has`}`
                : (metric === 'area'
                  ? `${fmtAreaShort(r.accomp)} / ${fmtAreaShort(r.target)} Has`
                  : `${fmtInt(r.accomp)}/${fmtInt(r.target)} ${metric === 'lhs' ? 'LHs' : 'ARBs'} • ${fmtAreaShort(r.accompArea)} Has`)}</small>
          </div>
        </div>
      `;
    }).join('');
    box.innerHTML = legend + `<div class="hbar-list">${list}</div>`;
    $$('#chartMarpo .hbar-row').forEach((el, idx) => {
      const r = top[idx];
      const pct = fmtPct(r.accomp, r.target);
      const scoreLine = r.marpo === '(UNASSIGNED / BLANK)' ? '' : `<br>Weighted Award Score: <strong>${(r.weightedScore || 0).toFixed(1)} / 100</strong> (50% Rate + 50% Volume)`;
      bindTooltip(el, `<strong>${esc(r.marpo)}</strong><br>Province: ${esc(Array.from(r.provinces).join(', ') || '—')}${scoreLine}<br>% Accomplishment: <strong>${pct === null ? '—' : pct.toFixed(2) + '%'}</strong><br>Downloaded Target: ${fmtMetric(r.target, metric)}<br>Accomplishment: ${fmtAreaShort(r.accompArea)} Has (${fmtInt(r.accompLHs)} LHs, ${fmtInt(r.accompARBs)} ARBs)`);
      el.addEventListener('click', () => {
        const mp = el.dataset.marpo;
        state.nepFilters.marpo = state.nepFilters.marpo === mp ? 'ALL' : mp;
        $('#nepMarpoFilter').value = state.nepFilters.marpo;
        state.nepFilters.page = 1;
        renderNepTab();
      });
    });
  }

  function renderMarpoTable(rows, metric) {
    state._lastMarpoRows = rows;
    const tbl = $('#tblMarpoSummary');

    if (state.nepFilters.marpoView === 'matrix') {
      const cols = [...OFFICIAL_MILESTONES, '(UNSPECIFIED)'].filter(mk =>
        rows.some(r => (r.milestones.get(mk) || 0) > 0) || OFFICIAL_MILESTONES.includes(mk)
      );
      tbl.innerHTML = `
        <thead>
          <tr>
            <th>MARPO</th>
            <th>Province</th>
            ${cols.map(c => `<th class="num">${esc(c)}</th>`).join('')}
            <th class="num">Total Accomp.</th>
            <th class="num">Downloaded Target</th>
            <th class="num">Balance</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(r => `
            <tr>
              <td><strong>${esc(r.marpo)}</strong></td>
              <td>${esc(Array.from(r.provinces).join(', ') || '—')}</td>
              ${cols.map(c => {
                const v = r.milestones.get(c) || 0;
                return `<td class="num">${v > 0 ? fmtMetric(v, metric) : '<span class="muted">—</span>'}</td>`;
              }).join('')}
              <td class="num"><strong>${fmtMetric(r.accomp, metric)}</strong></td>
              <td class="num">${fmtMetric(r.target, metric)}</td>
              <td class="num val-balance">${fmtMetric(Math.max(0, r.target - r.accomp), metric)}</td>
            </tr>
          `).join('')}
        </tbody>
      `;
      paginateRenderedTable('#tblMarpoSummary', 10, [5, 10, 25, 50, 5000]);
      return;
    }

    const totTarget = rows.reduce((s, r) => s + r.target, 0);
    const totAccomp = rows.reduce((s, r) => s + r.accomp, 0);
    const totBal = Math.max(0, totTarget - totAccomp);
    const totArea = rows.reduce((s, r) => s + r.accompArea, 0);
    const totLHs = rows.reduce((s, r) => s + r.accompLHs, 0);

    const showScoreCol = (state.nepFilters.marpoRankBy || 'weighted') === 'weighted';

    tbl.classList.add('grouped-hdr-table');
    tbl.innerHTML = `
      <thead>
        <tr>
          <th rowspan="2">#</th>
          <th rowspan="2">MARPO</th>
          <th rowspan="2">Province</th>
          <th rowspan="2">Municipalities</th>
          ${showScoreCol ? '<th rowspan="2" class="num">Award Score</th>' : ''}
          <th rowspan="2" class="num">Downloaded Target</th>
          <th colspan="2" class="th-group-hdr">Accomplishment</th>
          <th rowspan="2" class="num">Balance</th>
          <th rowspan="2" class="num">% Accomp.</th>
          <th rowspan="2" class="no-print">Action</th>
        </tr>
        <tr class="th-sub-row">
          <th class="num th-sub-col">LHs</th>
          <th class="num th-sub-col">Area (Has)</th>
        </tr>
      </thead>
      <tbody>
        ${(() => {
          let namedRank = 0;
          return rows.map(r => {
            const isBlank = r.marpo === '(UNASSIGNED / BLANK)';
            const rank = !isBlank ? ++namedRank : 0;
            const isTop5 = rank >= 1 && rank <= 5 && r.accomp > 0;
            const pct = fmtPct(r.accomp, r.target);
            const bal = Math.max(0, r.target - r.accomp);
            const mcds = Array.from(r.mcds);
            const mcdLabel = mcds.length > 3 ? mcds.slice(0, 3).join(', ') + ` +${mcds.length - 3}` : (mcds.join(', ') || '—');
            return `
              <tr class="${isTop5 ? `tbl-top-${rank}` : ''}">
                <td>
                  <span class="rank-cell">
                    ${isBlank ? '—' : (isTop5 ? ribbonMedalSvg(rank) : rank)}
                  </span>
                </td>
                <td>
                  <div class="marpo-name-line">
                    <strong>${esc(r.marpo)}</strong>
                    ${isTop5 ? `<span class="top-pill top-pill-${rank}">TOP ${rank}</span>` : ''}
                  </div>
                </td>
                <td>${esc(Array.from(r.provinces).join(', ') || '—')}</td>
                <td title="${esc(mcds.join(', '))}">${esc(mcdLabel)}</td>
                ${showScoreCol ? `<td class="num"><strong>${isBlank ? '—' : (r.weightedScore || 0).toFixed(1)}</strong></td>` : ''}
                <td class="num val-target">${fmtMetric(r.target, metric)}</td>
                <td class="num val-accomp">${fmtInt(r.accompLHs)}</td>
                <td class="num val-accomp">${fmtAreaShort(r.accompArea)} Has</td>
                <td class="num val-balance">${fmtMetric(bal, metric)}</td>
                <td class="num">${pct === null ? '—' : pct.toFixed(1) + '%'}</td>
                <td class="no-print"><button class="btn btn-sm btn-outline btn-drill" data-marpo="${esc(r.marpo)}">View LHs</button></td>
              </tr>
            `;
          }).join('');
        })()}
      </tbody>
      <tfoot>
        <tr>
          <td colspan="${showScoreCol ? 5 : 4}">TOTAL (${rows.length} MARPO Groups)</td>
          <td class="num">${fmtMetric(totTarget, metric)}</td>
          <td class="num">${fmtInt(totLHs)}</td>
          <td class="num">${fmtAreaShort(totArea)} Has</td>
          <td class="num">${fmtMetric(totBal, metric)}</td>
          <td class="num">${fmtPct(totAccomp, totTarget) === null ? '—' : fmtPct(totAccomp, totTarget).toFixed(1) + '%'}</td>
          <td class="no-print"></td>
        </tr>
      </tfoot>
    `;

    $$('#tblMarpoSummary .btn-drill').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openMarpoDrill(btn.dataset.marpo);
      });
    });

    paginateRenderedTable('#tblMarpoSummary', 10, [5, 10, 25, 50, 5000]);
  }

  function openMarpoDrill(marpoName) {
    const conso = getFilteredConso().filter(r => (marpoName === '(UNASSIGNED / BLANK)' ? !r.marpo : r.marpo === marpoName));
    $('#drillTitle').textContent = `MARPO Landholdings — ${marpoName}`;
    $('#drillSub').textContent = `${fmtInt(conso.length)} LHs • ${fmtArea(conso.reduce((s, r) => s + r.area, 0))} Has`;
    $('#tblDrill').innerHTML = `
      <thead>
        <tr>
          <th>LHID</th><th>Province</th><th>Municipality</th><th>Barangay</th><th>Landowner</th>
          <th>MOA</th><th class="num">Area (Has.)</th><th>Program</th><th>Milestone</th><th>Date</th><th>Remarks</th>
        </tr>
      </thead>
      <tbody>
        ${conso.map(r => `
          <tr>
            <td><code>${esc(r.lhid)}</code></td>
            <td>${esc(r.province)}</td>
            <td>${esc(r.mcd)}</td>
            <td>${esc(r.barangay)}</td>
            <td>${esc(r.lo)}</td>
            <td>${esc(r.moa)}</td>
            <td class="num">${fmtArea(r.area)}</td>
            <td>${esc(r.program || '—')}</td>
            <td>${r.milestone ? `<span class="badge badge-green">${esc(r.milestone)}</span>` : '<span class="badge badge-slate">Blank</span>'}</td>
            <td style="white-space:nowrap;">${fmtDateDisplay(r.date)}</td>
            <td style="min-width:160px;font-size:11.8px;">${r.remarks ? esc(r.remarks) : '<span class="muted">—</span>'}</td>
          </tr>
        `).join('')}
      </tbody>
    `;
    state.tablePages['#tblDrill'] = { page: 1, pageSize: (state.tablePages['#tblDrill'] && state.tablePages['#tblDrill'].pageSize) || 10 };
    paginateRenderedTable('#tblDrill', 10, [10, 25, 50, 5000]);
    openModal('modalDrill');
  }

  function openMunicipalityDrill(provinceName, mcdName) {
    const conso = getFilteredConso().filter(r =>
      (r.province || 'UNSPECIFIED') === provinceName &&
      ((mcdName === '(UNSPECIFIED MUNICIPALITY)') ? !r.mcd : r.mcd === mcdName)
    );
    $('#drillTitle').textContent = `Municipality Landholdings — ${mcdName} (${PROVINCE_DISPLAY[provinceName] || provinceName})`;
    const accCount = conso.filter(isAccomplished).length;
    $('#drillSub').textContent = `${fmtInt(conso.length)} Target LHs (${fmtInt(accCount)} Accomplished) • ${fmtArea(conso.reduce((s, r) => s + r.area, 0))} Has`;
    $('#tblDrill').innerHTML = `
      <thead>
        <tr>
          <th>LHID</th><th>Barangay</th><th>Landowner</th><th>MOA</th><th class="num">Area (Has.)</th>
          <th>MARPO</th><th>Program</th><th>Milestone</th><th>Date</th><th>Remarks</th>
        </tr>
      </thead>
      <tbody>
        ${conso.map(r => `
          <tr>
            <td><code>${esc(r.lhid)}</code></td>
            <td>${esc(r.barangay || '—')}</td>
            <td>${esc(r.lo || '—')}</td>
            <td>${esc(r.moa || '—')}</td>
            <td class="num">${fmtArea(r.area)}</td>
            <td>${r.marpo ? esc(r.marpo) : '<span class="muted">Unassigned</span>'}</td>
            <td>${esc(r.program || '—')}</td>
            <td>${r.milestone ? `<span class="badge badge-green">${esc(r.milestone)}</span>` : '<span class="badge badge-slate">Blank</span>'}</td>
            <td style="white-space:nowrap;">${fmtDateDisplay(r.date)}</td>
            <td style="min-width:160px;font-size:11.8px;">${r.remarks ? esc(r.remarks) : '<span class="muted">—</span>'}</td>
          </tr>
        `).join('')}
      </tbody>
    `;
    state.tablePages['#tblDrill'] = { page: 1, pageSize: (state.tablePages['#tblDrill'] && state.tablePages['#tblDrill'].pageSize) || 10 };
    paginateRenderedTable('#tblDrill', 10, [10, 25, 50, 5000]);
    openModal('modalDrill');
  }

  function renderMunicipalityChart(rows, metric) {
    const box = $('#chartMunicipality');
    if (!box) return;
    if (!rows.length) {
      box.innerHTML = '<div class="muted" style="padding:28px 0;text-align:center;">No municipality records match current filters.</div>';
      return;
    }

    const totalMcds = rows.length;
    const completedMcds = rows.filter(r => r.target > 0 && r.accomp >= r.target).length;
    const pendingMcds = rows.filter(r => r.target > r.accomp).length;
    const topMcd = rows[0];

    const summaryStrip = `
      <div class="mcd-kpi-strip">
        <div class="mcd-stat-pill" style="--pill-c:#0277bd;">
          <span>Municipalities</span>
          <strong>${fmtInt(totalMcds)}</strong>
          <small>With records in Conso</small>
        </div>
        <div class="mcd-stat-pill" style="--pill-c:#16a34a;">
          <span>Leading Municipality</span>
          <strong title="${esc(topMcd.mcd)}">${esc(topMcd.mcd)}</strong>
          <small>${fmtMetric(topMcd.accomp, metric)} (${fmtInt(topMcd.accompLHs)} LHs)</small>
        </div>
        <div class="mcd-stat-pill" style="--pill-c:#15803d;">
          <span>100% Accomplished</span>
          <strong>${fmtInt(completedMcds)} of ${fmtInt(totalMcds)}</strong>
          <small>All assigned LHs dated</small>
        </div>
        <div class="mcd-stat-pill" style="--pill-c:${pendingMcds > 0 ? '#dc2626' : '#16a34a'};">
          <span>With Pending Balance</span>
          <strong>${fmtInt(pendingMcds)}</strong>
          <small>${pendingMcds > 0 ? 'Has undated target LHs' : 'No pending balance'}</small>
        </div>
      </div>
    `;

    const top = rows.slice(0, 10);
    const maxTotal = Math.max(1, ...top.map(r => Math.max(r.target, r.accomp)));
    const legend = `
      <div class="chart-legend" style="margin-bottom:8px;">
        <span class="legend-item"><span class="legend-swatch" style="background:#16a34a;"></span>Accomplished (Dated)</span>
        <span class="legend-item"><span class="legend-swatch" style="background:#dc2626;"></span>Remaining Balance (Undated Target)</span>
        <span class="muted" style="margin-left:auto;font-size:11.5px;">Top ${top.length} Municipalities • Click any bar to inspect LHs</span>
      </div>
    `;

    box.innerHTML = summaryStrip + legend + `<div class="hbar-list">
      ${top.map((r, i) => {
        const bal = Math.max(0, r.target - r.accomp);
        const doneW = (r.accomp / maxTotal) * 100;
        const balW = (bal / maxTotal) * 100;
        const pct = fmtPct(r.accomp, r.target);
        const badgeCls = pct !== null && pct >= 100 ? 'badge-green' : pct > 0 ? 'badge-amber' : 'badge-red';
        return `
          <div class="mcd-single-bar-row" data-mprov="${esc(r.province)}" data-mmcd="${esc(r.mcd)}">
            <div class="hbar-label" title="${esc(r.mcd)} (${esc(PROVINCE_DISPLAY[r.province] || r.province)})">
              <strong>${i + 1}. ${esc(r.mcd)}</strong>
              <small>${esc(PROVINCE_DISPLAY[r.province] || r.province)}</small>
            </div>
            <div class="mcd-bar-track">
              <div class="mcd-bar-done" style="width:${doneW.toFixed(2)}%;"></div>
              ${bal > 0 ? `<div class="mcd-bar-bal" style="width:${balW.toFixed(2)}%;"></div>` : ''}
            </div>
            <div class="hbar-val">
              <span>${fmtMetric(r.accomp, metric)}</span>
              <small>
                ${fmtInt(r.accompLHs)}/${fmtInt(r.targetLHs)} LHs
                <span class="badge ${badgeCls}" style="padding:0 5px;font-size:10px;margin-left:3px;">${pct === null ? '—' : pct.toFixed(0) + '%'}</span>
              </small>
            </div>
          </div>
        `;
      }).join('')}
    </div>`;

    $$('#chartMunicipality .mcd-single-bar-row').forEach((el, idx) => {
      const r = top[idx];
      const bal = Math.max(0, r.target - r.accomp);
      const pct = fmtPct(r.accomp, r.target);
      bindTooltip(el, `<strong>${esc(r.mcd)}</strong> (${esc(PROVINCE_DISPLAY[r.province] || r.province)})<br>Target: ${fmtMetric(r.target, metric)} (${fmtInt(r.targetLHs)} LHs)<br>Accomplished: ${fmtMetric(r.accomp, metric)} (${fmtInt(r.accompLHs)} LHs)<br>Balance: ${fmtMetric(bal, metric)}<br>Completion: ${pct === null ? '—' : pct.toFixed(1) + '%'}`);
      el.addEventListener('click', () => openMunicipalityDrill(r.province, r.mcd));
    });
  }

  // ==================== EXCEL-STYLE COLUMN HEADER FILTER ENGINE ====================
  const XF_BLANK = '(Blank)';
  let activeXfPopover = null;
  let activeXfAnchor = null;

  function closeExcelColFilter() {
    if (activeXfPopover) {
      activeXfPopover.remove();
      activeXfPopover = null;
    }
    if (activeXfAnchor) {
      const th = activeXfAnchor.closest('th');
      if (th) th.classList.remove('xf-th-open');
      activeXfAnchor = null;
    }
  }

  function xfNormVal(v) {
    const s = String(v == null ? '' : v).trim();
    return s || XF_BLANK;
  }

  function xfRowValues(row, colDef) {
    if (colDef.getVals) {
      const arr = colDef.getVals(row);
      return arr && arr.length ? arr.map(xfNormVal) : [XF_BLANK];
    }
    return [xfNormVal(colDef.getVal(row))];
  }

  function applyExcelColFilters(rows, filterMap, colDefs, skipKey) {
    const keys = Object.keys(filterMap || {}).filter(k => k !== skipKey && filterMap[k] instanceof Set);
    if (!keys.length) return rows;
    const defMap = new Map(colDefs.map(c => [c.key, c]));
    return rows.filter(r => {
      for (const k of keys) {
        const def = defMap.get(k);
        if (!def) continue;
        const allowed = filterMap[k];
        const vals = xfRowValues(r, def);
        if (!vals.some(v => allowed.has(v))) return false;
      }
      return true;
    });
  }

  function buildExcelTh(colDef, isFiltered, sortInfo) {
    const numCls = colDef.num ? 'num' : '';
    const sortCls = sortInfo ? `sortable ${sortInfo.active ? 'sort-active' : ''}` : '';
    const actCls = isFiltered ? 'xf-th-active' : '';
    const sortAttr = sortInfo ? `data-sort="${esc(sortInfo.col)}"` : '';
    const sortSpan = sortInfo ? `<span class="sort-ind">${sortInfo.icon}</span>` : '';
    const trigCls = isFiltered ? 'xf-trigger active' : 'xf-trigger';
    const trigTitle = isFiltered ? `Filtered: ${colDef.label} (click to edit)` : `Filter ${colDef.label}`;
    return `
      <th class="${[numCls, sortCls, actCls].filter(Boolean).join(' ')}" ${sortAttr}>
        <div class="xf-th-inner">
          <span class="xf-th-label">${esc(colDef.label)}${sortSpan}</span>
          <button type="button" class="${trigCls}" data-xf-col="${esc(colDef.key)}" title="${esc(trigTitle)}" aria-label="${esc(trigTitle)}">
            <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor"><path d="M2.2 4.2L6 8.2l3.8-4H2.2z"/></svg>
          </button>
        </div>
      </th>
    `;
  }

  function openExcelColFilterPopover(anchorBtn, cfg) {
    // Toggle off if clicking the same trigger
    if (activeXfAnchor === anchorBtn && activeXfPopover) {
      closeExcelColFilter();
      return;
    }
    closeExcelColFilter();

    const { colDef, allRows, filterMap, colDefs, onApply } = cfg;
    // Cross-filtered rows (respects all OTHER column filters, not this column)
    const baseRows = applyExcelColFilters(allRows, filterMap, colDefs, colDef.key);

    // Distinct value counts
    const counts = new Map();
    for (const r of baseRows) {
      const vals = Array.from(new Set(xfRowValues(r, colDef)));
      for (const v of vals) {
        counts.set(v, (counts.get(v) || 0) + 1);
      }
    }
    // Also ensure any previously selected values still appear even if 0
    const existingSet = filterMap[colDef.key] instanceof Set ? filterMap[colDef.key] : null;
    if (existingSet) {
      existingSet.forEach(v => { if (!counts.has(v)) counts.set(v, 0); });
    }

    const distinctVals = Array.from(counts.keys()).sort((a, b) => {
      if (a === XF_BLANK) return -1;
      if (b === XF_BLANK) return 1;
      if (colDef.sortVals) return colDef.sortVals(a, b);
      return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
    });

    // Draft selection Set (all checked by default when unfiltered)
    const draft = existingSet ? new Set(existingSet) : new Set(distinctVals);

    const pop = document.createElement('div');
    pop.className = 'xf-popover no-print';
    pop.id = 'excelColFilterPopover';
    pop.innerHTML = `
      <div class="xf-pop-head">
        <span class="xf-pop-title">FILTER: ${esc(colDef.label)}</span>
        <span class="xf-pop-badge" id="xfPopBadge"></span>
      </div>
      <div class="xf-pop-search-wrap">
        <input type="search" class="xf-pop-search" id="xfPopSearch" placeholder="Search ${esc(colDef.label)}..." autocomplete="off" />
      </div>
      <div class="xf-pop-links">
        <button type="button" class="xf-link-btn" id="xfLinkAll">Select All</button>
        <span class="xf-link-dot">&bull;</span>
        <button type="button" class="xf-link-btn" id="xfLinkClear">Clear All</button>
      </div>
      <div class="xf-pop-list" id="xfPopList"></div>
      <div class="xf-pop-distinct" id="xfPopDistinct"></div>
      <div class="xf-pop-foot">
        <button type="button" class="xf-btn xf-btn-clear" id="xfBtnClear">Clear</button>
        <div class="xf-pop-foot-right">
          <button type="button" class="xf-btn xf-btn-cancel" id="xfBtnCancel">Cancel</button>
          <button type="button" class="xf-btn xf-btn-ok" id="xfBtnOk">OK</button>
        </div>
      </div>
    `;
    document.body.appendChild(pop);
    activeXfPopover = pop;
    activeXfAnchor = anchorBtn;

    // Position right below anchor button, clamped inside viewport
    const rect = anchorBtn.getBoundingClientRect();
    const popW = Math.min(316, window.innerWidth - 16);
    let left = rect.left - popW + rect.width + 18;
    if (left < 8) left = Math.max(8, rect.left);
    if (left + popW > window.innerWidth - 8) left = window.innerWidth - popW - 8;
    let top = rect.bottom + 6;
    const estH = 440;
    if (top + estH > window.innerHeight - 8 && rect.top > estH / 2) {
      top = Math.max(8, window.innerHeight - estH - 8);
    }
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;

    const searchEl = pop.querySelector('#xfPopSearch');
    const listEl = pop.querySelector('#xfPopList');
    const badgeEl = pop.querySelector('#xfPopBadge');
    const distinctEl = pop.querySelector('#xfPopDistinct');

    const MAX_RENDER = 250;
    const getVisible = () => {
      const q = searchEl.value.trim().toLowerCase();
      return q ? distinctVals.filter(v => v.toLowerCase().includes(q)) : distinctVals;
    };

    const renderList = () => {
      const vis = getVisible();
      const allSelected = draft.size === distinctVals.length;
      badgeEl.textContent = allSelected ? `(All) ${distinctVals.length}` : `${draft.size} / ${distinctVals.length}`;
      const visAllChecked = vis.length > 0 && vis.every(v => draft.has(v));
      const visSomeChecked = vis.some(v => draft.has(v));
      const visRowTotal = vis.reduce((s, v) => s + (counts.get(v) || 0), 0);
      distinctEl.textContent = `${fmtInt(vis.length)} distinct value(s)${vis.length !== distinctVals.length ? ` of ${fmtInt(distinctVals.length)}` : ''}`;

      const shown = vis.slice(0, MAX_RENDER);
      listEl.innerHTML = `
        <label class="xf-select-all-row">
          <input type="checkbox" id="xfSelectAllCb" ${visAllChecked ? 'checked' : ''} />
          <span class="xf-opt-label">(Select All)</span>
          <span class="xf-opt-count">${fmtInt(visRowTotal)}</span>
        </label>
        ${shown.length ? shown.map(v => {
          const chk = draft.has(v);
          return `
            <label class="xf-opt-row ${chk ? 'checked' : ''}" data-xfv="${esc(v)}">
              <input type="checkbox" value="${esc(v)}" ${chk ? 'checked' : ''} />
              <span class="xf-opt-label" title="${esc(v)}">${esc(v)}</span>
              <span class="xf-opt-count">${fmtInt(counts.get(v) || 0)}</span>
            </label>
          `;
        }).join('') : '<div class="muted" style="padding:14px;text-align:center;">No matching values</div>'}
        ${vis.length > MAX_RENDER ? `<div class="xf-pop-more-note">Showing first ${MAX_RENDER} of ${fmtInt(vis.length)} — type above to narrow</div>` : ''}
      `;

      const selAllCb = listEl.querySelector('#xfSelectAllCb');
      if (selAllCb) {
        selAllCb.indeterminate = !visAllChecked && visSomeChecked;
        selAllCb.addEventListener('change', () => {
          if (selAllCb.checked) vis.forEach(v => draft.add(v));
          else vis.forEach(v => draft.delete(v));
          renderList();
        });
      }
      listEl.querySelectorAll('.xf-opt-row input[type="checkbox"]').forEach(cb => {
        cb.addEventListener('change', () => {
          if (cb.checked) draft.add(cb.value);
          else draft.delete(cb.value);
          renderList();
        });
      });
    };

    pop.addEventListener('click', (e) => e.stopPropagation());
    searchEl.addEventListener('input', renderList);
    pop.querySelector('#xfLinkAll').addEventListener('click', () => {
      getVisible().forEach(v => draft.add(v));
      renderList();
    });
    pop.querySelector('#xfLinkClear').addEventListener('click', () => {
      getVisible().forEach(v => draft.delete(v));
      renderList();
    });
    pop.querySelector('#xfBtnClear').addEventListener('click', () => {
      delete filterMap[colDef.key];
      closeExcelColFilter();
      onApply();
    });
    pop.querySelector('#xfBtnCancel').addEventListener('click', () => {
      closeExcelColFilter();
    });
    pop.querySelector('#xfBtnOk').addEventListener('click', () => {
      if (draft.size === distinctVals.length) {
        delete filterMap[colDef.key];
      } else {
        filterMap[colDef.key] = new Set(draft);
      }
      closeExcelColFilter();
      onApply();
    });

    renderList();
    setTimeout(() => searchEl.focus(), 10);
  }

  document.addEventListener('click', () => closeExcelColFilter());

  function getMcdColDefs(metric) {
    return [
      { key: 'mcd', label: 'Municipality', sortCol: 'mcd', getVal: r => `${r.mcd} (${PROVINCE_DISPLAY[r.province] || r.province})` },
      { key: 'marpos', label: 'MARPOs', sortCol: 'marpos', getVals: r => r.marpos.size ? Array.from(r.marpos) : [XF_BLANK] },
      { key: 'target', label: 'Target', num: true, sortCol: 'target', getVal: r => fmtMetric(r.target, metric) },
      { key: 'accomp', label: 'Accomplished', num: true, sortCol: 'accomp', getVal: r => fmtMetric(r.accomp, metric) },
      { key: 'balance', label: 'Balance', num: true, sortCol: 'balance', getVal: r => fmtMetric(Math.max(0, r.target - r.accomp), metric) },
      { key: 'pct', label: 'Progress', num: true, sortCol: 'pct', getVal: r => { const p = fmtPct(r.accomp, r.target); return p === null ? '—' : p.toFixed(0) + '%'; } },
      { key: 'lhs', label: 'LHs (Done / Total)', num: true, sortCol: 'lhs', getVal: r => `${fmtInt(r.accompLHs)} / ${fmtInt(r.targetLHs)}` }
    ];
  }

  function getFilteredSortedMcdRows(rows, metric) {
    const f = state.nepFilters;
    const q = (f.mcdSearch || '').trim().toLowerCase();
    let list = q ? rows.filter(r =>
      `${r.mcd} ${r.province} ${Array.from(r.marpos).join(' ')}`.toLowerCase().includes(q)
    ) : rows;

    const colDefs = getMcdColDefs(metric || f.metric);
    list = applyExcelColFilters(list, state.colFilters.mcd, colDefs);

    const sortKey = f.mcdSort || 'accomp_desc';
    const [col, dir] = sortKey.split('_');
    const mult = dir === 'asc' ? 1 : -1;
    list = list.slice().sort((a, b) => {
      if (col === 'mcd') return mult * a.mcd.localeCompare(b.mcd);
      if (col === 'marpos') return mult * (a.marpos.size - b.marpos.size);
      if (col === 'target') return mult * (a.target - b.target);
      if (col === 'accomp') return mult * (a.accomp - b.accomp);
      if (col === 'balance') return mult * (Math.max(0, a.target - a.accomp) - Math.max(0, b.target - b.accomp));
      if (col === 'pct') {
        const pa = a.target > 0 ? a.accomp / a.target : -1;
        const pb = b.target > 0 ? b.accomp / b.target : -1;
        return mult * (pa - pb);
      }
      if (col === 'lhs') return mult * (a.accompLHs - b.accompLHs);
      return b.accomp - a.accomp;
    });
    return list;
  }

  function renderMunicipalityTable(rows, metric) {
    const tbl = $('#tblMunicipalitySummary');
    if (!tbl) return;
    tbl.classList.add('excel-filter-table');
    const f = state.nepFilters;
    const q = (f.mcdSearch || '').trim().toLowerCase();
    const searchBase = q ? rows.filter(r =>
      `${r.mcd} ${r.province} ${Array.from(r.marpos).join(' ')}`.toLowerCase().includes(q)
    ) : rows;
    const colDefs = getMcdColDefs(metric);
    const filtered = getFilteredSortedMcdRows(rows, metric);
    state._lastMcdFiltered = filtered;
    const [curSortCol, curSortDir] = (f.mcdSort || 'accomp_desc').split('_');
    const sortIcon = (col) => curSortCol === col ? (curSortDir === 'asc' ? '&#9650;' : '&#9660;') : '&#8645;';
    const activeColCount = Object.keys(state.colFilters.mcd).length;

    if (f.mcdView === 'matrix') {
      const cols = [...OFFICIAL_MILESTONES, '(UNSPECIFIED)'].filter(mk =>
        filtered.some(r => (r.milestones.get(mk) || 0) > 0)
      );
      const displayCols = cols.length ? cols : OFFICIAL_MILESTONES.slice(0, 6);
      const colTotals = {};
      displayCols.forEach(c => { colTotals[c] = filtered.reduce((s, r) => s + (r.milestones.get(c) || 0), 0); });
      const totAcc = filtered.reduce((s, r) => s + r.accomp, 0);
      const totTgt = filtered.reduce((s, r) => s + r.target, 0);

      tbl.innerHTML = `
        <thead>
          <tr>
            <th>Municipality</th>
            ${displayCols.map(c => `<th class="num">${esc((MILESTONE_VISUALS[c] && MILESTONE_VISUALS[c].label) || c)}</th>`).join('')}
            <th class="num">Total Accomp.</th>
            <th class="num">Target</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.length ? filtered.map(r => `
            <tr class="clickable" data-mprov="${esc(r.province)}" data-mmcd="${esc(r.mcd)}">
              <td><strong>${esc(r.mcd)}</strong><br><small class="muted">${esc(PROVINCE_DISPLAY[r.province] || r.province)}</small></td>
              ${displayCols.map(c => {
                const v = r.milestones.get(c) || 0;
                return `<td class="num">${v > 0 ? fmtMetric(v, metric) : '<span class="muted">—</span>'}</td>`;
              }).join('')}
              <td class="num val-accomp">${fmtMetric(r.accomp, metric)}</td>
              <td class="num val-target">${fmtMetric(r.target, metric)}</td>
            </tr>
          `).join('') : `<tr><td colspan="${displayCols.length + 3}" style="text-align:center;padding:20px;" class="muted">No matching municipalities.</td></tr>`}
        </tbody>
        ${filtered.length ? `
        <tfoot>
          <tr>
            <td>TOTAL (${fmtInt(filtered.length)} Municipalities)</td>
            ${displayCols.map(c => `<td class="num">${colTotals[c] > 0 ? fmtMetric(colTotals[c], metric) : '—'}</td>`).join('')}
            <td class="num">${fmtMetric(totAcc, metric)}</td>
            <td class="num">${fmtMetric(totTgt, metric)}</td>
          </tr>
        </tfoot>` : ''}
      `;
      $$('#tblMunicipalitySummary tbody tr[data-mmcd]').forEach(tr => {
        tr.addEventListener('click', () => openMunicipalityDrill(tr.dataset.mprov, tr.dataset.mmcd));
      });
      paginateRenderedTable('#tblMunicipalitySummary', 10, [5, 10, 25, 50, 5000]);
      return;
    }

    const totTarget = filtered.reduce((s, r) => s + r.target, 0);
    const totAccomp = filtered.reduce((s, r) => s + r.accomp, 0);
    const totBal = Math.max(0, totTarget - totAccomp);
    const totAccLHs = filtered.reduce((s, r) => s + r.accompLHs, 0);
    const totTgtLHs = filtered.reduce((s, r) => s + r.targetLHs, 0);
    const totPct = fmtPct(totAccomp, totTarget);

    const tbodyHtml = filtered.length ? filtered.map((r, i) => {
      const pct = fmtPct(r.accomp, r.target);
      const bal = Math.max(0, r.target - r.accomp);
      const marpoArr = Array.from(r.marpos);
      const marpoBadge = marpoArr.length === 0
        ? '<span class="badge badge-slate">Unassigned</span>'
        : marpoArr.length === 1
          ? `<span>${esc(marpoArr[0])}</span>`
          : `<span class="badge badge-blue" title="${esc(marpoArr.join(', '))}">${marpoArr.length} MARPOs</span>`;
      const pctColor = pct >= 100 ? '#16a34a' : pct > 0 ? '#f59e0b' : '#dc2626';
      return `
        <tr>
          <td><strong>${i + 1}</strong></td>
          <td>
            <strong>${esc(r.mcd)}</strong>
            <div style="font-size:11px;color:#64748b;">${esc(PROVINCE_DISPLAY[r.province] || r.province)}</div>
          </td>
          <td title="${esc(marpoArr.join(', '))}">${marpoBadge}</td>
          <td class="num val-target">${fmtMetric(r.target, metric)}</td>
          <td class="num val-accomp">${fmtMetric(r.accomp, metric)}</td>
          <td class="num val-balance">${fmtMetric(bal, metric)}</td>
          <td class="num">
            <div class="mile-pct-wrap">
              <div class="mile-pct-track"><span class="mile-pct-fill" style="width:${Math.min(100, pct || 0)}%;background:${pctColor};"></span></div>
              <span class="val-pct" style="color:${pctColor};">${pct === null ? '—' : pct.toFixed(0) + '%'}</span>
            </div>
          </td>
          <td class="num"><strong>${fmtInt(r.accompLHs)}</strong> <span class="muted">/ ${fmtInt(r.targetLHs)}</span></td>
          <td class="no-print"><button class="btn btn-sm btn-outline btn-mcd-drill" data-mprov="${esc(r.province)}" data-mmcd="${esc(r.mcd)}">View LHs</button></td>
        </tr>
      `;
    }).join('') : '<tr><td colspan="9" style="text-align:center;padding:24px;" class="muted">No matching municipalities.</td></tr>';

    const tfootHtml = filtered.length ? `
      <tr>
        <td colspan="3">TOTAL (${fmtInt(filtered.length)} Municipalities)</td>
        <td class="num">${fmtMetric(totTarget, metric)}</td>
        <td class="num">${fmtMetric(totAccomp, metric)}</td>
        <td class="num">${fmtMetric(totBal, metric)}</td>
        <td class="num">${totPct === null ? '—' : totPct.toFixed(1) + '%'}</td>
        <td class="num">${fmtInt(totAccLHs)} / ${fmtInt(totTgtLHs)}</td>
        <td class="no-print"></td>
      </tr>
    ` : '';

    tbl.innerHTML = `
      <thead>
        <tr>
          <th style="width:42px;">#</th>
          ${colDefs.map(cd => buildExcelTh(
            cd,
            state.colFilters.mcd[cd.key] instanceof Set,
            { col: cd.sortCol, active: curSortCol === cd.sortCol, icon: sortIcon(cd.sortCol) }
          )).join('')}
          <th class="no-print" style="width:94px;">
            ${activeColCount > 0
              ? `<button type="button" id="mcdColFilterClear" class="xf-clear-th-btn" title="Clear ${activeColCount} active column filter(s)">Clear (${activeColCount})</button>`
              : 'Details'}
          </th>
        </tr>
      </thead>
      <tbody>${tbodyHtml}</tbody>
      ${tfootHtml ? `<tfoot>${tfootHtml}</tfoot>` : ''}
    `;

    // Bind header sort clicks (ignore clicks on filter dropdown trigger)
    $$('#tblMunicipalitySummary th.sortable').forEach(th => {
      th.addEventListener('click', (e) => {
        if (e.target.closest('.xf-trigger')) return;
        const col = th.dataset.sort;
        const [prevCol, prevDir] = (state.nepFilters.mcdSort || 'accomp_desc').split('_');
        const nextDir = (prevCol === col && prevDir === 'desc') ? 'asc' : (prevCol === col && prevDir === 'asc' ? 'desc' : (col === 'mcd' ? 'asc' : 'desc'));
        state.nepFilters.mcdSort = `${col}_${nextDir}`;
        renderMunicipalityTable(state._lastMcdRows || rows, state.nepFilters.metric);
      });
    });

    // Bind Excel-style column filter dropdown triggers
    $$('#tblMunicipalitySummary .xf-trigger').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const def = colDefs.find(c => c.key === btn.dataset.xfCol);
        if (!def) return;
        openExcelColFilterPopover(btn, {
          colDef: def,
          allRows: searchBase,
          filterMap: state.colFilters.mcd,
          colDefs,
          onApply: () => renderMunicipalityTable(state._lastMcdRows || rows, state.nepFilters.metric)
        });
      });
    });

    const btnClr = $('#mcdColFilterClear');
    if (btnClr) btnClr.addEventListener('click', () => {
      state.colFilters.mcd = {};
      renderMunicipalityTable(state._lastMcdRows || rows, state.nepFilters.metric);
    });

    $$('#tblMunicipalitySummary .btn-mcd-drill').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openMunicipalityDrill(btn.dataset.mprov, btn.dataset.mmcd);
      });
    });

    paginateRenderedTable('#tblMunicipalitySummary', 10, [5, 10, 25, 50, 5000]);
  }

  const CONSO_COL_DEFS = [
    { key: 'lhid', label: 'LHID', getVal: r => r.lhid },
    { key: 'province', label: 'Province', getVal: r => r.province },
    { key: 'mcd', label: 'Municipality', getVal: r => r.mcd },
    { key: 'barangay', label: 'Barangay', getVal: r => r.barangay },
    { key: 'lo', label: 'Landowner', getVal: r => r.lo },
    { key: 'moa', label: 'MOA', getVal: r => r.moa },
    { key: 'area', label: 'Area (Has.)', num: true, getVal: r => fmtArea(r.area) },
    { key: 'marpo', label: 'MARPO', getVal: r => r.marpo },
    { key: 'program', label: 'Program', getVal: r => r.program },
    { key: 'milestone', label: 'Milestone', getVal: r => r.milestone },
    { key: 'date', label: 'Date', getVal: r => r.date ? fmtDateDisplay(r.date) : '' },
    { key: 'remarks', label: 'Remarks', getVal: r => r.remarks }
  ];

  function renderConsoLedger(conso) {
    const q = state.nepFilters.search.trim().toLowerCase();
    const searchBase = q ? conso.filter(r =>
      `${r.lhid} ${r.title} ${r.lo} ${r.province} ${r.mcd} ${r.barangay} ${r.marpo} ${r.milestone} ${r.program} ${r.remarks}`.toLowerCase().includes(q)
    ) : conso;
    const filtered = applyExcelColFilters(searchBase, state.colFilters.conso, CONSO_COL_DEFS);
    const activeColCount = Object.keys(state.colFilters.conso).length;

    state._lastConsoFiltered = filtered;
    const total = filtered.length;
    const ps = state.nepFilters.pageSize;
    const maxPage = Math.max(1, Math.ceil(total / ps));
    if (state.nepFilters.page > maxPage) state.nepFilters.page = maxPage;
    const start = (state.nepFilters.page - 1) * ps;
    const slice = filtered.slice(start, start + ps);

    const metaEl = $('#consoLedgerMeta');
    metaEl.innerHTML = `Showing ${total ? start + 1 : 0}–${Math.min(start + ps, total)} of ${fmtInt(total)} landholdings (${fmtArea(filtered.reduce((s, r) => s + r.area, 0))} Has)${activeColCount ? ` <button type="button" class="xf-clear-chip" id="btnClearConsoCols">Clear ${activeColCount} Column Filter${activeColCount > 1 ? 's' : ''} &times;</button>` : ''}`;
    if ($('#btnClearConsoCols')) {
      $('#btnClearConsoCols').addEventListener('click', () => {
        state.colFilters.conso = {};
        state.nepFilters.page = 1;
        renderConsoLedger(conso);
      });
    }

    const tbl = $('#tblConsoLedger');
    tbl.classList.add('excel-filter-table');
    tbl.innerHTML = `
      <thead>
        <tr>
          ${CONSO_COL_DEFS.map(cd => buildExcelTh(cd, state.colFilters.conso[cd.key] instanceof Set)).join('')}
        </tr>
      </thead>
      <tbody>
        ${slice.length ? slice.map(r => `
          <tr>
            <td><code>${esc(r.lhid)}</code></td>
            <td>${esc(r.province)}</td>
            <td>${esc(r.mcd)}</td>
            <td>${esc(r.barangay)}</td>
            <td>${esc(r.lo || '—')}</td>
            <td>${esc(r.moa || '—')}</td>
            <td class="num">${fmtArea(r.area)}</td>
            <td>${r.marpo ? esc(r.marpo) : '<span class="muted">Unassigned</span>'}</td>
            <td>${esc(r.program || '—')}</td>
            <td>${r.milestone ? `<span class="badge badge-green">${esc(r.milestone)}</span>` : '<span class="badge badge-slate">Blank</span>'}</td>
            <td style="white-space:nowrap;">${fmtDateDisplay(r.date)}</td>
            <td style="min-width:180px;max-width:280px;font-size:11.8px;">${r.remarks ? esc(r.remarks) : '<span class="muted">—</span>'}</td>
          </tr>
        `).join('') : '<tr><td colspan="12" style="text-align:center;padding:24px;" class="muted">No matching Conso records.</td></tr>'}
      </tbody>
    `;

    $$('#tblConsoLedger .xf-trigger').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const def = CONSO_COL_DEFS.find(c => c.key === btn.dataset.xfCol);
        if (!def) return;
        openExcelColFilterPopover(btn, {
          colDef: def,
          allRows: searchBase,
          filterMap: state.colFilters.conso,
          colDefs: CONSO_COL_DEFS,
          onApply: () => { state.nepFilters.page = 1; renderConsoLedger(conso); }
        });
      });
    });

    renderPagination(
      '#consoPagination',
      state.nepFilters.page,
      maxPage,
      total,
      state.nepFilters.pageSize,
      (p) => { state.nepFilters.page = p; renderConsoLedger(conso); },
      (sz) => { state.nepFilters.pageSize = sz; state.nepFilters.page = 1; renderConsoLedger(conso); }
    );
  }

  // ==================== TAB 2: OPTOOL BALANCE ====================
  function toggleOptCodeSelection(code) {
    const idx = state.optFilters.codes.indexOf(code);
    if (idx >= 0) state.optFilters.codes.splice(idx, 1);
    else state.optFilters.codes.push(code);
    state.optFilters.codes.sort((a, b) => codeRank(a) - codeRank(b));
    state.optFilters.page = 1;
    renderOptCodeMultiList();
    renderOptoolTab();
  }

  function renderOptCodeMultiList() {
    const listEl = $('#optCodeList');
    const trigEl = $('#optCodeTrigger');
    const trigText = $('#optCodeTriggerText');
    const infoEl = $('#optCodeCountInfo');
    if (!listEl) return;

    const selected = state.optFilters.codes;
    if (selected.length === 0) {
      trigText.textContent = 'All Codes';
      trigEl.classList.remove('has-selection');
      trigEl.title = 'All Codes';
      infoEl.textContent = 'All codes shown';
    } else if (selected.length <= 3) {
      trigText.textContent = selected.join(', ');
      trigEl.classList.add('has-selection');
      trigEl.title = 'Selected: ' + selected.join(', ');
      infoEl.textContent = `${selected.length} code${selected.length > 1 ? 's' : ''} selected`;
    } else {
      trigText.textContent = `${selected.length} codes selected`;
      trigEl.classList.add('has-selection');
      trigEl.title = 'Selected: ' + selected.join(', ');
      infoEl.textContent = `${selected.length} codes selected`;
    }

    const q = ($('#optCodeSearch') ? $('#optCodeSearch').value : '').trim().toLowerCase();
    const counts = {};
    for (const r of state.optool) counts[r.hCode] = (counts[r.hCode] || 0) + 1;
    const allCodes = state._allOptCodes || [];
    const visible = q ? allCodes.filter(c => {
      const desc = (CODE_DESCRIPTIONS[c] || '').toLowerCase();
      return c.toLowerCase().includes(q) || desc.includes(q);
    }) : allCodes;

    listEl.innerHTML = visible.length ? visible.map(c => {
      const checked = selected.includes(c);
      const color = STAGE_META[codeStage(c)].color;
      const desc = CODE_DESCRIPTIONS[c] || c;
      return `
        <label class="ms-option ${checked ? 'checked' : ''}" data-code="${esc(c)}">
          <input type="checkbox" value="${esc(c)}" ${checked ? 'checked' : ''} />
          <span class="code-pill" style="background:${color};">${esc(c)}</span>
          <span class="ms-opt-desc" title="${esc(desc)}">${esc(desc)}</span>
          <span class="ms-opt-count">${fmtInt(counts[c] || 0)}</span>
        </label>
      `;
    }).join('') : '<div class="muted" style="padding:12px;text-align:center;">No matching codes</div>';

    listEl.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener('change', () => toggleOptCodeSelection(cb.value));
    });
  }

  function getFilteredOptool() {
    const f = state.optFilters;
    return state.optool.filter(r => {
      if (f.province !== 'ALL' && r.province !== f.province) return false;
      if (f.mcd !== 'ALL' && r.mcd !== f.mcd) return false;
      if (f.stage !== 'ALL' && codeStage(r.hCode) !== f.stage) return false;
      if (f.codes.length > 0 && !f.codes.includes(r.hCode)) return false;
      if (f.prob !== 'ALL' && String(r.problematic) !== f.prob) return false;
      if (f.year !== 'ALL' && (r.hDate || '').slice(0, 4) !== f.year) return false;
      if (f.targetYear !== 'ALL' && (r.targetYear || '(BLANK)') !== f.targetYear) return false;
      return true;
    });
  }

  function optVal(r, metric) {
    if (metric === 'carpable') return r.carpable;
    if (metric === 'totalArea') return r.totalArea;
    return 1;
  }

  function renderOptoolTab() {
    const f = state.optFilters;
    const metric = f.metric;
    const rows = getFilteredOptool();

    const totalLHs = rows.length;
    const totArea = rows.reduce((s, r) => s + r.totalArea, 0);
    const compArea = rows.reduce((s, r) => s + r.computedArea, 0);
    const carpArea = rows.reduce((s, r) => s + r.carpable, 0);
    const nonCarpArea = rows.reduce((s, r) => s + r.nonCarpable, 0);
    const probCount = rows.filter(r => r.problematic === 1).length;
    const workCount = totalLHs - probCount;
    const multiCount = rows.filter(r => r.statusCount > 1).length;
    const quickWins = rows.filter(r => r.hRank >= codeRank('10')).length;

    let highestCodeRec = null;
    let latestDateOverall = '';
    for (const r of rows) {
      if (r.hRank >= 0 && (!highestCodeRec || r.hRank > highestCodeRec.hRank || (r.hRank === highestCodeRec.hRank && r.hDate > highestCodeRec.hDate))) {
        highestCodeRec = r;
      }
      if (r.hDate && r.hDate > latestDateOverall) latestDateOverall = r.hDate;
    }

    const workPct = totalLHs ? (workCount / totalLHs) * 100 : 0;

    $('#optKpiGrid').innerHTML = `
      <div class="kpi-card" style="--kpi-accent:#14532d;">
        <div class="kpi-label">Total Optool Balance</div>
        <div class="kpi-value">${fmtInt(totalLHs)} <span style="font-size:13px;font-weight:600;color:#64748b;">LHs</span></div>
        <div class="kpi-sub">${fmtInt(quickWins)} LHs at Codes 10–15 (Near Completion)</div>
      </div>
      <div class="kpi-card" style="--kpi-accent:#0d9488;">
        <div class="kpi-label">Area per Title / Computed</div>
        <div class="kpi-value">${fmtAreaShort(totArea)} <span style="font-size:13px;font-weight:600;color:#64748b;">Has</span></div>
        <div class="kpi-sub">Computed Area: ${fmtAreaShort(compArea)} Has</div>
      </div>
      <div class="kpi-card" style="--kpi-accent:#15803d;">
        <div class="kpi-label">CARPable Area</div>
        <div class="kpi-value">${fmtAreaShort(carpArea)} <span style="font-size:13px;font-weight:600;color:#64748b;">Has</span></div>
        <div class="kpi-sub">Non-CARPable: ${fmtAreaShort(nonCarpArea)} Has</div>
      </div>
      <div class="kpi-card" style="--kpi-accent:#d97706;">
        <div class="kpi-label">Workable vs. Problematic</div>
        <div class="kpi-value">${fmtInt(workCount)} <span style="font-size:13px;font-weight:600;color:#64748b;">/ ${fmtInt(probCount)}</span></div>
        <div class="kpi-bar">
          <div class="kpi-bar-fill" style="width:${workPct}%;background:#15803d;border-radius:6px 0 0 6px;"></div>
          <div class="kpi-bar-fill" style="width:${100 - workPct}%;background:#dc2626;border-radius:0 6px 6px 0;"></div>
        </div>
        <div class="kpi-sub">${workPct.toFixed(1)}% Workable • ${(100 - workPct).toFixed(1)}% Problematic</div>
      </div>
      <div class="kpi-card" style="--kpi-accent:#2563eb;">
        <div class="kpi-label">Highest Code &amp; Latest Date</div>
        <div class="kpi-value">${highestCodeRec ? esc(highestCodeRec.hCode) : '—'}</div>
        <div class="kpi-sub">Highest Code Date: ${highestCodeRec ? fmtDateDisplay(highestCodeRec.hDate) : '—'} • Max Date: ${fmtDateDisplay(latestDateOverall)}</div>
      </div>
    `;

    $('#optDedupeBadge').innerHTML = `
      <span class="badge badge-green">Downloaded from OpTool as of November 28, 2026</span>
      <span class="badge badge-blue">${fmtInt(multiCount)} multi-status LHs resolved to Highest Code</span>
    `;

    // Stage Pipeline Strip
    const stages = Object.keys(STAGE_META);
    $('#optStageBar').innerHTML = stages.map(st => {
      const subset = rows.filter(r => codeStage(r.hCode) === st);
      const val = subset.reduce((s, r) => s + optVal(r, metric), 0);
      const stCarp = subset.reduce((s, r) => s + r.carpable, 0);
      const stTotal = subset.reduce((s, r) => s + r.totalArea, 0);
      const share = totalLHs ? (subset.length / totalLHs) * 100 : 0;
      const meta = STAGE_META[st];
      const active = f.stage === st ? 'active' : '';
      return `
        <div class="stage-card ${active}" style="--stage-color:${meta.color};" data-stage="${esc(st)}">
          <div class="stage-name">${esc(st)}</div>
          <div class="stage-codes">Codes: ${esc(meta.codes)}</div>
          <div class="stage-val">${fmtMetric(val, metric)}</div>
          <div class="stage-meta">${fmtInt(subset.length)} LHs (${share.toFixed(1)}%)</div>
          <div class="stage-area">
            <span>CARPable: <strong>${fmtAreaShort(stCarp)} Has</strong></span>
            <span>Area per Title: <strong>${fmtAreaShort(stTotal)} Has</strong></span>
          </div>
        </div>
      `;
    }).join('');
    $$('#optStageBar .stage-card').forEach(el => {
      el.addEventListener('click', () => {
        const st = el.dataset.stage;
        state.optFilters.stage = state.optFilters.stage === st ? 'ALL' : st;
        $('#optStageFilter').value = state.optFilters.stage;
        state.optFilters.page = 1;
        renderOptoolTab();
      });
    });

    // Summary per Province
    const provMap = new Map();
    for (const r of rows) {
      if (!provMap.has(r.province)) {
        provMap.set(r.province, {
          province: r.province,
          lhs: 0, totalArea: 0, computedArea: 0, carpable: 0, nonCarpable: 0,
          workable: 0, problematic: 0,
          highestCode: '', highestRank: -1, highestCodeDate: '', latestDate: ''
        });
      }
      const p = provMap.get(r.province);
      p.lhs++;
      p.totalArea += r.totalArea;
      p.computedArea += r.computedArea;
      p.carpable += r.carpable;
      p.nonCarpable += r.nonCarpable;
      if (r.problematic === 1) p.problematic++; else p.workable++;
      if (r.hRank > p.highestRank || (r.hRank === p.highestRank && r.hDate > p.highestCodeDate)) {
        p.highestRank = r.hRank;
        p.highestCode = r.hCode;
        p.highestCodeDate = r.hDate;
      }
      if (r.hDate && r.hDate > p.latestDate) p.latestDate = r.hDate;
    }
    const provSummary = Array.from(provMap.values()).sort((a, b) => b.lhs - a.lhs);
    state._lastOptProvSummary = provSummary;
    renderOptProvince(provSummary, totalLHs, metric);

    // Summary per Municipality (with Current Status & Target Year breakdown)
    const mcdMap = new Map();
    const tyMap = new Map();
    const allStageNames = Object.keys(STAGE_META);
    for (const r of rows) {
      const mcdName = r.mcd || '(UNSPECIFIED MUNICIPALITY)';
      const provName = r.province || 'UNSPECIFIED';
      const ty = r.targetYear || '(BLANK)';
      const st = codeStage(r.hCode);
      const val = optVal(r, metric);
      const mKey = `${provName}||${mcdName}`;
      if (!mcdMap.has(mKey)) {
        mcdMap.set(mKey, {
          key: mKey, province: provName, mcd: mcdName,
          lhs: 0, totalArea: 0, computedArea: 0, carpable: 0, nonCarpable: 0,
          workable: 0, problematic: 0,
          highestCode: '', highestRank: -1, highestCodeDate: '', latestDate: '',
          byStage: {}, byCode: {}, byTargetYear: {}, byTargetYearMetric: {}
        });
      }
      const m = mcdMap.get(mKey);
      m.lhs++;
      m.totalArea += r.totalArea;
      m.computedArea += r.computedArea;
      m.carpable += r.carpable;
      m.nonCarpable += r.nonCarpable;
      if (r.problematic === 1) m.problematic++; else m.workable++;
      m.byStage[st] = (m.byStage[st] || 0) + val;
      m.byCode[r.hCode] = (m.byCode[r.hCode] || 0) + 1;
      m.byTargetYear[ty] = (m.byTargetYear[ty] || 0) + 1;
      m.byTargetYearMetric[ty] = (m.byTargetYearMetric[ty] || 0) + val;
      if (r.hRank > m.highestRank || (r.hRank === m.highestRank && r.hDate > m.highestCodeDate)) {
        m.highestRank = r.hRank;
        m.highestCode = r.hCode;
        m.highestCodeDate = r.hDate;
      }
      if (r.hDate && r.hDate > m.latestDate) m.latestDate = r.hDate;

      if (!tyMap.has(ty)) {
        tyMap.set(ty, {
          targetYear: ty,
          lhs: 0, totalArea: 0, carpable: 0, nonCarpable: 0,
          workable: 0, problematic: 0,
          highestCode: '', highestRank: -1, latestDate: '',
          mcds: new Set(), byStage: {}, byCode: {}
        });
      }
      const tObj = tyMap.get(ty);
      tObj.lhs++;
      tObj.totalArea += r.totalArea;
      tObj.carpable += r.carpable;
      tObj.nonCarpable += r.nonCarpable;
      if (r.problematic === 1) tObj.problematic++; else tObj.workable++;
      if (mcdName) tObj.mcds.add(mcdName);
      tObj.byStage[st] = (tObj.byStage[st] || 0) + val;
      tObj.byCode[r.hCode] = (tObj.byCode[r.hCode] || 0) + 1;
      if (r.hRank > tObj.highestRank) {
        tObj.highestRank = r.hRank;
        tObj.highestCode = r.hCode;
      }
      if (r.hDate && r.hDate > tObj.latestDate) tObj.latestDate = r.hDate;
    }

    const optMcdSummary = Array.from(mcdMap.values()).sort((a, b) => b.lhs - a.lhs || b.carpable - a.carpable);
    const optTySummary = Array.from(tyMap.values()).sort((a, b) => {
      if (a.targetYear === '(BLANK)') return 1;
      if (b.targetYear === '(BLANK)') return -1;
      return b.targetYear.localeCompare(a.targetYear, undefined, { numeric: true });
    });
    state._lastOptMcdSummary = optMcdSummary;
    state._lastOptTySummary = optTySummary;
    renderOptMcdSection(optMcdSummary, optTySummary, allStageNames, totalLHs, metric);

    // Summary per Current Status (Highest Code & Date)
    const stMap = new Map();
    const provCols = Array.from(new Set(rows.map(r => r.province))).sort();
    for (const r of rows) {
      const k = r.hCode;
      if (!stMap.has(k)) {
        stMap.set(k, {
          code: k,
          rank: r.hRank,
          desc: CODE_DESCRIPTIONS[k] || k,
          stage: codeStage(k),
          lhs: 0, totalArea: 0, carpable: 0, workable: 0, problematic: 0,
          earliestDate: '', latestDate: '',
          byProv: {}
        });
      }
      const s = stMap.get(k);
      s.lhs++;
      s.totalArea += r.totalArea;
      s.carpable += r.carpable;
      if (r.problematic === 1) s.problematic++; else s.workable++;
      if (r.hDate) {
        if (!s.earliestDate || r.hDate < s.earliestDate) s.earliestDate = r.hDate;
        if (!s.latestDate || r.hDate > s.latestDate) s.latestDate = r.hDate;
      }
      s.byProv[r.province] = (s.byProv[r.province] || 0) + (metric === 'lhs' ? 1 : metric === 'carpable' ? r.carpable : r.totalArea);
    }
    const statusSummary = Array.from(stMap.values()).sort((a, b) => a.rank - b.rank);
    state._lastOptStatusSummary = statusSummary;
    renderOptStatusChart(statusSummary, totalLHs, metric);
    renderOptStatusTable(statusSummary, provCols, totalLHs, metric);
    renderOptLedger(rows);
  }

  function renderOptProvince(provSummary, totalLHs, metric) {
    const box = $('#chartOptProvince');
    const getV = (p) => metric === 'carpable' ? p.carpable : metric === 'totalArea' ? p.totalArea : p.lhs;
    const maxV = Math.max(1, ...provSummary.map(getV));

    const legend = `
      <div class="chart-legend">
        <span class="legend-item"><span class="legend-swatch" style="background:#15803d;"></span>Workable LHs</span>
        <span class="legend-item"><span class="legend-swatch" style="background:#dc2626;"></span>Problematic LHs</span>
      </div>
    `;

    box.innerHTML = legend + `<div class="hbar-list">
      ${provSummary.map(p => {
        const val = getV(p);
        const totalPctW = (val / maxV) * 100;
        const wFrac = p.lhs ? (p.workable / p.lhs) : 0;
        const sel = state.optFilters.province === p.province ? 'selected' : '';
        return `
          <div class="hbar-row ${sel}" data-prov="${esc(p.province)}">
            <div class="hbar-label">${esc(p.province)}<small>Max Code: ${esc(p.highestCode || '—')} (${fmtDateDisplay(p.highestCodeDate)})</small></div>
            <div class="hbar-track">
              <div class="hbar-fill seg-left" style="width:${totalPctW * wFrac}%;background:#15803d;"></div>
              <div class="hbar-fill seg-right" style="width:${totalPctW * (1 - wFrac)}%;background:#dc2626;"></div>
            </div>
            <div class="hbar-val">
              ${fmtMetric(val, metric)}
              <small>${totalLHs ? ((p.lhs / totalLHs) * 100).toFixed(1) : '0.0'}% share</small>
            </div>
          </div>
        `;
      }).join('')}
    </div>`;

    $$('#chartOptProvince .hbar-row').forEach((el, idx) => {
      const p = provSummary[idx];
      bindTooltip(el, `<strong>${esc(p.province)}</strong><br>LHs: ${fmtInt(p.lhs)} (${fmtInt(p.workable)} Workable / ${fmtInt(p.problematic)} Prob.)<br>CARPable: ${fmtArea(p.carpable)} Has<br>Highest Code: <strong>${esc(p.highestCode)}</strong> (${fmtDateDisplay(p.highestCodeDate)})<br>Latest Activity: ${fmtDateDisplay(p.latestDate)}`);
      el.addEventListener('click', () => {
        state.optFilters.province = state.optFilters.province === p.province ? 'ALL' : p.province;
        $('#optProvFilter').value = state.optFilters.province;
        populateOptMcd();
        state.optFilters.page = 1;
        renderOptoolTab();
      });
    });

    const sumTot = provSummary.reduce((s, p) => s + p.totalArea, 0);
    const sumComp = provSummary.reduce((s, p) => s + p.computedArea, 0);
    const sumCarp = provSummary.reduce((s, p) => s + p.carpable, 0);
    const sumNon = provSummary.reduce((s, p) => s + p.nonCarpable, 0);
    const sumWork = provSummary.reduce((s, p) => s + p.workable, 0);
    const sumProb = provSummary.reduce((s, p) => s + p.problematic, 0);
    let maxP = null, maxD = '';
    for (const p of provSummary) {
      if (!maxP || p.highestRank > maxP.highestRank || (p.highestRank === maxP.highestRank && p.highestCodeDate > maxP.highestCodeDate)) maxP = p;
      if (p.latestDate > maxD) maxD = p.latestDate;
    }

    $('#tblOptProvince').innerHTML = `
      <thead>
        <tr>
          <th>Province</th>
          <th class="num">LHs</th>
          <th class="num">%</th>
          <th class="num">Area per Title</th>
          <th class="num">Computed</th>
          <th class="num">CARPable</th>
          <th class="num">Non-CARP</th>
          <th class="num">Workable</th>
          <th class="num">Problematic</th>
          <th>Highest Code</th>
          <th>Latest Date</th>
        </tr>
      </thead>
      <tbody>
        ${provSummary.map(p => `
          <tr class="clickable ${state.optFilters.province === p.province ? 'row-selected' : ''}" data-prov="${esc(p.province)}">
            <td><strong>${esc(p.province)}</strong></td>
            <td class="num"><strong>${fmtInt(p.lhs)}</strong></td>
            <td class="num">${totalLHs ? ((p.lhs / totalLHs) * 100).toFixed(1) + '%' : '—'}</td>
            <td class="num">${fmtAreaShort(p.totalArea)}</td>
            <td class="num">${fmtAreaShort(p.computedArea)}</td>
            <td class="num"><strong>${fmtAreaShort(p.carpable)}</strong></td>
            <td class="num">${fmtAreaShort(p.nonCarpable)}</td>
            <td class="num"><span class="badge badge-green">${fmtInt(p.workable)}</span></td>
            <td class="num"><span class="badge badge-red">${fmtInt(p.problematic)}</span></td>
            <td><span class="code-pill" style="background:${STAGE_META[codeStage(p.highestCode)].color};">${esc(p.highestCode || '—')}</span></td>
            <td style="white-space:nowrap;">${fmtDateDisplay(p.latestDate)}</td>
          </tr>
        `).join('')}
      </tbody>
      <tfoot>
        <tr>
          <td>REGION VIII TOTAL</td>
          <td class="num">${fmtInt(totalLHs)}</td>
          <td class="num">100.0%</td>
          <td class="num">${fmtAreaShort(sumTot)}</td>
          <td class="num">${fmtAreaShort(sumComp)}</td>
          <td class="num">${fmtAreaShort(sumCarp)}</td>
          <td class="num">${fmtAreaShort(sumNon)}</td>
          <td class="num">${fmtInt(sumWork)}</td>
          <td class="num">${fmtInt(sumProb)}</td>
          <td>${maxP ? esc(maxP.highestCode) : '—'}</td>
          <td>${fmtDateDisplay(maxD)}</td>
        </tr>
      </tfoot>
    `;

    $$('#tblOptProvince tbody tr').forEach(tr => {
      tr.addEventListener('click', () => {
        const prov = tr.dataset.prov;
        state.optFilters.province = state.optFilters.province === prov ? 'ALL' : prov;
        $('#optProvFilter').value = state.optFilters.province;
        populateOptMcd();
        state.optFilters.page = 1;
        renderOptoolTab();
      });
    });
  }

  function renderOptMcdSection(mcdSummary, tySummary, allStageNames, totalLHs, metric) {
    const chartBox = $('#chartOptMcd');
    const tbl = $('#tblOptMcd');
    if (!tbl || !chartBox) return;

    const f = state.optFilters;
    const view = f.mcdView || 'status';
    const q = (f.mcdSearch || '').trim().toLowerCase();
    const getV = (o) => metric === 'carpable' ? o.carpable : metric === 'totalArea' ? o.totalArea : o.lhs;
    const fmtMV = (v) => metric === 'lhs' ? fmtInt(v) : fmtAreaShort(v);

    const searchMcds = q
      ? mcdSummary.filter(m => `${m.mcd} ${m.province} ${Object.keys(m.byTargetYear).join(' ')} ${Object.keys(m.byCode).join(' ')}`.toLowerCase().includes(q))
      : mcdSummary;
    const searchTys = q
      ? tySummary.filter(t => `${t.targetYear} ${Array.from(t.mcds).join(' ')}`.toLowerCase().includes(q))
      : tySummary;

    const topCodesSummary = (byCodeObj) => {
      return Object.entries(byCodeObj)
        .sort((a, b) => b[1] - a[1] || codeRank(b[0]) - codeRank(a[0]))
        .slice(0, 4)
        .map(([c, cnt]) => {
          const stColor = STAGE_META[codeStage(c)].color;
          return `<span class="opt-mini-pill" title="${esc(c + ': ' + (CODE_DESCRIPTIONS[c] || c))}"><span class="code-pill" style="background:${stColor};padding:0 4px;font-size:9.5px;">${esc(c)}</span>${fmtInt(cnt)}</span>`;
        }).join('');
    };
    const tyBadgesHtml = (byTyObj) => {
      return Object.entries(byTyObj)
        .sort((a, b) => {
          if (a[0] === '(BLANK)') return 1;
          if (b[0] === '(BLANK)') return -1;
          return b[0].localeCompare(a[0], undefined, { numeric: true });
        })
        .map(([ty, cnt]) => `<span class="opt-ty-pill ${ty === '(BLANK)' ? 'is-blank' : ''}">${esc(ty)}: <strong>${fmtInt(cnt)}</strong></span>`)
        .join('');
    };

    // Chart Rendering
    if (view === 'targetYear') {
      const maxV = Math.max(1, ...searchTys.map(getV));
      chartBox.innerHTML = `
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-swatch" style="background:#15803d;"></span>Workable LHs</span>
          <span class="legend-item"><span class="legend-swatch" style="background:#dc2626;"></span>Problematic LHs</span>
          <span class="muted" style="margin-left:auto;font-size:11.5px;">Click any Target Year bar or row to filter</span>
        </div>
        <div class="hbar-list">
          ${searchTys.length ? searchTys.map(t => {
            const val = getV(t);
            const totalPctW = (val / maxV) * 100;
            const wFrac = t.lhs ? (t.workable / t.lhs) : 0;
            const sel = f.targetYear === t.targetYear ? 'selected' : '';
            return `
              <div class="hbar-row ${sel}" data-ty="${esc(t.targetYear)}">
                <div class="hbar-label"><strong>${t.targetYear === '(BLANK)' ? 'Blank Target Year' : 'Target Year ' + esc(t.targetYear)}</strong><small>${fmtInt(t.mcds.size)} Municipalities • Max Code: ${esc(t.highestCode || '—')}</small></div>
                <div class="hbar-track">
                  <div class="hbar-fill seg-left" style="width:${totalPctW * wFrac}%;background:#15803d;"></div>
                  <div class="hbar-fill seg-right" style="width:${totalPctW * (1 - wFrac)}%;background:#dc2626;"></div>
                </div>
                <div class="hbar-val">${fmtMetric(val, metric)}<small>${fmtInt(t.lhs)} LHs (${totalLHs ? ((t.lhs / totalLHs) * 100).toFixed(1) : '0.0'}%)</small></div>
              </div>
            `;
          }).join('') : '<div class="muted" style="padding:18px;text-align:center;">No Target Year records match current filters.</div>'}
        </div>
      `;
      $$('#chartOptMcd .hbar-row[data-ty]').forEach((el, idx) => {
        const t = searchTys[idx];
        bindTooltip(el, `<strong>Target Year: ${esc(t.targetYear)}</strong><br>LHs: ${fmtInt(t.lhs)} (${fmtInt(t.workable)} Workable / ${fmtInt(t.problematic)} Prob.)<br>CARPable: ${fmtArea(t.carpable)} Has<br>Municipalities: ${fmtInt(t.mcds.size)}`);
        el.addEventListener('click', () => {
          state.optFilters.targetYear = state.optFilters.targetYear === t.targetYear ? 'ALL' : t.targetYear;
          if ($('#optTargetYearFilter')) $('#optTargetYearFilter').value = state.optFilters.targetYear;
          state.optFilters.page = 1;
          renderOptoolTab();
        });
      });
    } else {
      const chartRows = f.province !== 'ALL' ? searchMcds : searchMcds.slice(0, 15);
      const maxV = Math.max(1, ...chartRows.map(getV));
      chartBox.innerHTML = `
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-swatch" style="background:#15803d;"></span>Workable LHs</span>
          <span class="legend-item"><span class="legend-swatch" style="background:#dc2626;"></span>Problematic LHs</span>
          <span class="muted" style="margin-left:auto;font-size:11.5px;">${f.province !== 'ALL' ? `All ${fmtInt(chartRows.length)} Municipalities in ${esc(f.province)}` : `Top ${fmtInt(chartRows.length)} of ${fmtInt(searchMcds.length)} Municipalities`} • Click bar to filter</span>
        </div>
        <div class="hbar-list">
          ${chartRows.length ? chartRows.map(m => {
            const val = getV(m);
            const totalPctW = (val / maxV) * 100;
            const wFrac = m.lhs ? (m.workable / m.lhs) : 0;
            const sel = f.mcd === m.mcd ? 'selected' : '';
            return `
              <div class="hbar-row ${sel}" data-mcd="${esc(m.mcd)}" data-prov="${esc(m.province)}">
                <div class="hbar-label" title="${esc(m.mcd + ' (' + m.province + ')')}"><strong>${esc(m.mcd)}</strong><small>${esc(m.province)} • Max: ${esc(m.highestCode || '—')}</small></div>
                <div class="hbar-track">
                  <div class="hbar-fill seg-left" style="width:${totalPctW * wFrac}%;background:#15803d;"></div>
                  <div class="hbar-fill seg-right" style="width:${totalPctW * (1 - wFrac)}%;background:#dc2626;"></div>
                </div>
                <div class="hbar-val">${fmtMetric(val, metric)}<small>${fmtInt(m.lhs)} LHs • ${fmtAreaShort(m.carpable)} Has</small></div>
              </div>
            `;
          }).join('') : '<div class="muted" style="padding:18px;text-align:center;">No municipalities match current filters.</div>'}
        </div>
      `;
      $$('#chartOptMcd .hbar-row[data-mcd]').forEach((el, idx) => {
        const m = chartRows[idx];
        bindTooltip(el, `<strong>${esc(m.mcd)}</strong> (${esc(m.province)})<br>LHs: ${fmtInt(m.lhs)} (${fmtInt(m.workable)} Workable / ${fmtInt(m.problematic)} Prob.)<br>CARPable: ${fmtArea(m.carpable)} Has<br>Highest Code: <strong>${esc(m.highestCode)}</strong> (${fmtDateDisplay(m.highestCodeDate)})`);
        el.addEventListener('click', () => {
          state.optFilters.mcd = state.optFilters.mcd === m.mcd ? 'ALL' : m.mcd;
          if ($('#optMcdFilter')) $('#optMcdFilter').value = state.optFilters.mcd;
          state.optFilters.page = 1;
          renderOptoolTab();
        });
      });
    }

    // Table Rendering across 4 Views
    tbl.classList.remove('excel-filter-table');
    if (view === 'targetYear') {
      const sumTot = searchTys.reduce((s, t) => s + t.totalArea, 0);
      const sumCarp = searchTys.reduce((s, t) => s + t.carpable, 0);
      const sumWork = searchTys.reduce((s, t) => s + t.workable, 0);
      const sumProb = searchTys.reduce((s, t) => s + t.problematic, 0);
      const sumLhs = searchTys.reduce((s, t) => s + t.lhs, 0);

      tbl.innerHTML = `
        <thead>
          <tr>
            <th>Target Year</th>
            <th class="num">LHs</th>
            <th class="num">% Share</th>
            <th class="num">Area per Title</th>
            <th class="num">CARPable (Has.)</th>
            <th class="num">Workable</th>
            <th class="num">Problematic</th>
            <th class="num">Municipalities</th>
            <th>Top Status Codes (Highest Code)</th>
            <th>Highest Code</th>
            <th>Latest Date</th>
          </tr>
        </thead>
        <tbody>
          ${searchTys.length ? searchTys.map(t => `
            <tr class="clickable ${f.targetYear === t.targetYear ? 'row-selected' : ''}" data-ty="${esc(t.targetYear)}">
              <td><strong>${t.targetYear === '(BLANK)' ? '<span class="muted">(Blank)</span>' : esc(t.targetYear)}</strong></td>
              <td class="num"><strong>${fmtInt(t.lhs)}</strong></td>
              <td class="num">${totalLHs ? ((t.lhs / totalLHs) * 100).toFixed(1) + '%' : '—'}</td>
              <td class="num">${fmtAreaShort(t.totalArea)}</td>
              <td class="num"><strong>${fmtAreaShort(t.carpable)}</strong></td>
              <td class="num"><span class="badge badge-green">${fmtInt(t.workable)}</span></td>
              <td class="num"><span class="badge badge-red">${fmtInt(t.problematic)}</span></td>
              <td class="num">${fmtInt(t.mcds.size)}</td>
              <td><div class="opt-mini-pills">${topCodesSummary(t.byCode)}</div></td>
              <td><span class="code-pill" style="background:${STAGE_META[codeStage(t.highestCode)].color};">${esc(t.highestCode || '—')}</span></td>
              <td style="white-space:nowrap;">${fmtDateDisplay(t.latestDate)}</td>
            </tr>
          `).join('') : '<tr><td colspan="11" style="text-align:center;padding:20px;" class="muted">No matching Target Year data.</td></tr>'}
        </tbody>
        ${searchTys.length ? `
        <tfoot>
          <tr>
            <td>TOTAL (${fmtInt(searchTys.length)} Target Years)</td>
            <td class="num">${fmtInt(sumLhs)}</td>
            <td class="num">${totalLHs ? ((sumLhs / totalLHs) * 100).toFixed(1) + '%' : '—'}</td>
            <td class="num">${fmtAreaShort(sumTot)}</td>
            <td class="num">${fmtAreaShort(sumCarp)}</td>
            <td class="num">${fmtInt(sumWork)}</td>
            <td class="num">${fmtInt(sumProb)}</td>
            <td></td>
            <td colspan="3"></td>
          </tr>
        </tfoot>` : ''}
      `;
      $$('#tblOptMcd tbody tr[data-ty]').forEach(tr => {
        tr.addEventListener('click', () => {
          state.optFilters.targetYear = state.optFilters.targetYear === tr.dataset.ty ? 'ALL' : tr.dataset.ty;
          if ($('#optTargetYearFilter')) $('#optTargetYearFilter').value = state.optFilters.targetYear;
          state.optFilters.page = 1;
          renderOptoolTab();
        });
      });
    } else if (view === 'stageMatrix') {
      const colTotals = {};
      allStageNames.forEach(st => { colTotals[st] = searchMcds.reduce((acc, m) => acc + (m.byStage[st] || 0), 0); });
      const grand = Object.values(colTotals).reduce((a, b) => a + b, 0);

      tbl.innerHTML = `
        <thead>
          <tr>
            <th>#</th>
            <th>Province</th>
            <th>Municipality</th>
            ${allStageNames.map(st => `<th class="num">${esc(st)}</th>`).join('')}
            <th class="num">Total (${metric === 'lhs' ? 'LHs' : 'Has'})</th>
            <th class="num">Workable / Prob.</th>
          </tr>
        </thead>
        <tbody>
          ${searchMcds.length ? searchMcds.map((m, idx) => {
            const rowTot = getV(m);
            return `
              <tr class="clickable ${f.mcd === m.mcd ? 'row-selected' : ''}" data-mcd="${esc(m.mcd)}">
                <td>${idx + 1}</td>
                <td>${esc(m.province)}</td>
                <td><strong>${esc(m.mcd)}</strong></td>
                ${allStageNames.map(st => `<td class="num">${m.byStage[st] ? fmtMV(m.byStage[st]) : '<span class="muted">—</span>'}</td>`).join('')}
                <td class="num"><strong>${fmtMV(rowTot)}</strong></td>
                <td class="num"><span class="badge badge-green">${fmtInt(m.workable)}</span> / <span class="badge badge-red">${fmtInt(m.problematic)}</span></td>
              </tr>
            `;
          }).join('') : `<tr><td colspan="${allStageNames.length + 5}" style="text-align:center;padding:20px;" class="muted">No matching municipalities.</td></tr>`}
        </tbody>
        ${searchMcds.length ? `
        <tfoot>
          <tr>
            <td colspan="3">TOTAL (${fmtInt(searchMcds.length)} Municipalities)</td>
            ${allStageNames.map(st => `<td class="num">${fmtMV(colTotals[st])}</td>`).join('')}
            <td class="num">${fmtMV(grand)}</td>
            <td></td>
          </tr>
        </tfoot>` : ''}
      `;
    } else if (view === 'mcdTargetYear') {
      const tyCols = tySummary.map(t => t.targetYear);
      const colTotals = {};
      tyCols.forEach(ty => { colTotals[ty] = searchMcds.reduce((acc, m) => acc + (m.byTargetYearMetric[ty] || 0), 0); });
      const grand = Object.values(colTotals).reduce((a, b) => a + b, 0);

      tbl.innerHTML = `
        <thead>
          <tr>
            <th>#</th>
            <th>Province</th>
            <th>Municipality</th>
            ${tyCols.map(ty => `<th class="num">${ty === '(BLANK)' ? 'Blank Year' : esc(ty)}</th>`).join('')}
            <th class="num">Total (${metric === 'lhs' ? 'LHs' : 'Has'})</th>
            <th>Highest Code</th>
          </tr>
        </thead>
        <tbody>
          ${searchMcds.length ? searchMcds.map((m, idx) => `
            <tr class="clickable ${f.mcd === m.mcd ? 'row-selected' : ''}" data-mcd="${esc(m.mcd)}">
              <td>${idx + 1}</td>
              <td>${esc(m.province)}</td>
              <td><strong>${esc(m.mcd)}</strong></td>
              ${tyCols.map(ty => `<td class="num">${m.byTargetYearMetric[ty] ? fmtMV(m.byTargetYearMetric[ty]) : '<span class="muted">—</span>'}</td>`).join('')}
              <td class="num"><strong>${fmtMV(getV(m))}</strong></td>
              <td><span class="code-pill" style="background:${STAGE_META[codeStage(m.highestCode)].color};">${esc(m.highestCode || '—')}</span></td>
            </tr>
          `).join('') : `<tr><td colspan="${tyCols.length + 5}" style="text-align:center;padding:20px;" class="muted">No matching municipalities.</td></tr>`}
        </tbody>
        ${searchMcds.length ? `
        <tfoot>
          <tr>
            <td colspan="3">TOTAL (${fmtInt(searchMcds.length)} Municipalities)</td>
            ${tyCols.map(ty => `<td class="num">${fmtMV(colTotals[ty])}</td>`).join('')}
            <td class="num">${fmtMV(grand)}</td>
            <td></td>
          </tr>
        </tfoot>` : ''}
      `;
    } else {
      // Default View: Municipality + Status + Target Year
      const optMcdColDefs = [
        { key: 'province', label: 'Province', getVal: m => m.province },
        { key: 'mcd', label: 'Municipality', getVal: m => m.mcd },
        { key: 'lhs', label: 'LHs', num: true, getVal: m => fmtInt(m.lhs) },
        { key: 'carpable', label: 'CARPable (Has.)', num: true, getVal: m => fmtAreaShort(m.carpable) },
        { key: 'work', label: 'Workable', num: true, getVal: m => fmtInt(m.workable) },
        { key: 'prob', label: 'Problematic', num: true, getVal: m => fmtInt(m.problematic) },
        { key: 'codes', label: 'Current Status (Top Codes)', getVals: m => Object.keys(m.byCode) },
        { key: 'targetYears', label: 'Target Year(s)', getVals: m => Object.keys(m.byTargetYear) },
        { key: 'hCode', label: 'Highest Code', getVal: m => m.highestCode, sortVals: (a, b) => codeRank(a) - codeRank(b) }
      ];
      const filteredMcds = applyExcelColFilters(searchMcds, state.colFilters.optMcd, optMcdColDefs);
      const sumLhs = filteredMcds.reduce((s, m) => s + m.lhs, 0);
      const sumCarp = filteredMcds.reduce((s, m) => s + m.carpable, 0);
      const sumWork = filteredMcds.reduce((s, m) => s + m.workable, 0);
      const sumProb = filteredMcds.reduce((s, m) => s + m.problematic, 0);
      const activeColCount = Object.keys(state.colFilters.optMcd).length;

      tbl.classList.add('excel-filter-table');
      tbl.innerHTML = `
        <thead>
          <tr>
            <th style="width:38px;">#</th>
            ${optMcdColDefs.map(cd => buildExcelTh(cd, state.colFilters.optMcd[cd.key] instanceof Set)).join('')}
            <th>
              ${activeColCount > 0
                ? `<button type="button" id="optMcdColClear" class="xf-clear-th-btn">Clear (${activeColCount})</button>`
                : 'Latest Date'}
            </th>
          </tr>
        </thead>
        <tbody>
          ${filteredMcds.length ? filteredMcds.map((m, idx) => `
            <tr class="clickable ${f.mcd === m.mcd ? 'row-selected' : ''}" data-mcd="${esc(m.mcd)}">
              <td>${idx + 1}</td>
              <td>${esc(m.province)}</td>
              <td><strong>${esc(m.mcd)}</strong></td>
              <td class="num"><strong>${fmtInt(m.lhs)}</strong></td>
              <td class="num"><strong>${fmtAreaShort(m.carpable)}</strong></td>
              <td class="num"><span class="badge badge-green">${fmtInt(m.workable)}</span></td>
              <td class="num"><span class="badge badge-red">${fmtInt(m.problematic)}</span></td>
              <td><div class="opt-mini-pills">${topCodesSummary(m.byCode)}</div></td>
              <td><div class="opt-mini-pills">${tyBadgesHtml(m.byTargetYear)}</div></td>
              <td><span class="code-pill" style="background:${STAGE_META[codeStage(m.highestCode)].color};">${esc(m.highestCode || '—')}</span></td>
              <td style="white-space:nowrap;">${fmtDateDisplay(m.latestDate)}</td>
            </tr>
          `).join('') : '<tr><td colspan="11" style="text-align:center;padding:22px;" class="muted">No matching municipalities.</td></tr>'}
        </tbody>
        ${filteredMcds.length ? `
        <tfoot>
          <tr>
            <td colspan="3">TOTAL (${fmtInt(filteredMcds.length)} Municipalities)</td>
            <td class="num">${fmtInt(sumLhs)}</td>
            <td class="num">${fmtAreaShort(sumCarp)}</td>
            <td class="num">${fmtInt(sumWork)}</td>
            <td class="num">${fmtInt(sumProb)}</td>
            <td colspan="4"></td>
          </tr>
        </tfoot>` : ''}
      `;

      $$('#tblOptMcd .xf-trigger').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const def = optMcdColDefs.find(c => c.key === btn.dataset.xfCol);
          if (!def) return;
          openExcelColFilterPopover(btn, {
            colDef: def,
            allRows: searchMcds,
            filterMap: state.colFilters.optMcd,
            colDefs: optMcdColDefs,
            onApply: () => renderOptMcdSection(mcdSummary, tySummary, allStageNames, totalLHs, metric)
          });
        });
      });
      const btnClr = $('#optMcdColClear');
      if (btnClr) {
        btnClr.addEventListener('click', () => {
          state.colFilters.optMcd = {};
          renderOptMcdSection(mcdSummary, tySummary, allStageNames, totalLHs, metric);
        });
      }
    }

    if (view !== 'targetYear') {
      $$('#tblOptMcd tbody tr[data-mcd]').forEach(tr => {
        tr.addEventListener('click', () => {
          const mcd = tr.dataset.mcd;
          state.optFilters.mcd = state.optFilters.mcd === mcd ? 'ALL' : mcd;
          if ($('#optMcdFilter')) $('#optMcdFilter').value = state.optFilters.mcd;
          state.optFilters.page = 1;
          renderOptoolTab();
        });
      });
    }

    paginateRenderedTable('#tblOptMcd', 10, [10, 25, 50, 5000]);
  }

  function renderOptStatusChart(statusSummary, totalLHs, metric) {
    const box = $('#chartOptStatus');
    const getV = (s) => metric === 'carpable' ? s.carpable : metric === 'totalArea' ? s.totalArea : s.lhs;
    const maxV = Math.max(1, ...statusSummary.map(getV));

    box.innerHTML = `<div class="hbar-list">
      ${statusSummary.map(s => {
        const v = getV(s);
        const w = (v / maxV) * 100;
        const color = STAGE_META[s.stage].color;
        const sel = state.optFilters.codes.includes(s.code) ? 'selected' : '';
        return `
          <div class="hbar-row ${sel}" data-code="${esc(s.code)}">
            <div class="hbar-label" title="${esc(s.code + ' — ' + s.desc)}">
              <span class="code-pill" style="background:${color};margin-right:6px;">${esc(s.code)}</span>${esc(s.desc)}
            </div>
            <div class="hbar-track">
              <div class="hbar-fill" style="width:${w}%;background:${color};"></div>
            </div>
            <div class="hbar-val">
              ${fmtMetric(v, metric)}
              <small>${totalLHs ? ((s.lhs / totalLHs) * 100).toFixed(1) : '0.0'}% • Latest: ${s.latestDate ? s.latestDate.slice(0, 10) : '—'}</small>
            </div>
          </div>
        `;
      }).join('')}
    </div>`;

    $$('#chartOptStatus .hbar-row').forEach((el, idx) => {
      const s = statusSummary[idx];
      bindTooltip(el, `<strong>Code ${esc(s.code)}</strong> (${esc(s.stage)})<br>${esc(s.desc)}<br>LHs: ${fmtInt(s.lhs)} (${fmtInt(s.workable)} Workable / ${fmtInt(s.problematic)} Prob.)<br>CARPable Area: ${fmtArea(s.carpable)} Has<br>Date Range: ${fmtDateDisplay(s.earliestDate)} – ${fmtDateDisplay(s.latestDate)}`);
      el.addEventListener('click', () => toggleOptCodeSelection(s.code));
    });
  }

  function renderOptStatusTable(statusSummary, provCols, totalLHs, metric) {
    const tbl = $('#tblOptStatus');
    if (state.optFilters.statusView === 'crosstab') {
      const colTotals = {};
      provCols.forEach(p => { colTotals[p] = statusSummary.reduce((acc, s) => acc + (s.byProv[p] || 0), 0); });
      const grand = Object.values(colTotals).reduce((a, b) => a + b, 0);

      tbl.innerHTML = `
        <thead>
          <tr>
            <th>Highest Code</th>
            <th>Description</th>
            ${provCols.map(p => `<th class="num">${esc(p)}</th>`).join('')}
            <th class="num">Total</th>
            <th>Latest Date</th>
          </tr>
        </thead>
        <tbody>
          ${statusSummary.map(s => {
            const rowTot = provCols.reduce((acc, p) => acc + (s.byProv[p] || 0), 0);
            return `
              <tr class="clickable ${state.optFilters.codes.includes(s.code) ? 'row-selected' : ''}" data-code="${esc(s.code)}">
                <td><span class="code-pill" style="background:${STAGE_META[s.stage].color};">${esc(s.code)}</span></td>
                <td>${esc(s.desc)}</td>
                ${provCols.map(p => `<td class="num">${s.byProv[p] ? (metric === 'lhs' ? fmtInt(s.byProv[p]) : fmtAreaShort(s.byProv[p])) : '<span class="muted">—</span>'}</td>`).join('')}
                <td class="num"><strong>${metric === 'lhs' ? fmtInt(rowTot) : fmtAreaShort(rowTot)}</strong></td>
                <td style="white-space:nowrap;">${fmtDateDisplay(s.latestDate)}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="2">TOTAL</td>
            ${provCols.map(p => `<td class="num">${metric === 'lhs' ? fmtInt(colTotals[p]) : fmtAreaShort(colTotals[p])}</td>`).join('')}
            <td class="num">${metric === 'lhs' ? fmtInt(grand) : fmtAreaShort(grand)}</td>
            <td></td>
          </tr>
        </tfoot>
      `;
    } else {
      const sumTot = statusSummary.reduce((a, s) => a + s.totalArea, 0);
      const sumCarp = statusSummary.reduce((a, s) => a + s.carpable, 0);
      const sumWork = statusSummary.reduce((a, s) => a + s.workable, 0);
      const sumProb = statusSummary.reduce((a, s) => a + s.problematic, 0);

      tbl.innerHTML = `
        <thead>
          <tr>
            <th>Highest Code</th>
            <th>Current Status Description</th>
            <th>LAD Stage</th>
            <th class="num">No. of LHs</th>
            <th class="num">% Share</th>
            <th class="num">Area per Title (Has.)</th>
            <th class="num">CARPable (Has.)</th>
            <th class="num">Workable</th>
            <th class="num">Problematic</th>
            <th>Earliest Date</th>
            <th>Latest Date</th>
          </tr>
        </thead>
        <tbody>
          ${statusSummary.map(s => `
            <tr class="clickable ${state.optFilters.codes.includes(s.code) ? 'row-selected' : ''}" data-code="${esc(s.code)}">
              <td><span class="code-pill" style="background:${STAGE_META[s.stage].color};">${esc(s.code)}</span></td>
              <td>${esc(s.desc)}</td>
              <td><span class="badge badge-slate">${esc(s.stage)}</span></td>
              <td class="num"><strong>${fmtInt(s.lhs)}</strong></td>
              <td class="num">${totalLHs ? ((s.lhs / totalLHs) * 100).toFixed(1) + '%' : '—'}</td>
              <td class="num">${fmtAreaShort(s.totalArea)}</td>
              <td class="num"><strong>${fmtAreaShort(s.carpable)}</strong></td>
              <td class="num">${fmtInt(s.workable)}</td>
              <td class="num">${fmtInt(s.problematic)}</td>
              <td style="white-space:nowrap;">${fmtDateDisplay(s.earliestDate)}</td>
              <td style="white-space:nowrap;"><strong>${fmtDateDisplay(s.latestDate)}</strong></td>
            </tr>
          `).join('')}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="3">TOTAL (${statusSummary.length} Status Codes)</td>
            <td class="num">${fmtInt(totalLHs)}</td>
            <td class="num">100.0%</td>
            <td class="num">${fmtAreaShort(sumTot)}</td>
            <td class="num">${fmtAreaShort(sumCarp)}</td>
            <td class="num">${fmtInt(sumWork)}</td>
            <td class="num">${fmtInt(sumProb)}</td>
            <td></td>
            <td></td>
          </tr>
        </tfoot>
      `;
    }

    $$('#tblOptStatus tbody tr').forEach(tr => {
      tr.addEventListener('click', () => toggleOptCodeSelection(tr.dataset.code));
    });

    paginateRenderedTable('#tblOptStatus', 10, [5, 10, 15, 25, 50, 5000]);
  }

  const OPT_COL_DEFS = [
    { key: 'lhid', label: 'LHID', getVal: r => r.lhid },
    { key: 'province', label: 'Province', getVal: r => r.province },
    { key: 'mcd', label: 'Municipality', getVal: r => r.mcd },
    { key: 'lo', label: 'Landowner', getVal: r => r.lo },
    { key: 'moa', label: 'MOA', getVal: r => r.moa },
    { key: 'targetYear', label: 'Target Year', getVal: r => r.targetYear || '' },
    { key: 'carpable', label: 'CARPable (Has.)', num: true, getVal: r => fmtArea(r.carpable) },
    { key: 'work', label: 'Workability', getVal: r => r.problematic === 1 ? 'Problematic' : 'Workable' },
    { key: 'raw', label: 'Raw CurrentStatus', getVal: r => r.rawStatus },
    { key: 'hCode', label: 'Highest Code', getVal: r => r.hCode, sortVals: (a, b) => codeRank(a) - codeRank(b) },
    { key: 'hDate', label: 'Highest Code Date', getVal: r => r.hDate ? fmtDateDisplay(r.hDate) : '' },
    { key: 'desc', label: 'Status Description', getVal: r => CODE_DESCRIPTIONS[r.hCode] || r.hCode }
  ];

  function renderOptLedger(rows) {
    const q = state.optFilters.search.trim().toLowerCase();
    const searchBase = q ? rows.filter(r =>
      `${r.lhid} ${r.title} ${r.lo} ${r.province} ${r.mcd} ${r.barangay} ${r.targetYear} ${r.hCode} ${r.rawStatus} ${r.moa}`.toLowerCase().includes(q)
    ) : rows;
    const filtered = applyExcelColFilters(searchBase, state.colFilters.opt, OPT_COL_DEFS);
    const activeColCount = Object.keys(state.colFilters.opt).length;
    state._lastOptFiltered = filtered;

    const total = filtered.length;
    const ps = state.optFilters.pageSize;
    const maxPage = Math.max(1, Math.ceil(total / ps));
    if (state.optFilters.page > maxPage) state.optFilters.page = maxPage;
    const start = (state.optFilters.page - 1) * ps;
    const slice = filtered.slice(start, start + ps);

    $('#optLedgerMeta').innerHTML = `Showing ${total ? start + 1 : 0}–${Math.min(start + ps, total)} of ${fmtInt(total)} landholdings (${fmtArea(filtered.reduce((s, r) => s + r.carpable, 0))} CARPable Has)${activeColCount ? ` <button type="button" class="xf-clear-chip" id="btnClearOptCols">Clear ${activeColCount} Column Filter${activeColCount > 1 ? 's' : ''} &times;</button>` : ''}`;
    if ($('#btnClearOptCols')) {
      $('#btnClearOptCols').addEventListener('click', () => {
        state.colFilters.opt = {};
        state.optFilters.page = 1;
        renderOptLedger(rows);
      });
    }

    const tbl = $('#tblOptLedger');
    tbl.classList.add('excel-filter-table');
    tbl.innerHTML = `
      <thead>
        <tr>
          ${OPT_COL_DEFS.map(cd => buildExcelTh(cd, state.colFilters.opt[cd.key] instanceof Set)).join('')}
        </tr>
      </thead>
      <tbody>
        ${slice.length ? slice.map(r => {
          const stColor = STAGE_META[codeStage(r.hCode)].color;
          return `
            <tr>
              <td><code>${esc(r.lhid)}</code></td>
              <td>${esc(r.province)}</td>
              <td>${esc(r.mcd)}</td>
              <td>${esc(r.lo || '—')}</td>
              <td>${esc(r.moa || '—')}</td>
              <td>${r.targetYear ? `<span class="opt-ty-pill">${esc(r.targetYear)}</span>` : '<span class="muted">—</span>'}</td>
              <td class="num">${fmtArea(r.carpable)}</td>
              <td>${r.problematic === 1 ? '<span class="badge badge-red">Problematic</span>' : '<span class="badge badge-green">Workable</span>'}</td>
              <td style="max-width:210px;font-size:11.5px;color:#475569;">
                ${esc(r.rawStatus || '—')}
                ${r.statusCount > 1 ? `<span class="badge badge-blue" style="margin-left:4px;">${r.statusCount} entries</span>` : ''}
              </td>
              <td><span class="code-pill" style="background:${stColor};">${esc(r.hCode)}</span></td>
              <td style="white-space:nowrap;"><strong>${fmtDateDisplay(r.hDate)}</strong></td>
              <td style="max-width:240px;font-size:11.8px;">${esc(CODE_DESCRIPTIONS[r.hCode] || r.hCode)}</td>
            </tr>
          `;
        }).join('') : '<tr><td colspan="12" style="text-align:center;padding:24px;" class="muted">No matching Optool Balance records.</td></tr>'}
      </tbody>
    `;

    $$('#tblOptLedger .xf-trigger').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const def = OPT_COL_DEFS.find(c => c.key === btn.dataset.xfCol);
        if (!def) return;
        openExcelColFilterPopover(btn, {
          colDef: def,
          allRows: searchBase,
          filterMap: state.colFilters.opt,
          colDefs: OPT_COL_DEFS,
          onApply: () => { state.optFilters.page = 1; renderOptLedger(rows); }
        });
      });
    });

    renderPagination(
      '#optPagination',
      state.optFilters.page,
      maxPage,
      total,
      state.optFilters.pageSize,
      (p) => { state.optFilters.page = p; renderOptLedger(rows); },
      (sz) => { state.optFilters.pageSize = sz; state.optFilters.page = 1; renderOptLedger(rows); }
    );
  }

  function renderPagination(containerSels, page, maxPage, total, pageSize, onPage, onPageSize, customSizeOptions) {
    const sels = Array.isArray(containerSels) ? containerSels : [containerSels];
    const start = total ? (page - 1) * pageSize + 1 : 0;
    const end = Math.min(page * pageSize, total);

    // Build compact numbered page list with ellipsis
    const pages = [];
    if (maxPage <= 7) {
      for (let i = 1; i <= maxPage; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push('...');
      const lo = Math.max(2, page - 1);
      const hi = Math.min(maxPage - 1, page + 1);
      for (let i = lo; i <= hi; i++) pages.push(i);
      if (page < maxPage - 2) pages.push('...');
      pages.push(maxPage);
    }

    const sizeOptions = customSizeOptions || [10, 25, 50, 100, 250, 5000];
    const html = `
      <div class="page-left">
        <span>Showing <strong>${fmtInt(start)}–${fmtInt(end)}</strong> of <strong>${fmtInt(total)}</strong> rows (Page <strong>${page}</strong> of <strong>${maxPage}</strong>)</span>
        <label class="page-size-wrap">
          <span>Rows:</span>
          <select class="page-size-select">
            ${sizeOptions.map(sz => `<option value="${sz}" ${pageSize === sz ? 'selected' : ''}>${sz >= 5000 ? 'All' : sz}</option>`).join('')}
          </select>
        </label>
      </div>
      <div class="page-btns">
        <button class="page-num-btn" data-go="1" ${page <= 1 ? 'disabled' : ''} title="First page">&laquo;</button>
        <button class="page-num-btn" data-go="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Prev</button>
        ${pages.map(p => p === '...'
          ? '<span class="page-ellipsis">&hellip;</span>'
          : `<button class="page-num-btn ${p === page ? 'active' : ''}" data-go="${p}">${p}</button>`
        ).join('')}
        <button class="page-num-btn" data-go="${page + 1}" ${page >= maxPage ? 'disabled' : ''}>Next</button>
        <button class="page-num-btn" data-go="${maxPage}" ${page >= maxPage ? 'disabled' : ''} title="Last page">&raquo;</button>
      </div>
    `;

    sels.forEach(sel => {
      const el = typeof sel === 'string' ? $(sel) : sel;
      if (!el) return;
      el.innerHTML = html;
      el.querySelectorAll('button[data-go]').forEach(b => {
        b.addEventListener('click', () => {
          const p = parseInt(b.dataset.go, 10);
          if (p >= 1 && p <= maxPage && p !== page) onPage(p);
        });
      });
      const selEl = el.querySelector('.page-size-select');
      if (selEl && onPageSize) {
        selEl.addEventListener('change', (e) => onPageSize(parseInt(e.target.value, 10) || 10));
      }
    });
  }

  function paginateRenderedTable(tableSel, defaultSize, sizeOptions) {
    const tbl = $(tableSel);
    if (!tbl) return;
    const rows = Array.from(tbl.querySelectorAll('tbody > tr'));
    const total = rows.length;
    if (!state.tablePages[tableSel]) {
      state.tablePages[tableSel] = { page: 1, pageSize: defaultSize || 10 };
    }
    const tp = state.tablePages[tableSel];
    const maxPage = Math.max(1, Math.ceil(total / tp.pageSize));
    if (tp.page > maxPage) tp.page = maxPage;

    const start = (tp.page - 1) * tp.pageSize;
    const end = start + tp.pageSize;
    rows.forEach((tr, idx) => {
      tr.style.display = (idx >= start && idx < end) ? '' : 'none';
    });

    const wrap = tbl.closest('.table-wrap') || tbl;
    const pagerId = 'pager_' + tableSel.replace(/[^a-zA-Z0-9]/g, '');
    let pager = document.getElementById(pagerId);
    if (!pager) {
      pager = document.createElement('div');
      pager.id = pagerId;
      pager.className = 'pagination-bar no-print';
      wrap.insertAdjacentElement('afterend', pager);
    }

    renderPagination(
      [pager],
      tp.page,
      maxPage,
      total,
      tp.pageSize,
      (p) => { tp.page = p; paginateRenderedTable(tableSel, defaultSize, sizeOptions); },
      (sz) => { tp.pageSize = sz; tp.page = 1; paginateRenderedTable(tableSel, defaultSize, sizeOptions); },
      sizeOptions || [5, 10, 25, 50, 5000]
    );
  }

  // ==================== TAB 3: PINCs (PROBLEMS, ISSUES & CONCERNS) ====================
  function getFilteredPincs() {
    const f = state.pincsFilters;
    return state.pincs.filter(r => {
      if (f.province !== 'ALL' && r.province !== f.province) return false;
      if (f.milestone !== 'ALL' && r.milestone !== f.milestone) return false;
      if (f.agency !== 'ALL' && r.agencies !== f.agency) return false;
      if (f.status === 'WITH_ACTION' && !r.actionsTaken) return false;
      if (f.status === 'PENDING' && r.actionsTaken) return false;
      return true;
    });
  }

  function renderPincsTab() {
    populatePincsDropdowns();
    const f = state.pincsFilters;
    const rows = getFilteredPincs();

    const totalIssues = rows.length;
    const totalLHs = rows.reduce((s, r) => s + r.lhs, 0);
    const totalArea = rows.reduce((s, r) => s + r.area, 0);
    const withAction = rows.filter(r => Boolean(r.actionsTaken)).length;
    const actionPct = totalIssues ? (withAction / totalIssues) * 100 : 0;

    if ($('#pillPincsCount')) $('#pillPincsCount').textContent = fmtInt(state.pincs.length);

    $('#pincsKpiGrid').innerHTML = `
      <div class="kpi-hero kpi-hero-red">
        <div class="kpi-hero-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        </div>
        <div class="kpi-hero-meta">
          <div class="kpi-hero-label">Total PINCs Reported</div>
          <div class="kpi-hero-sub">Across 6 Provincial PINCs Tabs</div>
          <div class="kpi-hero-val">${fmtInt(totalIssues)}</div>
        </div>
      </div>

      <div class="kpi-hero kpi-hero-orange">
        <div class="kpi-hero-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
        </div>
        <div class="kpi-hero-meta">
          <div class="kpi-hero-label">Affected Landholdings</div>
          <div class="kpi-hero-sub">No. of LHs with PINCs</div>
          <div class="kpi-hero-val">${fmtInt(totalLHs)} LHs</div>
        </div>
      </div>

      <div class="kpi-hero kpi-hero-blue">
        <div class="kpi-hero-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        </div>
        <div class="kpi-hero-meta">
          <div class="kpi-hero-label">Affected Area</div>
          <div class="kpi-hero-sub">Total Hectares Impacted</div>
          <div class="kpi-hero-val">${fmtAreaShort(totalArea)} Has</div>
        </div>
      </div>

      <div class="kpi-hero kpi-hero-green">
        <div class="kpi-hero-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        </div>
        <div class="kpi-hero-meta">
          <div class="kpi-hero-label">With Actions Taken</div>
          <div class="kpi-hero-sub">${actionPct.toFixed(1)}% Addressed • ${fmtInt(totalIssues - withAction)} Pending</div>
          <div class="kpi-hero-val">${fmtInt(withAction)} / ${fmtInt(totalIssues)}</div>
        </div>
      </div>
    `;

    // 6 Provincial PINCs Status Cards
    $('#pincsProvinceStrip').innerHTML = PINCS_TABS.map(t => {
      const pRows = state.pincs.filter(r => r.province === t.province);
      const pLhs = pRows.reduce((s, r) => s + r.lhs, 0);
      const pArea = pRows.reduce((s, r) => s + r.area, 0);
      const isSelected = f.province === t.province;
      const tabUrl = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit#gid=${t.gid}`;
      return `
        <div class="prov-tile ${isSelected ? 'active' : ''} ${pRows.length === 0 ? 'empty' : ''}" data-pincs-prov="${esc(t.province)}">
          <div class="prov-name">${esc(PROVINCE_DISPLAY[t.province] || t.province)}</div>
          <div class="prov-stat">${fmtInt(pRows.length)} <span style="font-size:12px;font-weight:600;color:#64748b;">PINCs</span></div>
          <div class="prov-meta">${pRows.length ? `${fmtInt(pLhs)} LHs • ${fmtAreaShort(pArea)} Has` : 'No entries encoded yet'}</div>
          <a class="pincs-open-tab no-print" href="${tabUrl}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">Open ${esc(t.sheet)} &rarr;</a>
        </div>
      `;
    }).join('');

    $$('#pincsProvinceStrip .prov-tile').forEach(el => {
      el.addEventListener('click', () => {
        const p = el.dataset.pincsProv;
        state.pincsFilters.province = state.pincsFilters.province === p ? 'ALL' : p;
        $('#pincsProvFilter').value = state.pincsFilters.province;
        renderPincsTab();
      });
    });

    // Chart: By Milestone
    const mileBox = $('#chartPincsMilestone');
    const mileCounts = new Map();
    for (const r of rows) {
      const k = r.milestone || '(UNSPECIFIED)';
      if (!mileCounts.has(k)) mileCounts.set(k, { label: k, count: 0, lhs: 0, area: 0 });
      const it = mileCounts.get(k);
      it.count++; it.lhs += r.lhs; it.area += r.area;
    }
    const mileList = Array.from(mileCounts.values()).sort((a, b) => b.count - a.count || b.area - a.area);
    if (!mileList.length) {
      mileBox.innerHTML = '<div class="muted" style="padding:36px 12px;text-align:center;">No PINCs encoded in the provincial <code>Pincs(...)</code> tabs yet.</div>';
    } else {
      const maxC = Math.max(1, ...mileList.map(x => x.count));
      mileBox.innerHTML = `<div class="hbar-list">${mileList.map(m => `
        <div class="hbar-row ${f.milestone === m.label ? 'selected' : ''}" data-pmile="${esc(m.label)}">
          <div class="hbar-label" title="${esc(m.label)}">${esc(m.label)}</div>
          <div class="hbar-track"><div class="hbar-fill" style="width:${(m.count / maxC) * 100}%;background:#dc2626;"></div></div>
          <div class="hbar-val">${fmtInt(m.count)} PINCs<small>${fmtInt(m.lhs)} LHs • ${fmtAreaShort(m.area)} Has</small></div>
        </div>
      `).join('')}</div>`;
      $$('#chartPincsMilestone .hbar-row').forEach(el => {
        el.addEventListener('click', () => {
          const m = el.dataset.pmile;
          if (m === '(UNSPECIFIED)') return;
          state.pincsFilters.milestone = state.pincsFilters.milestone === m ? 'ALL' : m;
          $('#pincsMileFilter').value = state.pincsFilters.milestone;
          renderPincsTab();
        });
      });
    }

    // Chart: By Agency Concerned
    const agBox = $('#chartPincsAgency');
    const agCounts = new Map();
    for (const r of rows) {
      const k = r.agencies || '(UNSPECIFIED)';
      if (!agCounts.has(k)) agCounts.set(k, { label: k, count: 0, lhs: 0, area: 0 });
      const it = agCounts.get(k);
      it.count++; it.lhs += r.lhs; it.area += r.area;
    }
    const agList = Array.from(agCounts.values()).sort((a, b) => b.count - a.count || b.area - a.area);
    if (!agList.length) {
      agBox.innerHTML = '<div class="muted" style="padding:36px 12px;text-align:center;">Agencies Concerned (e.g., DENR, LBP, ROD, LGU) will appear here automatically once encoded.</div>';
    } else {
      const maxA = Math.max(1, ...agList.map(x => x.count));
      agBox.innerHTML = `<div class="hbar-list">${agList.map(a => `
        <div class="hbar-row ${f.agency === a.label ? 'selected' : ''}" data-pagency="${esc(a.label)}">
          <div class="hbar-label" title="${esc(a.label)}">${esc(a.label)}</div>
          <div class="hbar-track"><div class="hbar-fill" style="width:${(a.count / maxA) * 100}%;background:#d97706;"></div></div>
          <div class="hbar-val">${fmtInt(a.count)} PINCs<small>${fmtInt(a.lhs)} LHs • ${fmtAreaShort(a.area)} Has</small></div>
        </div>
      `).join('')}</div>`;
      $$('#chartPincsAgency .hbar-row').forEach(el => {
        el.addEventListener('click', () => {
          const a = el.dataset.pagency;
          if (a === '(UNSPECIFIED)') return;
          state.pincsFilters.agency = state.pincsFilters.agency === a ? 'ALL' : a;
          $('#pincsAgencyFilter').value = state.pincsFilters.agency;
          renderPincsTab();
        });
      });
    }

    renderPincsTable(rows);
  }

  function renderPincsTable(rows) {
    const q = state.pincsFilters.search.trim().toLowerCase();
    const filtered = q ? rows.filter(r =>
      `${r.province} ${r.milestone} ${r.issue} ${r.agencies} ${r.recommended} ${r.actionsTaken}`.toLowerCase().includes(q)
    ) : rows;
    state._lastPincsFiltered = filtered;

    const sumLhs = filtered.reduce((s, r) => s + r.lhs, 0);
    const sumArea = filtered.reduce((s, r) => s + r.area, 0);
    $('#pincsTableMeta').textContent = `Showing ${fmtInt(filtered.length)} PINCs • ${fmtInt(sumLhs)} affected LHs • ${fmtArea(sumArea)} Has (live from all 6 provincial Pincs tabs).`;

    $('#tblPincsRegister').innerHTML = `
      <thead>
        <tr>
          <th>Province</th>
          <th>Milestone</th>
          <th>PINCs Encountered</th>
          <th class="num">No. of LHs</th>
          <th class="num">Area (Has.)</th>
          <th>Agencies Concerned</th>
          <th>Recommended Action</th>
          <th>Actions Taken</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${filtered.length ? filtered.map(r => `
          <tr>
            <td><strong>${esc(PROVINCE_DISPLAY[r.province] || r.province)}</strong></td>
            <td>${r.milestone ? `<span class="badge badge-blue">${esc(r.milestone)}</span>` : '<span class="muted">—</span>'}</td>
            <td style="min-width:200px;">${esc(r.issue || '—')}</td>
            <td class="num">${fmtInt(r.lhs)}</td>
            <td class="num">${fmtArea(r.area)}</td>
            <td>${esc(r.agencies || '—')}</td>
            <td style="min-width:180px;">${esc(r.recommended || '—')}</td>
            <td style="min-width:180px;">${esc(r.actionsTaken || '—')}</td>
            <td>${r.actionsTaken ? '<span class="badge badge-green">Action Taken</span>' : '<span class="badge badge-amber">Pending</span>'}</td>
          </tr>
        `).join('') : `<tr><td colspan="9" style="text-align:center;padding:28px;" class="muted">No PINCs records found yet. Encode issues in any provincial <code>Pincs(...)</code> tab in Google Sheets, then click <strong>Sync Sheets</strong> or refresh (<code>F5</code>).</td></tr>`}
      </tbody>
      ${filtered.length ? `
      <tfoot>
        <tr>
          <td colspan="3">TOTAL (${fmtInt(filtered.length)} PINCs)</td>
          <td class="num">${fmtInt(sumLhs)}</td>
          <td class="num">${fmtArea(sumArea)}</td>
          <td colspan="4"></td>
        </tr>
      </tfoot>` : ''}
    `;

    paginateRenderedTable('#tblPincsRegister', 10, [5, 10, 25, 50, 5000]);
  }

  // ==================== TAB 4: EXECUTIVE BRIEF ====================
  function renderExecutiveBrief() {
    $('#execDateLine').textContent = `NEP Target vs. Accomplishment: January – November 21, 2026 • Optool Balance: Downloaded from OpTool as of November 28, 2026 • Synced: ${new Date(state.meta.syncedAt).toLocaleString()}`;

    const consoAccompAll = state.conso.filter(isAccomplished);
    const consoArea = consoAccompAll.reduce((s, r) => s + r.area, 0);
    const nepArea = state.nep.reduce((s, r) => s + r.targetArea, 0);
    const optTotal = state.optool.length;
    const optCarp = state.optool.reduce((s, r) => s + r.carpable, 0);
    const optWork = state.optool.filter(r => r.problematic === 0).length;
    const optQuick = state.optool.filter(r => r.hRank >= codeRank('10')).length;
    const topBottleneck = (state._lastOptStatusSummary || []).slice().sort((a, b) => b.lhs - a.lhs)[0];

    // Province summary HTML (unfiltered full Optool)
    const fullProvMap = new Map();
    for (const r of state.optool) {
      if (!fullProvMap.has(r.province)) fullProvMap.set(r.province, { prov: r.province, lhs: 0, carp: 0, work: 0, prob: 0, hCode: '', hRank: -1, latest: '' });
      const p = fullProvMap.get(r.province);
      p.lhs++; p.carp += r.carpable;
      if (r.problematic === 1) p.prob++; else p.work++;
      if (r.hRank > p.hRank) { p.hRank = r.hRank; p.hCode = r.hCode; }
      if (r.hDate > p.latest) p.latest = r.hDate;
    }
    const provs = Array.from(fullProvMap.values()).sort((a, b) => b.lhs - a.lhs);

    // Top 8 status codes by volume
    const stMap = new Map();
    for (const r of state.optool) {
      if (!stMap.has(r.hCode)) stMap.set(r.hCode, { code: r.hCode, rank: r.hRank, lhs: 0, carp: 0, latest: '' });
      const s = stMap.get(r.hCode);
      s.lhs++; s.carp += r.carpable;
      if (r.hDate > s.latest) s.latest = r.hDate;
    }
    const topCodes = Array.from(stMap.values()).sort((a, b) => b.lhs - a.lhs).slice(0, 10);

    $('#execBody').innerHTML = `
      <div class="insight-grid">
        <div class="insight-box">
          <strong>Conso Accomplishment vs. NEP</strong>
          <div class="big">${fmtAreaShort(consoArea)} Has</div>
          <p>${fmtInt(state.conso.length)} LHs consolidated across ${new Set(state.conso.map(r => r.province).filter(Boolean)).size} reporting provinces. NEP Target Area: ${fmtAreaShort(nepArea)} Has.</p>
        </div>
        <div class="insight-box" style="border-left-color:#d97706;">
          <strong>Optool Balance &amp; Quick Wins</strong>
          <div class="big">${fmtInt(optTotal)} LHs (${fmtAreaShort(optCarp)} Has)</div>
          <p>${fmtInt(optWork)} Workable LHs • <strong>${fmtInt(optQuick)} LHs</strong> already at Codes 10–15 (ASP, MOV, COD, LDF, EP/CLOA).</p>
        </div>
        <div class="insight-box" style="border-left-color:#2563eb;">
          <strong>Primary Bottleneck (Highest Code)</strong>
          <div class="big">Code ${topBottleneck ? esc(topBottleneck.code) : '—'} (${topBottleneck ? fmtInt(topBottleneck.lhs) : 0} LHs)</div>
          <p>${topBottleneck ? esc(topBottleneck.desc) : ''} — accounts for ${topBottleneck && optTotal ? ((topBottleneck.lhs / optTotal) * 100).toFixed(1) : 0}% of total regional balance.</p>
        </div>
      </div>

      <div class="exec-section">
        <h3>1. Optool Balance Summary per Province (All Region VIII)</h3>
        <div class="table-wrap">
          <table class="data-table compact" id="tblExecProv">
            <thead><tr><th>Province</th><th class="num">LHs</th><th class="num">% Share</th><th class="num">CARPable (Has.)</th><th class="num">Workable</th><th class="num">Problematic</th><th>Highest Code</th><th>Latest Date</th></tr></thead>
            <tbody>
              ${provs.map(p => `
                <tr>
                  <td><strong>${esc(p.prov)}</strong></td>
                  <td class="num">${fmtInt(p.lhs)}</td>
                  <td class="num">${((p.lhs / optTotal) * 100).toFixed(1)}%</td>
                  <td class="num">${fmtAreaShort(p.carp)}</td>
                  <td class="num">${fmtInt(p.work)}</td>
                  <td class="num">${fmtInt(p.prob)}</td>
                  <td><strong>${esc(p.hCode)}</strong></td>
                  <td>${fmtDateDisplay(p.latest)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="exec-section">
        <h3>2. Top 10 Current Status Codes by Volume (Deduplicated to Highest Code &amp; Latest Date)</h3>
        <div class="table-wrap">
          <table class="data-table compact" id="tblExecStatus">
            <thead><tr><th>Highest Code</th><th>Status Description</th><th class="num">No. of LHs</th><th class="num">% Share</th><th class="num">CARPable (Has.)</th><th>Latest Date</th></tr></thead>
            <tbody>
              ${topCodes.map(c => `
                <tr>
                  <td><strong>${esc(c.code)}</strong></td>
                  <td>${esc(CODE_DESCRIPTIONS[c.code] || c.code)}</td>
                  <td class="num">${fmtInt(c.lhs)}</td>
                  <td class="num">${((c.lhs / optTotal) * 100).toFixed(1)}%</td>
                  <td class="num">${fmtAreaShort(c.carp)}</td>
                  <td>${fmtDateDisplay(c.latest)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="exec-section">
        <h3>3. Action Items Before December 2</h3>
        <ul style="margin:6px 0 0 18px; color:#334155; line-height:1.7;">
          <li>Encode official CY 2026 NEP Targets into the new <code>NEP</code> tab in Google Sheets, then click <strong>Sync Google Sheets</strong>.</li>
          <li>Follow up provincial submissions for tabs currently showing no data in <code>Conso</code>: <strong>${esc((state.meta.consoPlaceholders || []).join(', ') || 'None')}</strong>.</li>
          <li>Complete blank <code>MARPO</code> and <code>Milestone</code> tags in the provincial sheets so every accomplishment maps accurately per MARPO and Milestone.</li>
        </ul>
      </div>
    `;

    paginateRenderedTable('#tblExecProv', 10, [5, 10, 25, 5000]);
    paginateRenderedTable('#tblExecStatus', 5, [5, 10, 25, 5000]);
  }

  // ==================== NEP EDITOR MODAL ====================
  function renderNepEditorTable() {
    const tbl = $('#tblNepEditor');
    tbl.innerHTML = `
      <thead>
        <tr>
          <th>Province</th><th>Municipality</th><th>MARPO</th><th>Program</th><th>Milestone</th>
          <th>Year</th><th class="num">Target Area (Has.)</th><th class="num">Target LHs</th><th class="num">Target ARBs</th><th></th>
        </tr>
      </thead>
      <tbody>
        ${state.nep.map((r, i) => `
          <tr data-idx="${i}">
            <td>
              <select class="editor-input" data-k="province">
                ${OFFICIAL_PROVINCES.map(p => `<option value="${esc(p)}" ${r.province === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
              </select>
            </td>
            <td><input class="editor-input" data-k="mcd" value="${esc(r.mcd)}" placeholder="Optional"/></td>
            <td><input class="editor-input" data-k="marpo" value="${esc(r.marpo)}" placeholder="MARPO Full Name"/></td>
            <td>
              <select class="editor-input" data-k="program">
                ${OFFICIAL_PROGRAMS.map(p => `<option value="${esc(p)}" ${r.program === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
              </select>
            </td>
            <td>
              <select class="editor-input" data-k="milestone">
                ${OFFICIAL_MILESTONES.map(m => `<option value="${esc(m)}" ${r.milestone === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}
              </select>
            </td>
            <td><input class="editor-input" style="width:64px;" data-k="targetYear" value="${esc(r.targetYear || '2026')}"/></td>
            <td><input class="editor-input num" type="number" step="0.0001" data-k="targetArea" value="${r.targetArea}"/></td>
            <td><input class="editor-input num" type="number" step="1" data-k="targetLHs" value="${r.targetLHs}"/></td>
            <td><input class="editor-input num" type="number" step="1" data-k="targetARBs" value="${r.targetARBs}"/></td>
            <td><button class="btn btn-sm btn-outline btn-del-nep" data-idx="${i}" title="Remove row">&times;</button></td>
          </tr>
        `).join('')}
      </tbody>
    `;
    $$('#tblNepEditor .btn-del-nep').forEach(btn => {
      btn.addEventListener('click', () => {
        collectNepEditorRows();
        state.nep.splice(parseInt(btn.dataset.idx, 10), 1);
        renderNepEditorTable();
      });
    });
  }

  function collectNepEditorRows() {
    const trs = $$('#tblNepEditor tbody tr');
    state.nep = trs.map(tr => {
      const get = (k) => tr.querySelector(`[data-k="${k}"]`).value;
      return {
        province: normProvince(get('province')),
        mcd: get('mcd').trim().toUpperCase(),
        marpo: get('marpo').trim().toUpperCase(),
        program: get('program').trim().toUpperCase(),
        milestone: get('milestone').trim().toUpperCase(),
        targetYear: get('targetYear').trim(),
        targetArea: num(get('targetArea')),
        targetLHs: num(get('targetLHs')),
        targetARBs: num(get('targetARBs')),
        remarks: ''
      };
    });
  }

  function openModal(id) {
    const el = $('#' + id);
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
  }
  function closeModal(id) {
    const el = $('#' + id);
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
  }

  // ==================== LANDING PAGE LIVE METRICS ====================
  function renderLandingMetrics() {
    const nepValEl = $('#lpNepVal');
    if (!nepValEl) return;

    const consoAcc = state.conso.filter(isAccomplished);
    const tgtArea = state.nep.reduce((s, r) => s + r.targetArea, 0);
    const accArea = consoAcc.reduce((s, r) => s + r.area, 0);
    const pct = tgtArea > 0 ? (accArea / tgtArea) * 100 : 0;
    nepValEl.textContent = `${pct.toFixed(2)}%`;
    if ($('#lpNepSub')) {
      $('#lpNepSub').textContent = `${fmtAreaShort(accArea)} / ${fmtAreaShort(tgtArea)} Has • ${fmtInt(consoAcc.length)} Dated LHs`;
    }

    const optTotal = state.optool.length;
    const optCarp = state.optool.reduce((s, r) => s + r.carpable, 0);
    const optWork = state.optool.filter(r => r.problematic === 0).length;
    const optQuick = state.optool.filter(r => r.hRank >= codeRank('10')).length;
    if ($('#lpOptVal')) $('#lpOptVal').textContent = `${fmtInt(optTotal)} LHs`;
    if ($('#lpOptSub')) $('#lpOptSub').textContent = `${fmtAreaShort(optCarp)} CARPable Has • ${fmtInt(optWork)} Workable`;

    const pincsCount = state.pincs.length;
    const pincsLhs = state.pincs.reduce((s, r) => s + r.lhs, 0);
    const pincsArea = state.pincs.reduce((s, r) => s + r.area, 0);
    if ($('#lpPincsVal')) $('#lpPincsVal').textContent = `${fmtInt(pincsCount)} PINCs`;
    if ($('#lpPincsSub')) $('#lpPincsSub').textContent = `${fmtInt(pincsLhs)} Affected LHs • ${fmtAreaShort(pincsArea)} Has`;

    if ($('#lpExecVal')) $('#lpExecVal').textContent = `${fmtInt(optQuick)} Quick Wins`;
    if ($('#lpExecSub')) $('#lpExecSub').textContent = `Codes 10–15 ready for completion • Print-ready PDF`;
  }

  // ==================== MASTER RENDER ====================
  function renderAll() {
    renderNepTab();
    renderOptoolTab();
    renderPincsTab();
    renderExecutiveBrief();
    renderLandingMetrics();
  }

  // ==================== INIT & EVENT LISTENERS ====================
  function init() {
    const snap = window.DAR_DASHBOARD_SNAPSHOT || { conso: [], nep: [], optool: [], pincs: [] };
    const cached = loadSyncedCache();

    const baseConso = (cached && Array.isArray(cached.conso)) ? cached.conso : (snap.conso || []);
    const baseOptool = (cached && Array.isArray(cached.optool)) ? cached.optool : (snap.optool || []);
    const baseNep = (cached && Array.isArray(cached.nep)) ? cached.nep : (snap.nep || []);
    const basePincs = (cached && Array.isArray(cached.pincs)) ? cached.pincs : (snap.pincs || []);
    if (cached && cached.meta) {
      state.meta = Object.assign({}, state.meta, cached.meta);
    }

    state.conso = baseConso.map(r => Object.assign({}, r, { province: normProvince(r.province), program: normProgram(r.program) }));
    state.optool = baseOptool.map(r => Object.assign({}, r, { province: normProvince(r.province) }));
    state.pincs = basePincs.map(r => Object.assign({}, r, { province: normProvince(r.province) }));

    const savedNep = localStorage.getItem(STORAGE_NEP_KEY);
    if (savedNep) {
      try { state.nep = JSON.parse(savedNep); }
      catch (_) { state.nep = baseNep; }
    } else {
      state.nep = baseNep;
    }

    const syncedDt = state.meta.syncedAt ? new Date(state.meta.syncedAt).toLocaleString() : 'Snapshot';
    $('#syncStatusText').textContent = (cached ? 'Cached sync: ' : 'Snapshot: ') + syncedDt;

    // Keep frozen filter bar aligned flush underneath the sticky emerald topbar
    const syncTopbarHeight = () => {
      const tb = $('.topbar');
      if (tb) document.documentElement.style.setProperty('--topbar-h', tb.offsetHeight + 'px');
    };
    syncTopbarHeight();
    window.addEventListener('resize', syncTopbarHeight);

    populateFilterDropdowns();
    renderAll();

    // Automatically pull fresh data from Google Sheets on load + every 60s + on tab focus/reconnect
    updateAutoSyncUi(false);
    syncFromGoogleSheets({ silent: true });
    startAutoSyncLoop();
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && _autoSyncEnabled && Date.now() - _lastSyncAttemptAt > 15000) {
        syncFromGoogleSheets({ silent: true, background: true });
      }
    });
    window.addEventListener('online', () => {
      if (_autoSyncEnabled) {
        syncFromGoogleSheets({ silent: true, background: true });
      }
    });

    // Tabs & Sidebar Navigation
    const TAB_META = {
      nep: {
        titleHtml: 'NEP Target vs. Accomplishment <span class="title-period">(January – November 21, 2026)</span>',
        sub: 'Reporting Period: <strong>January – November 21, 2026</strong> • Consolidated per Milestone &amp; MARPO • Source: <strong>Conso</strong> &amp; <strong>NEP(CY2026 Target)</strong>'
      },
      optool: {
        titleHtml: 'Optool Balance Analytics',
        sub: 'Summary per Province &amp; Current Status (Highest Code &amp; Date) • <strong>Downloaded from OpTool as of November 28, 2026</strong>'
      },
      pincs: {
        titleHtml: 'PINCs — Problems, Issues &amp; Concerns',
        sub: 'Consolidated live from all 6 provincial <strong>Pincs(...)</strong> sheets in Google Sheets'
      },
      executive: {
        titleHtml: 'December 2 Executive Brief',
        sub: 'Presentation-Ready Summary for DAR Region VIII Management • NEP Period: <strong>January – November 21, 2026</strong>'
      }
    };

    function closeMobileSidebar() {
      $('#sidebar').classList.remove('mobile-open');
      $('#sidebarBackdrop').classList.remove('open');
    }

    function switchTab(tabKey) {
      closeExcelColFilter();
      $$('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tabKey));
      $$('.fs-dock-btn[data-fs-tab]').forEach(b => b.classList.toggle('active', b.dataset.fsTab === tabKey));
      $$('.mob-nav-btn[data-mob-tab]').forEach(b => b.classList.toggle('active', b.dataset.mobTab === tabKey));
      $$('.tab-panel').forEach(p => p.classList.remove('active'));
      state.activeTab = tabKey;
      const panel = $('#tab-' + tabKey);
      if (panel) panel.classList.add('active');
      if (TAB_META[tabKey]) {
        $('#pageTitle').innerHTML = TAB_META[tabKey].titleHtml;
        $('#pageSubtitle').innerHTML = TAB_META[tabKey].sub;
      }
      closeMobileSidebar();
    }

    $$('.nav-tab').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    $$('.mob-nav-btn[data-mob-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        switchTab(btn.dataset.mobTab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    $$('.side-sublink').forEach(btn => {
      btn.addEventListener('click', () => {
        switchTab(btn.dataset.tab);
        const target = $(btn.dataset.jump);
        if (target) {
          setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
        }
      });
    });

    // Sidebar collapse (desktop) & slide-over drawer (mobile)
    if (localStorage.getItem('dar_r8_sidebar_collapsed') === '1') {
      document.body.classList.add('sidebar-collapsed');
    }
    $('#btnCollapseSidebar').addEventListener('click', () => {
      document.body.classList.toggle('sidebar-collapsed');
      localStorage.setItem('dar_r8_sidebar_collapsed', document.body.classList.contains('sidebar-collapsed') ? '1' : '0');
    });
    $('#btnMobileMenu').addEventListener('click', () => {
      $('#sidebar').classList.add('mobile-open');
      $('#sidebarBackdrop').classList.add('open');
    });
    $('#sidebarBackdrop').addEventListener('click', closeMobileSidebar);

    // Top & Sidebar actions
    if ($('#btnAutoSync')) {
      $('#btnAutoSync').addEventListener('click', () => setAutoSyncEnabled(!_autoSyncEnabled));
    }
    $('#btnSyncSheets').addEventListener('click', () => syncFromGoogleSheets());
    $('#sideSyncSheets').addEventListener('click', () => { closeMobileSidebar(); syncFromGoogleSheets(); });
    $('#btnPrint').addEventListener('click', () => window.print());
    $('#sidePrint').addEventListener('click', () => { closeMobileSidebar(); window.print(); });
    $('#btnExecPrint').addEventListener('click', () => window.print());
    $('#sideQuickExportOpt').addEventListener('click', () => {
      closeMobileSidebar();
      $('#btnExportOptFullCsv').click();
    });
    $('#btnPresent').addEventListener('click', () => {
      const entering = !document.body.classList.contains('present-mode');
      document.body.classList.toggle('present-mode', entering);
      document.body.classList.toggle('sidebar-collapsed', entering);
      $('#btnPresent span').textContent = entering ? 'Exit Present' : 'Present';
    });

    // Full Screen Mode for ALL Reports (hides sidebar, header & filters + browser fullscreen)
    const btnFsApp = $('#btnFullScreenApp');
    function enterAllReportsFullscreen() {
      exitAnyReportFullscreen();
      document.body.classList.add('all-reports-fs');
      if (btnFsApp) btnFsApp.querySelector('span').textContent = 'Exit Full Screen';
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    }
    function exitAllReportsFullscreen() {
      document.body.classList.remove('all-reports-fs');
      if (btnFsApp) btnFsApp.querySelector('span').textContent = 'Full Screen';
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
    if (btnFsApp) {
      btnFsApp.addEventListener('click', () => {
        if (document.body.classList.contains('all-reports-fs')) {
          exitAllReportsFullscreen();
        } else {
          enterAllReportsFullscreen();
        }
      });
    }
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement && document.body.classList.contains('all-reports-fs')) {
        document.body.classList.remove('all-reports-fs');
        if (btnFsApp) btnFsApp.querySelector('span').textContent = 'Full Screen';
      }
    });
    $$('.fs-dock-btn[data-fs-tab]').forEach(b => {
      b.addEventListener('click', () => {
        switchTab(b.dataset.fsTab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
    if ($('#fsDockExit')) $('#fsDockExit').addEventListener('click', exitAllReportsFullscreen);
    if ($('#fsDockPrint')) $('#fsDockPrint').addEventListener('click', () => window.print());

    // ==================== LANDING PAGE NAVIGATION ====================
    const landingEl = $('#landingPage');
    function enterDashboard(targetTab, opts) {
      if (!document.body.classList.contains('on-landing')) {
        if (targetTab) switchTab(targetTab);
        return;
      }
      if (opts && opts.province) {
        state.nepFilters.province = opts.province;
        if ($('#nepProvFilter')) $('#nepProvFilter').value = opts.province;
        state.nepFilters.page = 1;
        renderNepTab();
      }
      if (targetTab) switchTab(targetTab);
      if (landingEl) {
        landingEl.classList.add('lp-leaving');
        setTimeout(() => {
          document.body.classList.remove('on-landing');
          landingEl.classList.remove('lp-leaving');
          syncTopbarHeight();
          window.scrollTo({ top: 0, behavior: 'auto' });
          if (opts && opts.fullscreen) enterAllReportsFullscreen();
        }, 200);
      } else {
        document.body.classList.remove('on-landing');
        syncTopbarHeight();
      }
    }

    function returnToLanding() {
      exitAnyReportFullscreen();
      exitAllReportsFullscreen();
      closeMobileSidebar();
      closeExcelColFilter();
      document.body.classList.add('on-landing');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    if ($('#btnEnterDashboard')) $('#btnEnterDashboard').addEventListener('click', () => enterDashboard('nep'));
    if ($('#btnNavEnter')) $('#btnNavEnter').addEventListener('click', () => enterDashboard('nep'));
    if ($('#btnEnterFullscreen')) $('#btnEnterFullscreen').addEventListener('click', () => enterDashboard('nep', { fullscreen: true }));
    if ($('#btnEnterBrief')) $('#btnEnterBrief').addEventListener('click', () => enterDashboard('executive'));
    if ($('#btnBackToLanding')) $('#btnBackToLanding').addEventListener('click', returnToLanding);
    if ($('#btnLandingFs')) {
      $('#btnLandingFs').addEventListener('click', () => {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      });
    }
    $$('.lp-module-card[data-lp-tab]').forEach(card => {
      card.addEventListener('click', () => enterDashboard(card.dataset.lpTab));
    });
    $$('.lp-prov-pill[data-lp-prov]').forEach(pill => {
      pill.addEventListener('click', () => enterDashboard('nep', { province: pill.dataset.lpProv }));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && document.body.classList.contains('on-landing')) {
        if (!e.target || e.target.tagName !== 'BUTTON') {
          enterDashboard('nep');
        }
      }
    });

    // Per-Report Full Screen Toggle for ALL report cards across all tabs
    const ICON_EXPAND = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
    const ICON_EXIT = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

    function exitAnyReportFullscreen() {
      $$('.report-fullscreen').forEach(card => {
        card.classList.remove('report-fullscreen');
        const btn = card.querySelector('.btn-report-fs');
        if (btn) btn.innerHTML = `${ICON_EXPAND}<span>Full Screen</span>`;
      });
      document.body.classList.remove('has-report-fs');
    }

    function attachReportFullscreenButtons() {
      const cards = $$('.card-navy, .section-card, .exec-brief');
      cards.forEach(card => {
        const header = card.querySelector(':scope > .navy-header, :scope > .card-header, :scope > .exec-header');
        if (!header || header.querySelector('.btn-report-fs')) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-report-fs no-print';
        btn.title = 'Expand this report to Full Screen (Esc to exit)';
        btn.innerHTML = `${ICON_EXPAND}<span>Full Screen</span>`;

        // Place neatly inside right-side controls group if present, else wrap trailing items
        const existingControls = header.querySelector(':scope > .header-controls');
        if (existingControls) {
          existingControls.appendChild(btn);
        } else {
          const rightWrap = document.createElement('div');
          rightWrap.className = header.classList.contains('navy-header') ? 'navy-header-right' : 'card-header-right';
          while (header.children.length > 1) {
            rightWrap.appendChild(header.children[1]);
          }
          rightWrap.appendChild(btn);
          header.appendChild(rightWrap);
        }

        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const entering = !card.classList.contains('report-fullscreen');
          exitAnyReportFullscreen();
          if (entering) {
            card.classList.add('report-fullscreen');
            document.body.classList.add('has-report-fs');
            btn.innerHTML = `${ICON_EXIT}<span>Exit Full Screen</span>`;
            card.scrollTop = 0;
            const bodyEl = card.querySelector(':scope > .card-body');
            if (bodyEl) {
              bodyEl.scrollTop = 0;
              bodyEl.setAttribute('tabindex', '-1');
              bodyEl.focus({ preventScroll: true });
            } else {
              card.setAttribute('tabindex', '-1');
              card.focus({ preventScroll: true });
            }
          }
        });
      });
    }
    attachReportFullscreenButtons();

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (activeXfPopover) {
          closeExcelColFilter();
        } else if (document.body.classList.contains('has-report-fs')) {
          exitAnyReportFullscreen();
        } else if (document.body.classList.contains('all-reports-fs')) {
          exitAllReportsFullscreen();
        }
      }
    });

    // NEP Editor modal triggers
    const openNepEditor = () => { renderNepEditorTable(); openModal('modalNep'); };
    $('#btnEditNep').addEventListener('click', openNepEditor);
    $('#btnBannerEditNep').addEventListener('click', openNepEditor);
    $('#btnAddNepRow').addEventListener('click', () => {
      collectNepEditorRows();
      state.nep.push({ province: 'LEYTE', mcd: '', marpo: '', program: 'REGULAR LAD', milestone: 'CF DOCUMENTATION', targetYear: '2026', targetArea: 0, targetLHs: 0, targetARBs: 0, remarks: '' });
      renderNepEditorTable();
    });
    $('#btnSaveNepModal').addEventListener('click', () => {
      collectNepEditorRows();
      localStorage.setItem(STORAGE_NEP_KEY, JSON.stringify(state.nep));
      saveSyncedCache();
      closeModal('modalNep');
      populateFilterDropdowns();
      renderAll();
      showToast('NEP Targets applied and saved in browser!');
    });
    $('#btnResetNepLocal').addEventListener('click', () => {
      localStorage.removeItem(STORAGE_NEP_KEY);
      state.nep = (window.DAR_DASHBOARD_SNAPSHOT && window.DAR_DASHBOARD_SNAPSHOT.nep) ? JSON.parse(JSON.stringify(window.DAR_DASHBOARD_SNAPSHOT.nep)) : [];
      renderNepEditorTable();
      showToast('Reset to Google Sheet snapshot NEP rows.');
    });
    $('#btnCopyNepTsv').addEventListener('click', () => {
      collectNepEditorRows();
      const hdr = ['Province','MCD / Municipality','MARPO','Program','Milestone','TargetYear','NEP Target (Area in Has.)','NEP Target (No. of LHs)','NEP Target (No. of ARBs)','Remarks'];
      const lines = [hdr.join('\t'), ...state.nep.map(r => [r.province, r.mcd, r.marpo, r.program, r.milestone, r.targetYear, r.targetArea, r.targetLHs, r.targetARBs, r.remarks].join('\t'))];
      navigator.clipboard.writeText(lines.join('\n')).then(() => showToast('Copied! Paste directly into cell A1 of the NEP sheet in Google Sheets.'));
    });
    $('#btnDownloadNepCsv').addEventListener('click', () => {
      collectNepEditorRows();
      downloadCSV('DAR_R8_NEP_Targets.csv',
        ['Province','MCD / Municipality','MARPO','Program','Milestone','TargetYear','NEP Target (Area in Has.)','NEP Target (No. of LHs)','NEP Target (No. of ARBs)','Remarks'],
        state.nep.map(r => [r.province, r.mcd, r.marpo, r.program, r.milestone, r.targetYear, r.targetArea, r.targetLHs, r.targetARBs, r.remarks])
      );
    });

    // CSV Import modal
    $('#btnImportCsv').addEventListener('click', () => openModal('modalImport'));
    $('#fileConso').addEventListener('change', (e) => handleCsvFile(e.target.files[0], 'conso'));
    $('#fileNep').addEventListener('change', (e) => handleCsvFile(e.target.files[0], 'nep'));
    $('#fileOptool').addEventListener('change', (e) => handleCsvFile(e.target.files[0], 'optool'));

    function handleCsvFile(file, kind) {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const rows = parseCSV(reader.result);
        if (kind === 'conso') {
          const p = parseConsoRows(rows);
          state.conso = p.data;
          state.meta.consoPlaceholders = p.placeholders;
          showToast(`Loaded ${state.conso.length} rows from Conso CSV!`);
        } else if (kind === 'nep') {
          state.nep = parseNepRows(rows);
          localStorage.setItem(STORAGE_NEP_KEY, JSON.stringify(state.nep));
          showToast(`Loaded ${state.nep.length} rows from NEP CSV!`);
        } else if (kind === 'optool') {
          state.optool = parseOptoolRows(rows);
          showToast(`Loaded ${state.optool.length} rows from OptoolBalance CSV!`);
        }
        state.meta.syncedAt = new Date().toISOString();
        state.meta.source = 'csv-import';
        saveSyncedCache();
        $('#syncStatusText').textContent = 'Updated from CSV: ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        populateFilterDropdowns();
        renderAll();
      };
      reader.readAsText(file);
    }

    // Modal close buttons & backdrop
    $$('[data-close]').forEach(btn => btn.addEventListener('click', () => closeModal(btn.dataset.close)));
    $$('.modal-overlay').forEach(ov => ov.addEventListener('click', (e) => { if (e.target === ov) closeModal(ov.id); }));

    // Shared multi-select popover open/close + responsive viewport fit helper
    const positionMultiMenu = (wrap, menu) => {
      if (!wrap || !menu) return;
      const list = menu.querySelector('.multiselect-list');
      menu.style.left = '';
      menu.style.right = '';
      menu.style.width = '';
      if (list) list.style.maxHeight = '';

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const wrapRect = wrap.getBoundingClientRect();

      if (vw > 680) {
        const targetW = Math.min(340, vw - 28);
        menu.style.width = `${targetW}px`;
        const overflowRight = (wrapRect.left + targetW) - (vw - 12);
        if (overflowRight > 0) {
          const minLeftShift = 12 - wrapRect.left;
          menu.style.left = `${Math.max(minLeftShift, -overflowRight)}px`;
        }
      }

      if (list) {
        const availBelow = vh - wrapRect.bottom - 16;
        const headH = (menu.querySelector('.multiselect-head')?.offsetHeight || 0);
        const footH = (menu.querySelector('.multiselect-foot')?.offsetHeight || 0);
        const listBudget = availBelow - headH - footH - 12;
        if (listBudget > 0 && listBudget < 270) {
          list.style.maxHeight = `${Math.max(130, listBudget)}px`;
        }
      }
    };

    const bindMultiDropdown = (wrapSel, trigSel, menuSel, searchSel, doneSel, onSearch) => {
      const wrap = $(wrapSel);
      const trig = $(trigSel);
      const menu = $(menuSel);
      if (!wrap || !trig) return;
      trig.addEventListener('click', (e) => {
        e.stopPropagation();
        const opening = !wrap.classList.contains('open');
        $$('.multiselect.open').forEach(el => {
          el.classList.remove('open');
          const t = el.querySelector('.multiselect-trigger');
          if (t) t.setAttribute('aria-expanded', 'false');
        });
        if (opening) {
          wrap.classList.add('open');
          trig.setAttribute('aria-expanded', 'true');
          positionMultiMenu(wrap, menu);
          const isDesktopPointer = window.innerWidth > 680 && !window.matchMedia('(pointer: coarse)').matches;
          if (isDesktopPointer && searchSel && $(searchSel)) $(searchSel).focus({ preventScroll: true });
        }
      });
      if (menu) menu.addEventListener('click', (e) => e.stopPropagation());
      if (doneSel && $(doneSel)) {
        $(doneSel).addEventListener('click', () => {
          wrap.classList.remove('open');
          trig.setAttribute('aria-expanded', 'false');
        });
      }
      if (searchSel && $(searchSel) && onSearch) $(searchSel).addEventListener('input', onSearch);
    };
    window.addEventListener('resize', () => {
      $$('.multiselect.open').forEach(wrap => positionMultiMenu(wrap, wrap.querySelector('.multiselect-menu')));
    });
    document.addEventListener('click', () => {
      $$('.multiselect.open').forEach(el => {
        el.classList.remove('open');
        const t = el.querySelector('.multiselect-trigger');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
    });

    // Tab 1 Filter Events
    $('#nepProvFilter').addEventListener('change', e => { state.nepFilters.province = e.target.value; state.nepFilters.page = 1; renderNepTab(); });
    bindMultiDropdown('#nepProgMulti', '#nepProgTrigger', '#nepProgMenu', '#nepProgSearch', '#nepProgDone', renderNepProgMultiList);
    $$('#nepProgMulti .ms-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const avail = state._scopedPrograms || [];
        const preset = chip.dataset.ppreset;
        if (preset === 'clear') state.nepFilters.programs = [];
        else if (preset === 'lad') state.nepFilters.programs = avail.filter(p => p === 'REGULAR LAD');
        else if (preset === 'nonlad') state.nepFilters.programs = avail.filter(p => NON_LAD_SUBPROGRAMS.includes(p));
        else if (preset === 'dny') state.nepFilters.programs = avail.filter(p => p === 'DOCUMENTATION OF DNYD' || p === 'DOCUMENTATION OF DNYP');
        state.nepFilters.page = 1;
        renderNepTab();
      });
    });

    bindMultiDropdown('#nepMileMulti', '#nepMileTrigger', '#nepMileMenu', '#nepMileSearch', '#nepMileDone', renderNepMileMultiList);
    $$('#nepMileMulti .ms-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const avail = state._scopedMilestones || [];
        const preset = chip.dataset.mpreset;
        if (preset === 'clear') state.nepFilters.milestones = [];
        else if (preset === 'ladcore') state.nepFilters.milestones = avail.filter(m => m !== 'LEASEHOLD');
        else if (preset === 'cf_survey') state.nepFilters.milestones = avail.filter(m => m === 'CF DOCUMENTATION' || m === 'LAND SURVEY');
        else if (preset === 'epcloa') state.nepFilters.milestones = avail.filter(m => m === 'EP/CLOA REGISTRATION' || m === 'EP/CLOA DISTRIBUTED');
        state.nepFilters.page = 1;
        renderNepTab();
      });
    });

    $('#nepMarpoFilter').addEventListener('change', e => { state.nepFilters.marpo = e.target.value; state.nepFilters.page = 1; renderNepTab(); });
    bindMultiDropdown('#nepRemarksMulti', '#nepRemarksTrigger', '#nepRemarksMenu', '#nepRemarksSearch', '#nepRemarksDone', renderNepRemarksMultiList);
    $$('#nepRemarksMulti .ms-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const allRems = state._scopedRemarks || [];
        const preset = chip.dataset.rpreset;
        if (preset === 'clear') state.nepFilters.remarks = [];
        else if (preset === 'has') state.nepFilters.remarks = allRems.filter(x => x !== '(NO REMARKS / BLANK)');
        else if (preset === 'blank') state.nepFilters.remarks = allRems.filter(x => x === '(NO REMARKS / BLANK)');
        state.nepFilters.page = 1;
        renderNepTab();
      });
    });
    $('#chkIncludeBlankMarpo').addEventListener('change', e => { state.nepFilters.includeBlankMarpo = e.target.checked; renderNepTab(); });
    $('#consoSearch').addEventListener('input', e => { state.nepFilters.search = e.target.value; state.nepFilters.page = 1; renderConsoLedger(getFilteredConso()); });
    $('#btnNepReset').addEventListener('click', () => {
      Object.assign(state.nepFilters, { province: 'ALL', programs: [], milestones: [], marpo: 'ALL', remarks: [], search: '', mcdSearch: '', page: 1 });
      state.colFilters.mcd = {};
      state.colFilters.conso = {};
      $('#nepProvFilter').value = 'ALL'; $('#nepMarpoFilter').value = 'ALL';
      if ($('#nepProgSearch')) $('#nepProgSearch').value = '';
      if ($('#nepMileSearch')) $('#nepMileSearch').value = '';
      if ($('#nepRemarksSearch')) $('#nepRemarksSearch').value = '';
      if ($('#mcdSummarySearch')) $('#mcdSummarySearch').value = '';
      $('#consoSearch').value = '';
      renderNepTab();
    });
    $$('#nepMetricToggle .seg-btn').forEach(b => b.addEventListener('click', () => {
      $$('#nepMetricToggle .seg-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      state.nepFilters.metric = b.dataset.metric;
      renderNepTab();
    }));
    const syncMarpoRankInfoHighlight = () => {
      const mode = state.nepFilters.marpoRankBy || 'weighted';
      $$('#marpoRankInfoBox .rank-info-item').forEach(card => {
        card.classList.toggle('active-mode', card.dataset.rankCard === mode);
      });
    };
    syncMarpoRankInfoHighlight();
    $$('#marpoRankToggle .seg-btn').forEach(b => b.addEventListener('click', () => {
      $$('#marpoRankToggle .seg-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      state.nepFilters.marpoRankBy = b.dataset.rank;
      syncMarpoRankInfoHighlight();
      renderNepTab();
    }));
    const btnRankInfo = $('#btnMarpoRankInfo');
    const rankInfoBox = $('#marpoRankInfoBox');
    if (btnRankInfo && rankInfoBox) {
      const toggleRankInfo = (forceState) => {
        const show = typeof forceState === 'boolean' ? forceState : rankInfoBox.style.display === 'none';
        rankInfoBox.style.display = show ? 'block' : 'none';
        btnRankInfo.classList.toggle('active', show);
        btnRankInfo.setAttribute('aria-expanded', String(show));
        syncMarpoRankInfoHighlight();
      };
      btnRankInfo.addEventListener('click', () => toggleRankInfo());
      if ($('#btnCloseMarpoRankInfo')) {
        $('#btnCloseMarpoRankInfo').addEventListener('click', () => toggleRankInfo(false));
      }
    }
    $$('#marpoViewToggle .seg-btn').forEach(b => b.addEventListener('click', () => {
      $$('#marpoViewToggle .seg-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      state.nepFilters.marpoView = b.dataset.view;
      renderMarpoTable(state._lastMarpoRows || [], state.nepFilters.metric);
    }));
    $$('#mcdViewToggle .seg-btn').forEach(b => b.addEventListener('click', () => {
      $$('#mcdViewToggle .seg-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      state.nepFilters.mcdView = b.dataset.view;
      renderMunicipalityTable(state._lastMcdRows || [], state.nepFilters.metric);
    }));
    if ($('#mcdSummarySearch')) {
      $('#mcdSummarySearch').addEventListener('input', e => {
        state.nepFilters.mcdSearch = e.target.value;
        renderMunicipalityTable(state._lastMcdRows || [], state.nepFilters.metric, true);
      });
    }
    if ($('#btnExportMcdCsv')) {
      $('#btnExportMcdCsv').addEventListener('click', () => {
        const rows = state._lastMcdFiltered || state._lastMcdRows || [];
        downloadCSV('DAR_R8_Municipality_Summary.csv',
          ['Municipality','Province','MARPOs','Target Area','Accomp Area','Target LHs','Accomp LHs','Target ARBs','Accomp ARBs'],
          rows.map(r => [r.mcd, r.province, Array.from(r.marpos).join('; '), r.targetArea.toFixed(4), r.accompArea.toFixed(4), r.targetLHs, r.accompLHs, r.targetARBs, r.accompARBs])
        );
      });
    }

    // Tab 2 Filter Events
    $('#optProvFilter').addEventListener('change', e => { state.optFilters.province = e.target.value; populateOptMcd(); state.optFilters.page = 1; renderOptoolTab(); });
    $('#optMcdFilter').addEventListener('change', e => { state.optFilters.mcd = e.target.value; state.optFilters.page = 1; renderOptoolTab(); });
    $('#optStageFilter').addEventListener('change', e => { state.optFilters.stage = e.target.value; state.optFilters.page = 1; renderOptoolTab(); });
    bindMultiDropdown('#optCodeMulti', '#optCodeTrigger', '#optCodeMenu', '#optCodeSearch', '#optCodeDone', renderOptCodeMultiList);
    $$('#optCodeMulti .ms-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const allCodes = state._allOptCodes || [];
        const preset = chip.dataset.preset;
        if (preset === 'clear') state.optFilters.codes = [];
        else if (preset === 'quickwins') state.optFilters.codes = allCodes.filter(c => codeRank(c) >= codeRank('10'));
        else if (preset === 'ficf') state.optFilters.codes = allCodes.filter(c => codeRank(c) >= codeRank('5.0') && codeRank(c) < codeRank('10'));
        else if (preset === 'survey') state.optFilters.codes = allCodes.filter(c => codeRank(c) >= codeRank('3.0') && codeRank(c) < codeRank('5.0'));
        state.optFilters.page = 1;
        renderOptCodeMultiList();
        renderOptoolTab();
      });
    });
    $('#optProbFilter').addEventListener('change', e => { state.optFilters.prob = e.target.value; state.optFilters.page = 1; renderOptoolTab(); });
    $('#optYearFilter').addEventListener('change', e => { state.optFilters.year = e.target.value; state.optFilters.page = 1; renderOptoolTab(); });
    if ($('#optTargetYearFilter')) {
      $('#optTargetYearFilter').addEventListener('change', e => { state.optFilters.targetYear = e.target.value; state.optFilters.page = 1; renderOptoolTab(); });
    }
    if ($('#optMcdSearch')) {
      $('#optMcdSearch').addEventListener('input', e => {
        state.optFilters.mcdSearch = e.target.value;
        renderOptMcdSection(state._lastOptMcdSummary || [], state._lastOptTySummary || [], Object.keys(STAGE_META), state.optool.length, state.optFilters.metric);
      });
    }
    $$('#optMcdViewToggle .seg-btn').forEach(b => b.addEventListener('click', () => {
      $$('#optMcdViewToggle .seg-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      state.optFilters.mcdView = b.dataset.view;
      renderOptMcdSection(state._lastOptMcdSummary || [], state._lastOptTySummary || [], Object.keys(STAGE_META), (state._lastOptFiltered || state.optool).length, state.optFilters.metric);
    }));
    $('#optSearch').addEventListener('input', e => { state.optFilters.search = e.target.value; state.optFilters.page = 1; renderOptLedger(getFilteredOptool()); });
    $('#btnOptReset').addEventListener('click', () => {
      Object.assign(state.optFilters, { province: 'ALL', mcd: 'ALL', stage: 'ALL', codes: [], prob: 'ALL', year: 'ALL', targetYear: 'ALL', mcdSearch: '', search: '', page: 1 });
      state.colFilters.opt = {};
      state.colFilters.optMcd = {};
      $('#optProvFilter').value = 'ALL'; populateOptMcd(); $('#optMcdFilter').value = 'ALL'; $('#optStageFilter').value = 'ALL';
      if ($('#optCodeSearch')) $('#optCodeSearch').value = '';
      if ($('#optMcdSearch')) $('#optMcdSearch').value = '';
      renderOptCodeMultiList();
      $('#optProbFilter').value = 'ALL'; $('#optYearFilter').value = 'ALL';
      if ($('#optTargetYearFilter')) $('#optTargetYearFilter').value = 'ALL';
      $('#optSearch').value = '';
      renderOptoolTab();
    });
    $$('#optMetricToggle .seg-btn').forEach(b => b.addEventListener('click', () => {
      $$('#optMetricToggle .seg-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      state.optFilters.metric = b.dataset.metric;
      renderOptoolTab();
    }));
    $$('#optStatusViewToggle .seg-btn').forEach(b => b.addEventListener('click', () => {
      $$('#optStatusViewToggle .seg-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      state.optFilters.statusView = b.dataset.view;
      renderOptoolTab();
    }));

    // Tab 3 (PINCs) Filter & Export Events
    $('#pincsProvFilter').addEventListener('change', e => { state.pincsFilters.province = e.target.value; renderPincsTab(); });
    $('#pincsMileFilter').addEventListener('change', e => { state.pincsFilters.milestone = e.target.value; renderPincsTab(); });
    $('#pincsAgencyFilter').addEventListener('change', e => { state.pincsFilters.agency = e.target.value; renderPincsTab(); });
    $('#pincsStatusFilter').addEventListener('change', e => { state.pincsFilters.status = e.target.value; renderPincsTab(); });
    $('#pincsSearch').addEventListener('input', e => { state.pincsFilters.search = e.target.value; renderPincsTable(getFilteredPincs()); });
    $('#btnPincsSyncQuick').addEventListener('click', () => syncFromGoogleSheets());
    $('#btnPincsReset').addEventListener('click', () => {
      Object.assign(state.pincsFilters, { province: 'ALL', milestone: 'ALL', agency: 'ALL', status: 'ALL', search: '' });
      $('#pincsProvFilter').value = 'ALL'; $('#pincsMileFilter').value = 'ALL'; $('#pincsAgencyFilter').value = 'ALL'; $('#pincsStatusFilter').value = 'ALL'; $('#pincsSearch').value = '';
      renderPincsTab();
    });
    $('#btnExportPincsCsv').addEventListener('click', () => {
      const rows = state._lastPincsFiltered || [];
      downloadCSV('DAR_R8_PINCs_Consolidated.csv',
        ['Province','Milestone','PINCs Encountered','No. of LHs','Area (Has.)','Agencies Concerned','Recommended Action','Actions Taken','Source Tab'],
        rows.map(r => [r.province, r.milestone, r.issue, r.lhs, r.area, r.agencies, r.recommended, r.actionsTaken, r.sourceSheet])
      );
    });

    // CSV Export Buttons
    $('#btnExportMilestoneCsv').addEventListener('click', () => {
      const rows = state._lastMileRows || [];
      downloadCSV('DAR_R8_Milestone_Summary.csv',
        ['Program','Milestone','NEP Target Area','Accomp Area','NEP Target LHs','Accomp LHs','NEP Target ARBs','Accomp ARBs'],
        rows.map(r => {
          const mk = String(r.milestone || '').trim().toUpperCase();
          const progLbl = (mk === 'LEASEHOLD' || mk === 'DOCUMENTATION OF DNYD' || mk === 'DOCUMENTATION OF DNYP' || isNonLadProgram(state.nepFilters.programs)) ? 'Non-LAD' : 'LAD';
          return [progLbl, r.milestone, r.targetArea, r.accompArea, r.targetLHs, r.accompLHs, r.targetARBs, r.accompARBs];
        })
      );
    });
    $('#btnExportMarpoCsv').addEventListener('click', () => {
      const rows = state._lastMarpoRows || [];
      downloadCSV('DAR_R8_MARPO_Summary.csv',
        ['MARPO','Provinces','Municipalities','Award Score','Downloaded Target Area','Accomp Area','Balance Area','Downloaded Target LHs','Accomp LHs','Balance LHs','Downloaded Target ARBs','Accomp ARBs','Balance ARBs'],
        rows.map(r => [r.marpo, Array.from(r.provinces).join('; '), Array.from(r.mcds).join('; '), r.marpo === '(UNASSIGNED / BLANK)' ? '' : (r.weightedScore || 0).toFixed(1), r.targetArea, r.accompArea, Math.max(0, r.targetArea - r.accompArea), r.targetLHs, r.accompLHs, Math.max(0, r.targetLHs - r.accompLHs), r.targetARBs, r.accompARBs, Math.max(0, r.targetARBs - r.accompARBs)])
      );
    });
    $('#btnExportConsoCsv').addEventListener('click', () => {
      const rows = state._lastConsoFiltered || [];
      downloadCSV('DAR_R8_Conso_Filtered.csv',
        ['LHID','TitleNumber','LOName','MOA','Province','Municipality','Barangay','Area','MARPO','ARBs','Program','Milestone','DateAccomplished','Remarks'],
        rows.map(r => [r.lhid, r.title, r.lo, r.moa, r.province, r.mcd, r.barangay, r.area, r.marpo, r.arbs, r.program, r.milestone, r.date, r.remarks])
      );
    });
    $('#btnExportOptProvCsv').addEventListener('click', () => {
      const rows = state._lastOptProvSummary || [];
      downloadCSV('DAR_R8_Optool_Province_Summary.csv',
        ['Province','No_of_LHs','TotalArea','ComputedArea','CARPable','NonCARPable','Workable_LHs','Problematic_LHs','HighestCode','HighestCodeDate','LatestDate'],
        rows.map(p => [p.province, p.lhs, p.totalArea.toFixed(4), p.computedArea.toFixed(4), p.carpable.toFixed(4), p.nonCarpable.toFixed(4), p.workable, p.problematic, p.highestCode, p.highestCodeDate, p.latestDate])
      );
    });
    $('#btnExportOptStatusCsv').addEventListener('click', () => {
      const rows = state._lastOptStatusSummary || [];
      downloadCSV('DAR_R8_Optool_Status_Summary.csv',
        ['HighestCode','Description','LAD_Stage','No_of_LHs','TotalArea','CARPable','Workable','Problematic','EarliestDate','LatestDate'],
        rows.map(s => [s.code, s.desc, s.stage, s.lhs, s.totalArea.toFixed(4), s.carpable.toFixed(4), s.workable, s.problematic, s.earliestDate, s.latestDate])
      );
    });
    if ($('#btnExportOptMcdCsv')) {
      $('#btnExportOptMcdCsv').addEventListener('click', () => {
        if (state.optFilters.mcdView === 'targetYear') {
          const rows = state._lastOptTySummary || [];
          downloadCSV('DAR_R8_Optool_TargetYear_Summary.csv',
            ['TargetYear','No_of_LHs','TotalArea','CARPable','Workable_LHs','Problematic_LHs','Municipalities','HighestCode','LatestDate'],
            rows.map(t => [t.targetYear, t.lhs, t.totalArea.toFixed(4), t.carpable.toFixed(4), t.workable, t.problematic, t.mcds.size, t.highestCode, t.latestDate])
          );
        } else {
          const rows = state._lastOptMcdSummary || [];
          downloadCSV('DAR_R8_Optool_Municipality_Summary.csv',
            ['Province','Municipality','No_of_LHs','TotalArea','CARPable','Workable_LHs','Problematic_LHs','TargetYears','HighestCode','HighestCodeDate','LatestDate'],
            rows.map(m => [m.province, m.mcd, m.lhs, m.totalArea.toFixed(4), m.carpable.toFixed(4), m.workable, m.problematic, Object.entries(m.byTargetYear).map(([k, v]) => `${k}:${v}`).join('; '), m.highestCode, m.highestCodeDate, m.latestDate])
          );
        }
      });
    }
    $('#btnExportOptFullCsv').addEventListener('click', () => {
      const rows = state._lastOptFiltered || [];
      downloadCSV('DAR_R8_Optool_HighestCode_Detail.csv',
        ['LHID','TitleNumber','LOName','MOA','Province','Municipality','Barangay','TargetYear','TotalArea','ComputedArea','CARPable','NonCARPable','Problematic','RawCurrentStatus','HighestCode','HighestCodeDate','HighestCodeDesc','LatestActivityDate'],
        rows.map(r => [r.lhid, r.title, r.lo, r.moa, r.province, r.mcd, r.barangay, r.targetYear, r.totalArea, r.computedArea, r.carpable, r.nonCarpable, r.problematic, r.rawStatus, r.hCode, r.hDate, CODE_DESCRIPTIONS[r.hCode] || '', r.latestDate])
      );
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
