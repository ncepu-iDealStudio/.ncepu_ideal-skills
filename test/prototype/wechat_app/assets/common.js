/* ==========================================================================
   微信小程序静态原型 · 多页面版公共脚本
   - 每个页面独立一个 HTML 文件，本文件只负责：导航渲染 + 提示 + 各页交互
   - 新增页面：1) 新建 xxx.html（body data-page="xxx"）
                2) 在 FILES / NAV_ITEMS 里登记
                3) 需要底部 tab 再加进 TABS
   ========================================================================== */

/* 页面 id -> 文件名（书库即默认首页 index.html） */
const FILES = {
    login: 'login.html', register: 'register.html', translate: 'translate.html',
    library: 'index.html', book: 'book.html', shelf: 'shelf.html',
    history: 'history.html', preview: 'preview.html', wallet: 'wallet.html',
    records: 'records.html', recharge: 'recharge.html', profile: 'profile.html',
    help: 'help.html', about: 'about.html', home: 'home.html'
};

/* 左侧切换器条目（顺序即展示顺序） */
const NAV_ITEMS = [
    { id: 'login', label: '01 登录' },
    { id: 'register', label: '02 注册' },
    { id: 'translate', label: '03 翻译主页' },
    { id: 'library', label: '04 双语书库（首页）' },
    { id: 'book', label: '05 图书详情' },
    { id: 'shelf', label: '06 我的书架' },
    { id: 'history', label: '07 历史记录' },
    { id: 'preview', label: '08 结果预览' },
    { id: 'wallet', label: '09 积分钱包' },
    { id: 'records', label: '10 积分明细' },
    { id: 'recharge', label: '11 充值' },
    { id: 'profile', label: '12 我的 / 设置' },
    { id: 'help', label: '13 帮助' },
    { id: 'about', label: '14 关于' },
    { id: 'home', label: '附 首页工作台' }
];

