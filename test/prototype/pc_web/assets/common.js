/* =========================================================
   PC Web v2.4 · 共享业务层（assets/common.js）
   依赖：assets/library-data.js 先加载
   分层：PCDB = 纯数据/业务规则（无 DOM 依赖，可独立 Node 自检）
         PCB  = 页面外壳 / 导航 / 门禁 / Toast / 通用视图片段
   口径：10 积分/本（加工）· 5 积分/本（书库下载）· 下载幂等 · 7 天会话
   全部为原型 Mock；生产须服务端权威余额、密码加密、支付回调与书库接口。
   ========================================================= */
var RULES = {
  // newUserGift：注册赠分 n 由后台动态配置（Q-12 已结论），10 为原型示例值
  processCost: 10, downloadCost: 5, newUserGift: 10,
  packages: [
    { id: 'p1', price: 1, credits: 10, bonus: 0, label: '1 元 = 10 积分' },
    { id: 'p2', price: 10, credits: 150, bonus: 50, label: '10 元 = 150 积分（含 50 赠送）' }
  ]
};
var AUTH_RULES = { pattern: /^[A-Za-z0-9_]+$/, min: 3, max: 20, pwdMin: 6, pwdMax: 20, days: 7 };
var WECHAT_MOCK_OPENID = 'mock_wx_openid_demo';
var DKEYS = ['credits', 'local_users', 'session', 'isLoggedIn', 'userInfo', 'giftedUserIds',
  'rechargeOrders', 'creditRecords', 'history', 'library_downloads'];

