
    // =========================================================
    // STATE & SEED DATA (Matched to Figma HI-FI · My Fried Chicken)
    // =========================================================
    const DRINK_OPTIONS = ['Coca-Cola', 'Fanta', 'Sprite', 'Teh Botol Sosro'];
    const CHICKEN_OPTIONS = ['Crispy', 'Spicy'];

    const PAGE_ROLE = document.body.dataset.role;
    const ROLE_START_VIEWS = { kasir: 'kasir-pos', dapur: 'dapur-queue', owner: 'owner-menu' };
    if (!Object.prototype.hasOwnProperty.call(ROLE_START_VIEWS, PAGE_ROLE)) {
      throw new Error('Role halaman tidak valid.');
    }

    const state = {
      role: PAGE_ROLE,
      view: ROLE_START_VIEWS[PAGE_ROLE],
      // Views:
      // Kasir: 'kasir-pos', 'kasir-pay', 'kasir-success', 'kasir-tables', 'kasir-summary'
      // Dapur: 'dapur-queue', 'dapur-detail', 'dapur-stock', 'dapur-stock-edit'
      // Owner: 'owner-menu', 'owner-menu-form', 'owner-cat', 'owner-pred', 'owner-fee', 'owner-profit', 'owner-profit-compare', 'owner-trend', 'owner-trend-compare'

      fees: { tax: 10, service: 5, savedBanner: false },

      categories: [
        'Ayam',
        'Burger',
        'Snack',
        'Minuman Hangat',
        'Minuman Dingin',
        'Paket Murah',
        'Promo Bulan Ini'
      ],

      predicates: [
        'Best Seller',
        'New Menu',
        'Pedas',
        'Recommended'
      ],

      menus: [
        {
          id: 'm1',
          name: 'Ayam Crispy',
          type: 'Satuan',
          kind: 'Makanan',
          price: 15000,
          cost: 9000,
          categories: ['Ayam', 'Promo Bulan Ini'],
          predicates: ['Best Seller', 'Pedas'],
          desc: 'Ayam goreng tepung renyah.',
          posCategory: 'Ayam',
          photo: null
        },
        {
          id: 'm2',
          name: 'Ayam Spicy',
          type: 'Satuan',
          kind: 'Makanan',
          price: 15000,
          cost: 9500,
          categories: ['Ayam'],
          predicates: ['Pedas'],
          desc: 'Ayam goreng bercita rasa pedas.',
          posCategory: 'Ayam',
          photo: null
        },
        {
          id: 'm3',
          name: 'PaNas 1',
          type: 'Paket',
          kind: 'Paket',
          price: 25000,
          cost: 16000,
          categories: ['Paket Murah'],
          predicates: ['Best Seller'],
          desc: '1 ayam, 1 nasi, 1 minuman',
          posCategory: 'Paket',
          photo: null,
          packageComponents: [
            { id: 'c1', label: 'Ayam', mode: 'choice', options: ['Ayam Crispy', 'Ayam Spicy'], qty: 1 },
            { id: 'c2', label: 'Nasi Putih', mode: 'fixed', options: ['Nasi Putih'], qty: 1 },
            { id: 'c3', label: 'Minuman', mode: 'choice', options: ['Coca-Cola', 'Fanta', 'Sprite', 'Teh Botol Sosro'], qty: 1 }
          ]
        },
        {
          id: 'm4',
          name: 'Chicken Burger',
          type: 'Satuan',
          kind: 'Makanan',
          price: 20000,
          cost: 12000,
          categories: ['Burger'],
          predicates: ['Recommended'],
          desc: 'Burger dengan isian ayam crispy dan saus spesial.',
          posCategory: 'Ayam',
          photo: null
        },
        {
          id: 'm5',
          name: 'Coca-Cola',
          type: 'Satuan',
          kind: 'Minuman',
          price: 8000,
          cost: 4000,
          categories: ['Minuman Dingin'],
          predicates: [],
          desc: 'Minuman soda dingin menyegarkan.',
          posCategory: 'Minuman',
          photo: null
        },
        {
          id: 'm6',
          name: 'PaNas Spesial',
          type: 'Paket',
          kind: 'Paket',
          price: 40000,
          cost: 26000,
          categories: ['Promo Bulan Ini'],
          predicates: ['Recommended'],
          desc: '2 ayam, nasi, kentang, minuman',
          posCategory: 'Paket',
          photo: null,
          packageComponents: [
            { id: 'cs1', label: 'Ayam', mode: 'choice', options: ['Ayam Crispy', 'Ayam Spicy'], qty: 2 },
            { id: 'cs2', label: 'Nasi Putih', mode: 'fixed', options: ['Nasi Putih'], qty: 1 },
            { id: 'cs3', label: 'Kentang Goreng', mode: 'fixed', options: ['Kentang Goreng'], qty: 1 },
            { id: 'cs4', label: 'Minuman', mode: 'choice', options: ['Coca-Cola', 'Fanta', 'Sprite', 'Teh Botol Sosro'], qty: 1 }
          ]
        },
        {
          id: 'm7',
          name: 'PaNas 2 with Rice',
          type: 'Paket',
          kind: 'Paket',
          price: null,
          cost: 22000,
          categories: ['Paket Murah'],
          predicates: [],
          desc: '2 ayam, 1 nasi, 1 minuman',
          posCategory: 'Paket',
          photo: null,
          packageComponents: [
            { id: 'c2r1', label: 'Ayam', mode: 'choice', options: ['Ayam Crispy', 'Ayam Spicy'], qty: 2 },
            { id: 'c2r2', label: 'Nasi Putih', mode: 'fixed', options: ['Nasi Putih'], qty: 1 },
            { id: 'c2r3', label: 'Minuman', mode: 'choice', options: ['Coca-Cola', 'Fanta', 'Sprite', 'Teh Botol Sosro'], qty: 1 }
          ]
        },
        {
          id: 'm8',
          name: 'PaNas 2 with Fries',
          type: 'Paket',
          kind: 'Paket',
          price: null,
          cost: 23000,
          categories: ['Paket Murah'],
          predicates: [],
          desc: '2 ayam, 1 kentang, 1 minuman',
          posCategory: 'Paket',
          photo: null,
          packageComponents: [
            { id: 'c2f1', label: 'Ayam', mode: 'choice', options: ['Ayam Crispy', 'Ayam Spicy'], qty: 2 },
            { id: 'c2f2', label: 'Kentang Goreng', mode: 'fixed', options: ['Kentang Goreng'], qty: 1 },
            { id: 'c2f3', label: 'Minuman', mode: 'choice', options: ['Coca-Cola', 'Fanta', 'Sprite', 'Teh Botol Sosro'], qty: 1 }
          ]
        }
      ],

      // Extra catalog items for Package Builder & Trends
      extraCatalog: ['Nasi Putih', 'Kentang Goreng', 'Fanta', 'Sprite', 'Teh Botol Sosro', 'Iced Lychee Tea', 'Chicken Snack Wrap', 'Fanta MfFloat'],

      // Kasir POS state
      pos: {
        orderType: 'Dine In', // 'Dine In' | 'Take Away'
        search: '',
        category: 'Semua',
        cart: [
          { uid: 'ci1', menuId: 'm3', name: 'PaNas 1', type: 'Paket', kind: 'Paket', price: 25000, qty: 2, variantChicken: 'Crispy', variantDrink: 'Coca-Cola' },
          { uid: 'ci2', menuId: 'm1', name: 'Ayam Crispy', type: 'Satuan', kind: 'Makanan', price: 15000, qty: 2 },
          { uid: 'ci3', menuId: 'm4', name: 'Chicken Burger', type: 'Satuan', kind: 'Makanan', price: 20000, qty: 1 }
        ],
        payMethod: 'Tunai', // 'Tunai' | 'QR' | 'Kartu'
        cashPaid: 150000,
        payFailed: false,
        lastOrder: null,
        selectedTable: '05',
        tableMode: 'order' // 'order' (after payment) | 'manage' (from sidebar)
      },

      // Tables 01 - 12
      tables: [
        { num: '01', status: 'occupied', orderCode: 'PSN-041126000' },
        { num: '02', status: 'empty', orderCode: null },
        { num: '03', status: 'occupied', orderCode: 'PSN-041125998' },
        { num: '04', status: 'empty', orderCode: null },
        { num: '05', status: 'empty', orderCode: null },
        { num: '06', status: 'empty', orderCode: null },
        { num: '07', status: 'empty', orderCode: null },
        { num: '08', status: 'occupied', orderCode: 'PSN-041125995' },
        { num: '09', status: 'empty', orderCode: null },
        { num: '10', status: 'occupied', orderCode: 'PSN-041125992' },
        { num: '11', status: 'empty', orderCode: null },
        { num: '12', status: 'empty', orderCode: null }
      ],

      // Kitchen Queue (12 Active Orders across 4 pages + completed list)
      nextOrderSeq: 13,
      orders: [
        {
          code: 'PSN-041126001',
          type: 'Dine In',
          time: '12:30',
          date: '4 Nov 2026',
          table: '05',
          payMethod: 'Tunai',
          total: 115000,
          completed: false,
          groups: [
            {
              title: 'PaNas 1', isPackage: true, qty: 2,
              tasks: [
                { id: 't1', name: 'Ayam Crispy', qty: 2, done: false },
                { id: 't2', name: 'Nasi Putih', qty: 2, done: true },
                { id: 't3', name: 'Coca-Cola', qty: 2, done: true }
              ]
            },
            {
              title: 'Ayam Crispy', isPackage: false, qty: 2,
              tasks: [{ id: 't4', name: 'Ayam Crispy', qty: 2, done: false }]
            },
            {
              title: 'Chicken Burger', isPackage: false, qty: 1,
              tasks: [{ id: 't5', name: 'Chicken Burger', qty: 1, done: false }]
            }
          ]
        },
        {
          code: 'PSN-041126002',
          type: 'Take Away',
          time: '12:34',
          date: '4 Nov 2026',
          table: null,
          payMethod: 'QR',
          total: 86250,
          completed: false,
          groups: [
            {
              title: 'PaNas 1', isPackage: true, qty: 3,
              tasks: [
                { id: 't21', name: 'Ayam Crispy', qty: 3, done: false },
                { id: 't22', name: 'Nasi Putih', qty: 3, done: false },
                { id: 't23', name: 'Sprite', qty: 3, done: false }
              ]
            }
          ]
        },
        {
          code: 'PSN-041126003',
          type: 'Dine In',
          time: '12:38',
          date: '4 Nov 2026',
          table: '07',
          payMethod: 'Kartu',
          total: 143750,
          completed: false,
          groups: [
            {
              title: 'PaNas 1', isPackage: true, qty: 5,
              tasks: [
                { id: 't31', name: 'Ayam Spicy', qty: 5, done: false },
                { id: 't32', name: 'Nasi Putih', qty: 5, done: false },
                { id: 't33', name: 'Fanta', qty: 5, done: false }
              ]
            }
          ]
        },
        ...Array.from({ length: 9 }, (_, i) => {
          const num = String(i + 4).padStart(3, '0');
          const isDineIn = i % 2 === 0;
          const tbl = isDineIn ? String((i % 6) + 1).padStart(2, '0') : null;
          const mins = 40 + i * 3;
          const hh = 12 + Math.floor(mins / 60);
          const mm = String(mins % 60).padStart(2, '0');
          return {
            code: `PSN-041126${num}`,
            type: isDineIn ? 'Dine In' : 'Take Away',
            time: `${hh}:${mm}`,
            date: '4 Nov 2026',
            table: tbl,
            payMethod: i % 3 === 0 ? 'Tunai' : (i % 3 === 1 ? 'QR' : 'Kartu'),
            total: 57500 + (i * 11500),
            completed: false,
            groups: [
              {
                title: i % 2 === 0 ? 'PaNas 1' : 'PaNas Spesial',
                isPackage: true,
                qty: (i % 2) + 1,
                tasks: [
                  { id: `tx${num}a`, name: i % 2 === 0 ? 'Ayam Crispy' : 'Ayam Spicy', qty: (i % 2) + 1, done: i === 1 },
                  { id: `tx${num}b`, name: 'Nasi Putih', qty: (i % 2) + 1, done: false },
                  { id: `tx${num}c`, name: i % 2 === 0 ? 'Coca-Cola' : 'Teh Botol Sosro', qty: (i % 2) + 1, done: false }
                ]
              }
            ]
          };
        })
      ],

      // Dapur UI state
      dapur: {
        queueTab: 'active', // 'active' | 'completed'
        page: 1,
        selectedOrderCode: 'PSN-041126001',
        stockFilter: 'Semua',
        editingStockId: null,
        stockDelta: 5
      },

      // Ready-to-serve stocks
      stocks: [
        { id: 's1', name: 'Ayam Spicy', current: 2, needed: 5 },
        { id: 's2', name: 'Ayam Crispy', current: 10, needed: 7 },
        { id: 's3', name: 'Nasi Putih', current: 12, needed: 10 },
        { id: 's4', name: 'Chicken Burger', current: 5, needed: 1 },
        { id: 's5', name: 'Kentang Goreng', current: 8, needed: 6 }
      ],

      // Owner UI state
      owner: {
        menuSearch: '',
        menuTypeFilter: 'Semua',
        formMode: 'satuan', // 'satuan' | 'paket'
        editingMenuId: null,
        formDraft: null,
        catSearch: '',
        catEditIndex: null,
        catInput: '',
        predSearch: '',
        predEditIndex: null,
        predInput: '',

        // Profit Report
        profitGranularity: 'Rentang khusus', // 'Mingguan' | 'Bulanan' | 'Tahunan' | 'Rentang khusus'
        profitStart: '2026-11-03',
        profitEnd: '2026-11-09',
        compareStart: '2026-10-27',
        compareEnd: '2026-11-02',

        // Trend Menu
        trendGranularity: 'Rentang khusus',
        trendStart: '2026-11-03',
        trendEnd: '2026-11-09',
        trendMenu1: 'Ayam Crispy',
        trendMenu2: 'Ayam Spicy',
        trendCompareGranularity: 'Rentang khusus'
      }
    };

    // Profit datasets per granularity
    const PROFIT_DATA = {
      'Rentang khusus': {
        duration: '7 hari',
        rangeLabel: '3–9 Nov 2026',
        compareLabel: '27 Okt–2 Nov 2026',
        maxY: 240,
        unit: 'Keuntungan (ribu rupiah)',
        points: [
          { label: '3 Nov', cmpLabel: '3 Nov / 27 Okt', val: 120, cmp: 100 },
          { label: '4 Nov', cmpLabel: '4 Nov / 28 Okt', val: 180, cmp: 140 },
          { label: '5 Nov', cmpLabel: '5 Nov / 29 Okt', val: 150, cmp: 120 },
          { label: '6 Nov', cmpLabel: '6 Nov / 30 Okt', val: 200, cmp: 160 },
          { label: '7 Nov', cmpLabel: '7 Nov / 31 Okt', val: 140, cmp: 130 },
          { label: '8 Nov', cmpLabel: '8 Nov / 1 Nov', val: 190, cmp: 160 },
          { label: '9 Nov', cmpLabel: '9 Nov / 2 Nov', val: 220, cmp: 190 }
        ]
      },
      'Mingguan': {
        duration: '7 hari (Senin–Minggu)',
        rangeLabel: '2–8 Nov 2026',
        compareLabel: '26 Okt–1 Nov 2026',
        maxY: 240,
        unit: 'Keuntungan (ribu rupiah)',
        points: [
          { label: 'Sen', cmpLabel: 'Sen', val: 135, cmp: 115 },
          { label: 'Sel', cmpLabel: 'Sel', val: 160, cmp: 135 },
          { label: 'Rab', cmpLabel: 'Rab', val: 145, cmp: 130 },
          { label: 'Kam', cmpLabel: 'Kam', val: 195, cmp: 155 },
          { label: 'Jum', cmpLabel: 'Jum', val: 210, cmp: 175 },
          { label: 'Sab', cmpLabel: 'Sab', val: 235, cmp: 205 },
          { label: 'Min', cmpLabel: 'Min', val: 220, cmp: 185 }
        ]
      },
      'Bulanan': {
        duration: '30 hari (Nov 2026)',
        rangeLabel: 'Nov 2026',
        compareLabel: 'Okt 2026',
        maxY: 1600,
        unit: 'Keuntungan (ribu rupiah)',
        points: [
          { label: 'Minggu 1', cmpLabel: 'M1', val: 1200, cmp: 1050 },
          { label: 'Minggu 2', cmpLabel: 'M2', val: 1340, cmp: 1180 },
          { label: 'Minggu 3', cmpLabel: 'M3', val: 1150, cmp: 1090 },
          { label: 'Minggu 4', cmpLabel: 'M4', val: 1480, cmp: 1290 }
        ]
      },
      'Tahunan': {
        duration: '12 bulan (2026)',
        rangeLabel: 'Tahun 2026',
        compareLabel: 'Tahun 2025',
        maxY: 6000,
        unit: 'Keuntungan (ribu rupiah)',
        points: [
          { label: 'Q1', cmpLabel: 'Q1', val: 4200, cmp: 3650 },
          { label: 'Q2', cmpLabel: 'Q2', val: 4850, cmp: 4100 },
          { label: 'Q3', cmpLabel: 'Q3', val: 5100, cmp: 4450 },
          { label: 'Q4', cmpLabel: 'Q4', val: 5650, cmp: 4900 }
        ]
      }
    };

    // Menu Trend datasets
    const TREND_MENUS = {
      'Ayam Crispy': { category: 'Ayam', daily: [40, 45, 38, 52, 48, 42, 55] }, // sum 320
      'Ayam Spicy': { category: 'Ayam', daily: [36, 39, 35, 44, 41, 40, 45] }, // sum 280
      'PaNas 1': { category: 'Paket Murah', daily: [26, 30, 28, 34, 31, 29, 32] }, // sum 210
      'Chicken Burger': { category: 'Burger', daily: [20, 22, 21, 27, 25, 24, 26] }, // sum 165
      'PaNas Spesial': { category: 'Promo Bulan Ini', daily: [18, 21, 19, 24, 22, 21, 23] }, // sum 148
      'Coca-Cola': { category: 'Minuman Dingin', daily: [7, 8, 7, 9, 8, 8, 9] }, // sum 56
      'PaNas 2 with Fries': { category: 'Paket Murah', daily: [5, 6, 5, 7, 6, 6, 7] }, // sum 42
      'Fanta MfFloat': { category: 'Minuman Dingin', daily: [4, 5, 4, 6, 5, 5, 6] }, // sum 35
      'Chicken Snack Wrap': { category: 'Snack', daily: [3, 3, 3, 4, 4, 3, 4] }, // sum 24
      'Iced Lychee Tea': { category: 'Minuman Dingin', daily: [2, 3, 2, 3, 3, 2, 3] } // sum 18
    };
    const TREND_DAYS = ['3 Nov', '4 Nov', '5 Nov', '6 Nov', '7 Nov', '8 Nov', '9 Nov'];

    // =========================================================
    // HELPERS
    // =========================================================
    function formatRp(num) {
      if (num === null || num === undefined || isNaN(num)) return 'Belum diatur';
      const sign = num < 0 ? '-' : '';
      const abs = Math.round(Math.abs(num));
      return sign + 'Rp' + abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }

    function escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function getCartSummary() {
      const subtotal = state.pos.cart.reduce((s, item) => s + item.price * item.qty, 0);
      const tax = Math.round(subtotal * (state.fees.tax / 100));
      const service = Math.round(subtotal * (state.fees.service / 100));
      const total = subtotal + tax + service;
      return { subtotal, tax, service, total };
    }

    function getOrderProgress(order) {
      let done = 0;
      let total = 0;
      order.groups.forEach(g => {
        g.tasks.forEach(t => {
          total++;
          if (t.done) done++;
        });
      });
      return { done, total };
    }

    function getOrderStatusLabel(order) {
      const { done, total } = getOrderProgress(order);
      if (done === total && total > 0) return 'Selesai';
      if (done > 0) return 'Sebagian Selesai';
      return 'Dalam Proses';
    }

    function showToast(title, message, type = 'success') {
      const root = document.getElementById('toast-root');
      const el = document.createElement('div');
      el.className = 'toast' + (type === 'error' ? ' error' : '');
      el.innerHTML = `
        <div style="display:flex;gap:10px;align-items:flex-start;">
          <div style="font-weight:700;color:${type === 'error' ? 'var(--danger)' : 'var(--success-600)'};font-size:15px;line-height:1.2;">${type === 'error' ? '!' : '✓'}</div>
          <div>
            <div style="font-weight:700;font-size:13.5px;color:var(--text-primary);">${escapeHtml(title)}</div>
            ${message ? `<div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">${escapeHtml(message)}</div>` : ''}
          </div>
        </div>
        <button onclick="this.parentElement.remove()" style="background:none;border:none;font-size:16px;color:var(--text-muted);line-height:1;">×</button>
      `;
      root.appendChild(el);
      setTimeout(() => { if (el.parentElement) el.remove(); }, 3800);
    }

    function closeModal() {
      document.getElementById('modal-root').innerHTML = '';
    }

    function setView(view) {
      if (typeof view !== 'string' || !view.startsWith(state.role + '-')) {
        showToast('Akses ditolak', 'Halaman ini tidak tersedia untuk role saat ini.', 'error');
        return;
      }
      state.view = view;
      render();
    }


    const SHARED_STATE_KEY = 'my-fried-chicken-shared-v1';
    const SHARED_STATE_FIELDS = ['fees', 'categories', 'predicates', 'menus', 'tables', 'nextOrderSeq', 'orders', 'stocks'];
    let sharedStorageWarningShown = false;

    function reportSharedStorageError(action, error) {
      console.error(`Gagal ${action} data antar-role.`, error);
      if (!sharedStorageWarningShown) {
        sharedStorageWarningShown = true;
        showToast('Penyimpanan antar-role bermasalah', 'Perubahan mungkin tidak terlihat pada halaman role lain.', 'error');
      }
    }

    function applySharedState(serialized) {
      try {
        const shared = JSON.parse(serialized);
        const valid = shared && typeof shared === 'object'
          && Array.isArray(shared.categories)
          && Array.isArray(shared.predicates)
          && Array.isArray(shared.menus)
          && shared.fees && typeof shared.fees === 'object'
          && Array.isArray(shared.tables)
          && Number.isFinite(shared.nextOrderSeq)
          && Array.isArray(shared.orders)
          && Array.isArray(shared.stocks);
        if (!valid) throw new Error('Format data antar-role tidak valid.');
        SHARED_STATE_FIELDS.forEach(field => { state[field] = shared[field]; });
        return true;
      } catch (error) {
        reportSharedStorageError('memuat', error);
        return false;
      }
    }

    function restoreSharedState() {
      try {
        const saved = window.localStorage.getItem(SHARED_STATE_KEY);
        if (saved) applySharedState(saved);
      } catch (error) {
        reportSharedStorageError('mengakses', error);
      }
    }

    function persistSharedState() {
      try {
        const shared = {};
        SHARED_STATE_FIELDS.forEach(field => { shared[field] = state[field]; });
        window.localStorage.setItem(SHARED_STATE_KEY, JSON.stringify(shared));
      } catch (error) {
        reportSharedStorageError('menyimpan', error);
      }
    }

    window.addEventListener('storage', event => {
      if (event.key !== SHARED_STATE_KEY || !event.newValue) return;
      if (applySharedState(event.newValue)) render();
    });

    restoreSharedState();

    // =========================================================
    // SHELL RENDERER
    // =========================================================
    function render() {
      persistSharedState();
      const app = document.getElementById('app');
      const activeOrdersCount = state.orders.filter(o => !o.completed).length;
      const lowStockCount = state.stocks.filter(s => s.current < s.needed).length;

      let sidebarHtml = '';
      if (state.role === 'kasir') {
        const isPos = ['kasir-pos', 'kasir-pay', 'kasir-success', 'kasir-summary'].includes(state.view);
        const isTables = state.view === 'kasir-tables';
        sidebarHtml = `
          <div class="sidebar-role-label">KASIR</div>
          <button class="nav-item ${isPos ? 'active' : ''}" onclick="setView('kasir-pos')">
            <span>Pesanan baru</span>
          </button>
          <button class="nav-item ${isTables ? 'active' : ''}" onclick="openTablesFromSidebar()">
            <span>Daftar meja</span>
          </button>
        `;
      } else if (state.role === 'dapur') {
        const isQueue = ['dapur-queue', 'dapur-detail'].includes(state.view);
        const isStock = ['dapur-stock', 'dapur-stock-edit'].includes(state.view);
        sidebarHtml = `
          <div class="sidebar-role-label">PETUGAS DAPUR</div>
          <button class="nav-item ${isQueue ? 'active' : ''}" onclick="setView('dapur-queue')">
            <span>Antrean pesanan</span>
            ${activeOrdersCount > 0 ? `<span class="nav-badge">${activeOrdersCount}</span>` : ''}
          </button>
          <button class="nav-item ${isStock ? 'active' : ''}" onclick="setView('dapur-stock')">
            <span>Stok siap saji</span>
            ${lowStockCount > 0 ? `<span class="nav-badge">${lowStockCount}</span>` : ''}
          </button>
        `;
      } else {
        const isMenu = ['owner-menu', 'owner-menu-form', 'owner-cat', 'owner-pred', 'owner-fee'].includes(state.view);
        const isProfit = ['owner-profit', 'owner-profit-compare'].includes(state.view);
        const isTrend = ['owner-trend', 'owner-trend-compare'].includes(state.view);
        sidebarHtml = `
          <div class="sidebar-role-label">OWNER</div>
          <button class="nav-item ${isMenu ? 'active' : ''}" onclick="setView('owner-menu')">
            <span>Manajemen menu</span>
          </button>
          <button class="nav-item ${isProfit ? 'active' : ''}" onclick="setView('owner-profit')">
            <span>Laporan keuntungan</span>
          </button>
          <button class="nav-item ${isTrend ? 'active' : ''}" onclick="setView('owner-trend')">
            <span>Tren menu</span>
          </button>
        `;
      }

      let contentHtml = '';
      switch (state.view) {
        case 'kasir-pos': contentHtml = renderKasirPos(); break;
        case 'kasir-pay': contentHtml = renderKasirPay(); break;
        case 'kasir-success': contentHtml = renderKasirSuccess(); break;
        case 'kasir-tables': contentHtml = renderKasirTables(); break;
        case 'kasir-summary': contentHtml = renderKasirSummary(); break;
        case 'dapur-queue': contentHtml = renderDapurQueue(); break;
        case 'dapur-detail': contentHtml = renderDapurDetail(); break;
        case 'dapur-stock': contentHtml = renderDapurStock(); break;
        case 'dapur-stock-edit': contentHtml = renderDapurStockEdit(); break;
        case 'owner-menu': contentHtml = renderOwnerMenu(); break;
        case 'owner-menu-form': contentHtml = renderOwnerMenuForm(); break;
        case 'owner-cat': contentHtml = renderOwnerTaxonomy('cat'); break;
        case 'owner-pred': contentHtml = renderOwnerTaxonomy('pred'); break;
        case 'owner-fee': contentHtml = renderOwnerFee(); break;
        case 'owner-profit': contentHtml = renderOwnerProfit(); break;
        case 'owner-profit-compare': contentHtml = renderOwnerProfitCompare(); break;
        case 'owner-trend': contentHtml = renderOwnerTrend(); break;
        case 'owner-trend-compare': contentHtml = renderOwnerTrendCompare(); break;
        default: contentHtml = renderKasirPos();
      }

      app.innerHTML = `
        <header class="topbar">
          <div class="brand-title">MY FRIED CHICKEN</div>
        </header>
        <div class="workspace">
          <aside class="sidebar">${sidebarHtml}</aside>
          <main class="main-content">
            <div class="page-container">${contentHtml}</div>
          </main>
        </div>
      `;
    }

    // =========================================================