/* 底部 tabBar（书库 / 历史 / 翻译[居中突出] / 钱包 / 我的） */
const TABS = [
    { id: 'library', label: '书库', svg: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" stroke-width="2"/><path stroke-linecap="round" stroke-width="2" d="M20 20l-4-4"/></svg>' },
    { id: 'history', label: '历史', svg: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" stroke-width="2"/><path stroke-linecap="round" stroke-width="2" d="M12 8v5l3 2"/></svg>' },
    { id: 'translate', label: '翻译', center: true },
    { id: 'wallet', label: '钱包', svg: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="2.5" stroke-width="2"/><path stroke-linecap="round" stroke-width="2" d="M3 10h18"/></svg>' },
    { id: 'profile', label: '我的', svg: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>' }
];

const CENTER_SVG = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 4v16m8-8H4"/></svg>';

/* 子页面归属哪个 tabBar 项 */
const TAB_MAP = {
    translate: 'translate', home: 'translate', login: 'translate', register: 'translate',
    library: 'library', book: 'library',
    history: 'history', preview: 'history',
    wallet: 'wallet', records: 'wallet', recharge: 'wallet',
    profile: 'profile', shelf: 'profile', help: 'profile', about: 'profile'
};

function currentPage() {
    return document.body.dataset.page || 'library';
}

/* 跳转到另一个页面 */
function go(page) {
    const file = FILES[page];
    if (file) location.href = file;
}

/* 兼容页面内容里原有的 onclick="showPage('xxx')" */
function showPage(page) {
    go(page);
}

function renderNav() {
    const box = document.getElementById('switcher');
    if (!box) return;
    const cur = currentPage();
    let html = '<div class="switcher-title">小程序页面 · 14</div>';
    NAV_ITEMS.forEach(item => {
        const cls = item.id === cur ? ' class="active"' : '';
        html += '<a href="' + FILES[item.id] + '"' + cls + '>' + item.label + '</a>';
    });
    box.innerHTML = html;
}

function renderTabbar() {
    const box = document.getElementById('tabbar');
    if (!box) return;
    const cur = TAB_MAP[currentPage()] || '';
    let html = '<div class="flex items-center justify-around">';
    TABS.forEach(tab => {
        const on = tab.id === cur ? ' active' : '';
        if (tab.center) {
            html += '<a href="' + FILES[tab.id] + '" class="tab-item tab-item-center' + on + '">'
                + '<div class="tab-center-flat">' + CENTER_SVG + '</div>'
                + '<span class="tab-center-label">' + tab.label + '</span></a>';
        } else {
            html += '<a href="' + FILES[tab.id] + '" class="tab-item' + on + '">'
                + tab.svg
                + '<span class="text-xs font-medium">' + tab.label + '</span></a>';
        }
    });
    html += '</div><div class="home-indicator"></div>';
    box.innerHTML = html;
}

/* ==================== 轻提示 ==================== */
        let toastTimer = null;
        function toast(msg) {
            const box = document.getElementById('toast');
            if (!box) return;
            box.textContent = msg;
            box.classList.add('on');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => box.classList.remove('on'), 1600);
        }

        /* ==================== 登录页 ==================== */
        function switchLoginMode(el, mode) {
            el.parentNode.querySelectorAll('.lp-tab').forEach(t => t.classList.remove('on'));
            el.classList.add('on');
            const wechat = mode === 'wechat';
            document.getElementById('lp-wechat').style.display = wechat ? 'block' : 'none';
            document.getElementById('lp-password').style.display = wechat ? 'none' : 'block';
            document.getElementById('lp-login-btn').textContent = wechat ? '微信一键登录' : '登录';
        }

        function toggleAgree() {
            const circle = document.getElementById('lp-agree-circle');
            const on = circle.classList.toggle('on');
            circle.textContent = on ? '✓' : '';
            document.getElementById('lp-login-btn').classList.toggle('off', !on);
        }

        function doLogin() {
            if (!document.getElementById('lp-agree-circle').classList.contains('on')) {
                toast('请先勾选并同意《隐私政策》');
                return;
            }
            toast('登录成功，赠送 10 积分（演示）');
            setTimeout(() => showPage('translate'), 700);
        }

        /* ==================== 书库筛选 ==================== */
        const lbState = { pair: '全部', level: '全部级别', subject: '全部学科' };

        function txt(root, sel) {
            const el = root.querySelector(sel);
            return el ? (el.textContent || '').trim() : '';
        }

        function applyBookFilter() {
            const page = document.getElementById('page-library');
            if (!page) return;
            let visible = 0;
            page.querySelectorAll('.tpl-book').forEach(card => {
                const okPair = lbState.pair === '全部' || txt(card, '.tpl-badge-pair') === lbState.pair;
                const okLevel = lbState.level === '全部级别' || txt(card, '.tpl-badge-level') === lbState.level;
                const okSubject = lbState.subject === '全部学科' || txt(card, '.tpl-level-note') === lbState.subject;
                const ok = okPair && okLevel && okSubject;
                card.style.display = ok ? 'flex' : 'none';
                if (ok) visible++;
            });
            const hint = document.getElementById('lib-empty');
            if (hint) hint.style.display = visible ? 'none' : 'block';
        }

        function initLibraryFilter() {
            const page = document.getElementById('page-library');
            if (!page) return;

            const hint = document.createElement('div');
            hint.id = 'lib-empty';
            hint.className = 'text-center text-xs text-gray-400 py-4';
            hint.style.display = 'none';
            hint.textContent = '当前筛选条件下没有匹配书目（静态稿仅节选 7 本）';
            page.appendChild(hint);

            const groups = [
                { sel: '.tpl-pair-tab', key: 'pair' },
                { sel: '.tpl-level-chip', key: 'level' },
                { sel: '.tpl-chip', key: 'subject' }
            ];
            groups.forEach(g => {
                page.querySelectorAll(g.sel).forEach(el => {
                    el.addEventListener('click', () => {
                        page.querySelectorAll(g.sel).forEach(x => x.classList.remove('active'));
                        el.classList.add('active');
                        lbState[g.key] = (el.childNodes[0].textContent || '').trim();
                        applyBookFilter();
                    });
                });
            });
        }

        /* ==================== 翻译主页：选文件 + 进度 ==================== */
        const MOCK_FILES = [
            { name: '傲慢与偏见.pdf', lang: '英语' },
            { name: '新概念英语 第三册.epub', lang: '英语' },
            { name: '人间失格.docx', lang: '日语' }
        ];

        function addMockFile() {
            const list = document.getElementById('file-list');
            const n = list.querySelectorAll('.up-file').length;
            if (n >= MOCK_FILES.length) { toast('原型最多演示 3 个文件'); return; }

            const item = MOCK_FILES[n];
            const card = document.createElement('div');
            card.className = 'up-file';
            card.innerHTML =
                '<div class="ic">📄</div>' +
                '<div style="flex:1;min-width:0;">' +
                    '<div class="nm truncate">' + item.name + '</div>' +
                    '<div class="mt">' + item.lang + ' · 待翻译 · 消耗 10 积分</div>' +
                    '<div class="up-bar"><i></i></div>' +
                '</div>' +
                '<div style="font-size:13px;color:#9ca3af;cursor:pointer;" onclick="removeFile(this)">✕</div>';
            list.appendChild(card);
            updateFileCount();
            toast('已添加文件：' + item.name);
        }

        function removeFile(el) {
            const card = el.closest('.up-file');
            if (card) card.remove();
            updateFileCount();
        }

        function updateFileCount() {
            const n = document.querySelectorAll('#file-list .up-file').length;
            document.getElementById('file-count').textContent = n + ' 个文件';
            document.getElementById('file-empty').style.display = n ? 'none' : 'block';
            const btn = document.getElementById('btn-start');
            btn.disabled = n === 0;
            btn.className = n === 0 ? 'btn-disabled' : 'btn-primary';
            if (n === 0) btn.textContent = '开始翻译';
        }

        function startTranslate() {
            const cards = document.querySelectorAll('#file-list .up-file');
            if (!cards.length) { toast('请先选择文件'); return; }

            const btn = document.getElementById('btn-start');
            btn.disabled = true;
            btn.textContent = '处理中...';

            let i = 0;
            const runNext = () => {
                if (i >= cards.length) {
                    btn.textContent = '翻译完成';
                    toast('全部翻译完成，可去「历史记录 / 结果预览」查看（演示）');
                    return;
                }
                const card = cards[i];
                const bar = card.querySelector('.up-bar i');
                const meta = card.querySelector('.mt');
                let p = 0;
                const timer = setInterval(() => {
                    p += 10;
                    bar.style.width = p + '%';
                    if (p >= 100) {
                        clearInterval(timer);
                        meta.textContent = '翻译完成 · 点击查看结果';
                        card.style.cursor = 'pointer';
                        card.onclick = () => showPage('preview');
                        i++;
                        runNext();
                    }
                }, 80);
            };
            runNext();
        }

        /* ==================== 钱包套餐 / 积分明细 ==================== */
        function selectPkg(el) {
            el.parentNode.querySelectorAll('.wal-pkg').forEach(x => x.classList.remove('on'));
            el.classList.add('on');
            toast('已选择该充值套餐');
        }

        function filterRecords(el, type) {
            el.parentNode.querySelectorAll('div').forEach(d => d.classList.remove('on'));
            el.classList.add('on');
            document.querySelectorAll('#page-records .rec-item').forEach(item => {
                item.style.display = (type === 'all' || item.dataset.type === type) ? 'flex' : 'none';
            });
        }

        /* ==================== 通用行点击绑定 ==================== */
        function bindRows(scope, map) {
            const page = document.getElementById(scope);
            if (!page) return;
            page.querySelectorAll('.card-hover').forEach(row => {
                const label = (row.textContent || '').replace(/\s+/g, '');
                for (const key in map) {
                    if (label.indexOf(key) >= 0) {
                        row.addEventListener('click', () => {
                            if (key === '退出登录') toast('已退出登录（演示）');
                            showPage(map[key]);
                        });
                        return;
                    }
                }
            });
        }

        function initRows() {
            bindRows('page-profile', {
                '我的书架': 'shelf', '充值积分': 'recharge', '积分明细': 'records',
                '钱包与套餐': 'wallet', '退出登录': 'login', '帮助文档': 'help', '关于本程序': 'about'
            });
            bindRows('page-home', {
                '我的钱包': 'wallet', '历史记录': 'history', '帮助中心': 'help', '我的': 'profile'
            });
            document.querySelectorAll('#page-recharge .plan-card').forEach(card => {
                card.addEventListener('click', () => {
                    document.querySelectorAll('#page-recharge .plan-card').forEach(c => c.classList.remove('selected'));
                    card.classList.add('selected');
                });
            });
        }

        /* ==================== 初始化 ==================== */
renderNav();
renderTabbar();
initLibraryFilter();
initRows();