function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function fmtTime(d) {
  var p = function (n) { return n < 10 ? '0' + n : n; };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
function esc(s) {
  var d = document.createElement('div'); d.textContent = String(s == null ? '' : s);
  return d.innerHTML;
}

/* =========================================================
   PCDB · 数据层（不触碰 DOM，便于课堂逐行对照与 Node 自检）
   ========================================================= */
var PCDB = {
  /* --- 余额 --- */
  getCredits: function () { return Number(lsGet('credits', 0)) || 0; },
  setCredits: function (n) { lsSet('credits', n); return n; },
  initCredits: function () { if (localStorage.getItem('credits') === null) this.setCredits(0); },

  /* --- 原型账号表（Mock，生产必须服务端 + bcrypt） --- */
  getUsers: function () { return lsGet('local_users', []) || []; },
  saveUsers: function (l) { lsSet('local_users', l); },
  getGifted: function () { return lsGet('giftedUserIds', []) || []; },
  isGifted: function (id) { return this.getGifted().indexOf(id) >= 0; },
  markGifted: function (id) {
    var l = this.getGifted(); if (l.indexOf(id) < 0) { l.push(id); lsSet('giftedUserIds', l); }
  },
  grantGift: function (id) {
    if (this.isGifted(id)) return false;
    var a = this.getCredits() + RULES.newUserGift; this.setCredits(a);
    this.addRecord({ type: 'gift', change: RULES.newUserGift, balance: a, desc: '新用户注册赠送',
      time: fmtTime(new Date()), ref_id: id });
    this.markGifted(id); return true;
  },

  /* --- 会话（7 天；有效游客会话保留，不误清） --- */
  getSession: function () { return lsGet('session', null); },
  setSession: function (s) { lsSet('session', s); },
  clearSession: function () {
    ['session', 'isLoggedIn', 'userInfo'].forEach(function (k) {
      try { localStorage.removeItem(k); } catch (e) {}
    });
  },
  issueSession: function (u) {
    var s = { token: 'mock_' + u.userId + '_' + Date.now(), userId: u.userId,
      expiresAt: Date.now() + AUTH_RULES.days * 24 * 3600 * 1000, isGuest: false };
    this.setSession(s); lsSet('isLoggedIn', true);
    lsSet('userInfo', { userId: u.userId, username: u.username || '', openId: u.openId || '',
      nickName: u.nickName, avatarUrl: '', source: u.source || 'password', token: s.token });
    return s;
  },
  validateSession: function () {
    var s = this.getSession();
    if (s && s.token && !s.isGuest && s.expiresAt > Date.now()) return true;
    if (s && !(s.isGuest && s.expiresAt > Date.now())) this.clearSession();
    return false;
  },
  isGuest: function () { var s = this.getSession(); return !!(s && s.isGuest); },
  isLoggedIn: function () { return this.validateSession(); },
  getUserInfo: function () { return lsGet('userInfo', null); },
  getAccountLabel: function () {
    if (this.validateSession()) {
      var i = this.getUserInfo() || {};
      return i.source === 'wechat' ? '微信账号' : '账号 ' + (i.username || '');
    }
    return this.isGuest() ? '游客 · 仅可浏览' : '未登录';
  },

  /* --- 注册 / 登录 --- */
  register: function (o) {
    o = o || {};
    var u = String(o.username || '').trim(), p = String(o.password || ''), c = String(o.confirm || '');
    if (!AUTH_RULES.pattern.test(u) || u.length < AUTH_RULES.min || u.length > AUTH_RULES.max)
      return { ok: false, msg: '用户名需为 3–20 位字母、数字或下划线' };
    if (p.length < AUTH_RULES.pwdMin || p.length > AUTH_RULES.pwdMax)
      return { ok: false, msg: '密码长度需为 6–20 位' };
    if (p !== c) return { ok: false, msg: '两次输入的密码不一致' };
    var l = this.getUsers();
    if (l.some(function (x) { return x.username === u; }))
      return { ok: false, msg: '该用户名已注册，请直接登录' };
    var user = { userId: 'u_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      username: u, password: p, openId: '', nickName: String(o.nickName || '').trim() || '新用户',
      createdAt: fmtTime(new Date()), source: 'password' };
    l.push(user); this.saveUsers(l); this.grantGift(user.userId); this.issueSession(user);
    return { ok: true, user: user, isNewUser: true };
  },
  loginWithPassword: function (n, p) {
    var l = this.getUsers(), u = null, name = String(n || '').trim();
    for (var i = 0; i < l.length; i++) if (l[i].username === name) { u = l[i]; break; }
    if (!u) return { ok: false, msg: '账号不存在，请先注册' };
    if (u.password !== p) return { ok: false, msg: '密码错误，请重试' };
    this.issueSession(u); return { ok: true, user: u, isNewUser: false };
  },
  loginWithWechat: function (o) {
    o = o || {};
    var oid = o.openId || WECHAT_MOCK_OPENID, l = this.getUsers(), u = null;
    for (var i = 0; i < l.length; i++) if (l[i].openId === oid) { u = l[i]; break; }
    var isNew = false;
    if (!u) {
      isNew = true;
      u = { userId: 'u_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
        username: '', password: '', openId: oid, nickName: String(o.nickName || '').trim() || '微信用户',
        createdAt: fmtTime(new Date()), source: 'wechat' };
      l.push(u); this.saveUsers(l); this.grantGift(u.userId);
    }
    this.issueSession(u); return { ok: true, user: u, isNewUser: isNew };
  },
  enterGuest: function () {
    this.clearSession();
    this.setSession({ token: '', userId: 'guest_' + Date.now(),
      expiresAt: Date.now() + AUTH_RULES.days * 24 * 3600 * 1000, isGuest: true });
  },
  logout: function () { this.clearSession(); },

  /* --- 积分流水 --- */
  getRecords: function () { return lsGet('creditRecords', []) || []; },
  addRecord: function (r) {
    var l = this.getRecords(); l.unshift(r);
    if (l.length > 100) l = l.slice(0, 100);
    lsSet('creditRecords', l); return l;
  },
  consumeCredits: function (amount, refId, desc) {
    var cur = this.getCredits(); if (cur < amount) return false;
    var a = cur - amount; this.setCredits(a);
    this.addRecord({ type: 'consume', change: -amount, balance: a, desc: desc || '加工消耗',
      time: fmtTime(new Date()), ref_id: refId || '' });
    return true;
  },
  refundCredits: function (amount, refId) {
    if (!(amount > 0)) return false;
    var a = this.getCredits() + amount; this.setCredits(a);
    this.addRecord({ type: 'refund', change: amount, balance: a, desc: '翻译失败退回',
      time: fmtTime(new Date()), ref_id: refId || '' });
    return true;
  },

  /* --- 充值订单（幂等） --- */
  getOrders: function () { return lsGet('rechargeOrders', []) || []; },
  saveOrders: function (l) { lsSet('rechargeOrders', l); },
  createOrder: function (pkg) {
    var s = this.getSession();
    var o = { orderNo: 'RO' + Date.now() + Math.random().toString(36).slice(2, 7).toUpperCase(),
      userId: s ? s.userId : '', packageId: pkg.id, price: pkg.price, credits: pkg.credits,
      status: 'created', createdAt: fmtTime(new Date()), paidAt: '' };
    var l = this.getOrders(); l.unshift(o); this.saveOrders(l); return o;
  },
  payOrder: function (no) {
    var l = this.getOrders();
    for (var i = 0; i < l.length; i++) {
      if (l[i].orderNo !== no) continue;
      if (l[i].status === 'paid') return { ok: true, already: true };
      l[i].status = 'paid'; l[i].paidAt = fmtTime(new Date()); this.saveOrders(l);
      var a = this.getCredits() + l[i].credits; this.setCredits(a);
      this.addRecord({ type: 'recharge', change: l[i].credits, balance: a,
        desc: '充值 ' + l[i].price + ' 元', time: l[i].paidAt, ref_id: no });
      return { ok: true, already: false, credits: l[i].credits };
    }
    return { ok: false, msg: '订单不存在' };
  },
  cancelOrder: function (no) {
    var l = this.getOrders();
    for (var i = 0; i < l.length; i++) if (l[i].orderNo === no && l[i].status === 'created') {
      l[i].status = 'canceled'; this.saveOrders(l); return true;
    }
    return false;
  },

  /* --- 任务历史 --- */
  getHistory: function () { return lsGet('history', []) || []; },
  addHistory: function (r) {
    var l = this.getHistory(); l.unshift(r);
    if (l.length > 50) l = l.slice(0, 50);
    lsSet('history', l); return r;
  },

  /* --- 书库：分类（pair）/ 分级（level）/ 关键词 / 学科 / 排序 --- */
  getBookById: function (id) {
    for (var i = 0; i < LIBRARY_BOOKS.length; i++) if (LIBRARY_BOOKS[i].id === id) return LIBRARY_BOOKS[i];
    return null;
  },
  /**
   * opts = { keyword, pair, level, subject, sort }
   *  - pair   '全部' 或 LIBRARY_PAIRS 中某一语言对（BR-30）
   *  - level  '' 或 LIBRARY_LEVELS 中某一难度（BR-31）
   *  - subject '全部学科' 或某一学科标签
   *  - sort   hot(下载量) / rating(评分) / new(年份)
   */
  searchBooks: function (o) {
    o = o || {};
    var kw = String(o.keyword || '').toLowerCase().replace(/\s+/g, '');
    var pair = o.pair || '全部', level = o.level || '', subject = o.subject || '全部学科', sort = o.sort || 'hot';
    var r = LIBRARY_BOOKS.filter(function (b) {
      if (pair && pair !== '全部' && b.pair !== pair) return false;
      if (level && b.level !== level) return false;
      if (subject && subject !== '全部学科' && b.category !== subject) return false;
      if (!kw) return true;
      var hay = (b.title + ' ' + b.titleOriginal + ' ' + b.author).toLowerCase().replace(/\s+/g, '');
      return hay.indexOf(kw) >= 0;
    });
    r = r.slice();
    r.sort(function (a, b) {
      if (sort === 'rating') return b.rating - a.rating;
      if (sort === 'new') return b.year - a.year;
      return b.downloads - a.downloads;
    });
    return r;
  },
  /** 按语言对统计册数（一级分类 Tab 用，AC-35） */
  countByPair: function (pair) {
    return (!pair || pair === '全部') ? LIBRARY_BOOKS.length :
      LIBRARY_BOOKS.filter(function (b) { return b.pair === pair; }).length;
  },
  /** 按难度分组成三个分区（AC-36） */
  groupByLevel: function (list) {
    var g = {}; LIBRARY_LEVELS.forEach(function (l) { g[l] = []; });
    (list || []).forEach(function (b) { if (g[b.level]) g[b.level].push(b); });
    return g;
  },
  /** 同语言对 · 同级别推荐（FR-I10） */
  sameLevelPicks: function (b, limit) {
    return LIBRARY_BOOKS.filter(function (x) {
      return x.id !== b.id && x.pair === b.pair && x.level === b.level;
    }).sort(function (a, c) { return c.downloads - a.downloads; }).slice(0, limit || 3);
  },

  /* --- 下载记录 / 书架（BR-26 幂等） --- */
  getDownloads: function () { return lsGet('library_downloads', []) || []; },
  saveDownloads: function (l) { lsSet('library_downloads', l); },
  getShelf: function () {
    var self = this;
    return this.getDownloads().map(function (d) { return { rec: d, book: self.getBookById(d.bookId) }; })
      .filter(function (x) { return !!x.book; }).reverse();
  },
  downloadBook: function (bookId) {
    var b = this.getBookById(bookId);
    if (!b) return { ok: false, msg: '图书不存在' };
    if (!this.isLoggedIn()) return { ok: false, msg: '需要登录', needLogin: true };
    var s = this.getSession(), uid = s ? s.userId : '';
    var l = this.getDownloads();
    for (var i = 0; i < l.length; i++) if (l[i].userId === uid && l[i].bookId === bookId)
      return { ok: true, free: true, cost: 0, book: b };
    if (this.getCredits() < RULES.downloadCost) return { ok: false, msg: '积分不足' };
    var refId = 'DL_' + Date.now() + '_' + bookId;
    this.consumeCredits(RULES.downloadCost, refId, '书库下载：' + b.title);
    l.unshift({ bookId: bookId, userId: uid, cost: RULES.downloadCost,
      time: fmtTime(new Date()), refId: refId });
    this.saveDownloads(l);
    return { ok: true, free: false, cost: RULES.downloadCost, book: b, refId: refId };
  },
  clearAll: function () {
    var self = this;
    DKEYS.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
    self.initCredits();
  }
};

/* =========================================================
   PCB · 页面外壳 / 导航 / 门禁 / 通用片段
   ========================================================= */
var PCB = {
  /** 解析 ?a=1&b=2 */
  qs: function () {
    var q = {}, s = location.search.replace(/^\?/, '');
    if (s) s.split('&').forEach(function (kv) {
      var a = kv.split('='); q[a[0]] = decodeURIComponent(a[1] || '');
    });
    return q;
  },
  /** 构造站内 URL，自动携带已有 query */
  href: function (file, params) {
    var parts = [];
    Object.keys(params || {}).forEach(function (k) {
      if (params[k]) parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
    });
    return file + (parts.length ? '?' + parts.join('&') : '');
  },
  toast: function (m) {
    var e = document.getElementById('toast'); if (!e) return;
    e.textContent = m; e.classList.add('show');
    clearTimeout(this._toastT);
    this._toastT = setTimeout(function () { e.classList.remove('show'); }, 2200);
  },
  navActive: function (name) {
    document.querySelectorAll('#nav a').forEach(function (a) {
      a.classList.toggle('on', a.getAttribute('data-nav') === name);
    });
  },
  headerHtml: function () {
    return '<div class="hdr"><div class="hdr-inner">' +
      '<a class="logo" href="index.html"><div class="logo-mark">双</div>' +
      '<div><span class="logo-name">双语图书制作工具</span><span class="logo-sub">PC Web · v2.4</span></div></a>' +
      '<nav class="nav" id="nav">' +
      '<a href="index.html" data-nav="library">双语书库</a>' +
      '<a href="upload.html" data-nav="upload">上传加工</a>' +
      '<a href="shelf.html" data-nav="shelf">我的书架</a>' +
      '<a href="wallet.html" data-nav="wallet">积分中心</a>' +
      '</nav>' +
      '<div class="hdr-right">' +
      '<span class="credit-chip">积分 <strong id="hdrCredits">—</strong></span>' +
      '<a class="acct-btn" id="hdrAccountBtn" href="login.html">' +
      '<span class="avatar" id="hdrAvatar">?</span>' +
      '<span class="acct-txt"><strong id="hdrName">未登录</strong><small id="hdrLabel">登录 / 注册后可用</small></span>' +
      '</a></div></div></div>';
  },
  /** 注入页头 + Toast + file:// 提示；active 为当前导航名 */
  init: function (active) {
    var h = document.getElementById('appHeader');
    if (h) h.innerHTML = this.headerHtml();
    if (!document.getElementById('toast')) {
      var t = document.createElement('div'); t.className = 'toast'; t.id = 'toast';
      document.body.appendChild(t);
    }
    if (location.protocol === 'file:') {
      var hint = document.createElement('div');
      hint.className = 'file-hint show';
      hint.innerHTML = '当前以 <code>file://</code> 直接打开，浏览器可能按文件隔离本地存储，导致登录态与积分不能跨页共享。' +
        '推荐在本目录执行 <code>python -m http.server 8000</code> 后访问 <code>http://localhost:8000/</code>（BR-33）。';
      var w = document.querySelector('.wrap');
      if (w) w.parentNode.insertBefore(hint, w);
      else document.body.appendChild(hint);
    }
    this.refreshHeader();
    if (active) this.navActive(active);
    PCDB.initCredits();
  },
  refreshHeader: function () {
    var logged = PCDB.isLoggedIn(), i = PCDB.getUserInfo() || {};
    var c = document.getElementById('hdrCredits'); if (!c) return;
    c.textContent = logged ? PCDB.getCredits() : '—';
    document.getElementById('hdrAvatar').textContent = logged ? (i.nickName || i.username || 'U').slice(0, 1) : '?';
    document.getElementById('hdrName').textContent = logged ? (i.nickName || i.username || '已登录') : '未登录';
    document.getElementById('hdrLabel').textContent = PCDB.getAccountLabel();
    var btn = document.getElementById('hdrAccountBtn');
    if (btn) btn.setAttribute('href', logged ? 'account.html' :
      this.href('login.html', { redirect: location.pathname.split('/').pop() + location.search }));
  },
  /** 多页版门禁：跳登录页并携带 redirect（FR-I04 / AC-38） */
  requireSession: function (action) {
    if (PCDB.isLoggedIn()) return true;
    this.toast((action || '该操作') + '需要登录后才能使用');
    setTimeout(function () {
      location.href = PCB.href('login.html', { redirect: location.pathname.split('/').pop() + location.search });
    }, 350);
    return false;
  },
  /** 登录成功后的回跳目标，防止被篡改成外部地址 */
  redirectTarget: function () {
    var r = this.qs().redirect || 'index.html';
    return /^https?:|^javascript:/i.test(r) ? 'index.html' : r;
  },
  /* ---- 通用视图片段 ---- */
  levelBadge: function (lv) { return '<span class="level-badge lv-' + lv + '">' + lv + '</span>'; },
  pairBadge: function (p) { return '<span class="tag-pair">' + esc(p) + '</span>'; },
  subjectBadge: function (c) { return '<span class="tag-subject">' + esc(c) + '</span>'; },
  bookCard: function (b) {
    return '<div class="book" onclick="location.href=\'book.html?id=' + b.id + '\'">' +
      '<div class="cover" style="background:' + b.coverBg + '">' + b.coverIcon +
      '<span class="price">' + RULES.downloadCost + ' 积分</span></div>' +
      '<div class="book-body"><div class="book-title">' + esc(b.title) + '</div>' +
      '<div class="book-orig">' + esc(b.titleOriginal) + '</div>' +
      '<div class="book-author">' + esc(b.author) + ' · ' + esc(b.lang) + ' · ' + b.year + '</div>' +
      '<div class="book-badges">' + this.levelBadge(b.level) + this.pairBadge(b.pair) + this.subjectBadge(b.category) + '</div>' +
      '<div class="book-meta"><span>↓ ' + b.downloads.toLocaleString() + ' 次下载</span><span>★ ' + b.rating + '</span></div>' +
      '</div></div>';
  },
  kv: function (k, v) { return '<div class="kv"><span>' + k + '</span><span>' + esc(v) + '</span></div>'; },
  recordRow: function (r) {
    var plus = r.change > 0;
    return '<div class="rec"><div><div class="d">' + esc(r.desc) + '</div>' +
      '<div class="m">' + r.time + ' · 余额 ' + r.balance +
      (r.ref_id ? ' · ' + esc(String(r.ref_id).slice(-8)) : '') + '</div></div>' +
      '<div class="v' + (plus ? ' plus' : '') + '">' + (plus ? '+' : '') + r.change + '</div></div>';
  }
};
