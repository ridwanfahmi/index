    // KASIR VIEWS
    // =========================================================
    function renderKasirPos() {
      const { orderType, search, category, cart } = state.pos;
      const pricedMenus = state.menus.filter(m => m.price !== null && m.price > 0);
      const filtered = pricedMenus.filter(m => {
        const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
        const matchCat = category === 'Semua'
          || (category === 'Paket' && m.type === 'Paket')
          || (category === 'Minuman' && (m.kind === 'Minuman' || m.posCategory === 'Minuman'))
          || (category === 'Ayam' && (m.posCategory === 'Ayam' || m.categories.includes('Ayam') || m.categories.includes('Burger')));
        return matchSearch && matchCat;
      });

      const totals = getCartSummary();

      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">Pesanan baru</h1>
          </div>
        </div>
        <div class="pos-layout">
          <div>
            <label class="field-label">Tipe Pesanan</label>
            <div class="tab-row">
              <button class="tab-btn ${orderType === 'Dine In' ? 'active' : ''}" onclick="setOrderType('Dine In')">Dine In</button>
              <button class="tab-btn ${orderType === 'Take Away' ? 'active' : ''}" onclick="setOrderType('Take Away')">Take Away</button>
            </div>

            <div style="margin-top:16px;">
              <input class="input" type="text" placeholder="Cari nama menu..." value="${escapeHtml(search)}" oninput="updatePosSearch(this.value)" />
            </div>

            <div class="tab-row" style="margin-top:14px;">
              ${['Semua', 'Ayam', 'Paket', 'Minuman'].map(cat => `
                <button class="tab-btn ${category === cat ? 'active' : ''}" onclick="setPosCategory('${cat}')">${cat}</button>
              `).join('')}
            </div>

            <div class="menu-grid">
              ${filtered.length === 0 ? `
                <div class="card card-padded" style="grid-column:1/-1;text-align:center;color:var(--text-secondary);">
                  Menu tidak ditemukan untuk pencarian "${escapeHtml(search)}".
                </div>
              ` : filtered.map(m => `
                <div class="menu-card">
                  <div class="photo-placeholder">
                    ${m.photo ? `<img src="${m.photo}" alt="${escapeHtml(m.name)}" />` : 'FOTO MENU'}
                  </div>
                  <div class="menu-card-name">${escapeHtml(m.name)}</div>
                  <div class="menu-card-price">${formatRp(m.price)}</div>
                  <div class="menu-card-actions">
                    <button class="btn-link" onclick="openMenuDetailModal('${m.id}')">Detail</button>
                    <button class="btn-link" onclick="quickAddMenu('${m.id}')">+ Tambah</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="card cart-panel">
            <div class="cart-title">Daftar pesanan</div>
            <div class="cart-subtitle">${escapeHtml(orderType)} &nbsp;/&nbsp; Pesanan belum dibayar</div>

            <div class="cart-items">
              ${cart.length === 0 ? `
                <div class="cart-empty">Belum ada menu dipilih.<br/>Klik <strong>+ Tambah</strong> pada kartu menu.</div>
              ` : cart.map(item => `
                <div class="cart-item">
                  <div class="cart-item-top">
                    <div class="cart-item-name">${escapeHtml(item.name)}</div>
                    <div class="cart-item-total">${formatRp(item.price * item.qty)}</div>
                  </div>
                  <div class="cart-item-meta-row">
                    <div class="cart-item-sub">
                      ${item.type === 'Paket'
                        ? `${escapeHtml(item.variantChicken || 'Crispy')} · ${escapeHtml(item.variantDrink || 'Coca-Cola')}`
                        : `Satuan · ${escapeHtml(item.kind || 'Makanan')}`}
                    </div>
                    ${item.type === 'Paket' ? `
                      <button class="btn btn-secondary btn-xs" onclick="openEditVariantModal('${item.uid}')">Ubah varian</button>
                    ` : ''}
                  </div>
                  <div class="cart-item-bottom">
                    <div class="cart-unit-price">${item.qty} × ${formatRp(item.price)}</div>
                    <div class="qty-control">
                      <button class="qty-btn" onclick="changeCartQty('${item.uid}', -1)">−</button>
                      <span class="qty-val">${item.qty}</span>
                      <button class="qty-btn" onclick="changeCartQty('${item.uid}', 1)">+</button>
                    </div>
                    <button class="btn btn-danger-outline btn-sm" onclick="removeCartItem('${item.uid}')">Hapus</button>
                  </div>
                </div>
              `).join('')}
            </div>

            <div class="cart-totals">
              <div class="total-row">
                <span>Subtotal</span>
                <span class="mono" style="font-weight:500;">${formatRp(totals.subtotal)}</span>
              </div>
              <div class="total-row">
                <span>Pajak (${state.fees.tax}%)</span>
                <span class="mono" style="font-weight:500;">${formatRp(totals.tax)}</span>
              </div>
              <div class="total-row">
                <span>Service Fee (${state.fees.service}%)</span>
                <span class="mono" style="font-weight:500;">${formatRp(totals.service)}</span>
              </div>
              <div class="total-row grand">
                <span class="label">Total Bayar</span>
                <span class="val">${formatRp(totals.total)}</span>
              </div>
              <button class="btn btn-primary" style="width:100%;margin-top:10px;" ${cart.length === 0 ? 'disabled' : ''} onclick="goToPayment()">
                Lanjut pembayaran
              </button>
            </div>
          </div>
        </div>
      `;
    }

    function setOrderType(type) { state.pos.orderType = type; render(); }
    function setPosCategory(cat) { state.pos.category = cat; render(); }
    function updatePosSearch(val) {
      state.pos.search = val;
      const pos = document.activeElement?.selectionStart;
      render();
      const inp = document.querySelector('.main-content input[placeholder="Cari nama menu..."]');
      if (inp) { inp.focus(); if (pos !== undefined) inp.setSelectionRange(pos, pos); }
    }

    function quickAddMenu(menuId) {
      const m = state.menus.find(x => x.id === menuId);
      if (!m) return;
      if (m.type === 'Paket') {
        openMenuDetailModal(menuId);
        return;
      }
      const existing = state.pos.cart.find(c => c.menuId === menuId && c.type === 'Satuan');
      if (existing) existing.qty++;
      else state.pos.cart.push({ uid: 'ci' + Date.now() + Math.random().toString(16).slice(2, 5), menuId: m.id, name: m.name, type: 'Satuan', kind: m.kind, price: m.price, qty: 1 });
      render();
    }

    function openMenuDetailModal(menuId) {
      const m = state.menus.find(x => x.id === menuId);
      if (!m) return;
      const root = document.getElementById('modal-root');

      if (m.type === 'Paket') {
        let selChicken = 'Crispy';
        let selDrink = 'Coca-Cola';
        const isiText = m.packageComponents
          ? m.packageComponents.map(c => `${c.qty} × ${c.label}`).join('  /  ')
          : m.desc;

        const renderModal = () => {
          root.innerHTML = `
            <div class="modal-backdrop" onclick="if(event.target===this)closeModal()">
              <div class="modal-box">
                <div style="font-size:12px;font-weight:700;color:var(--text-secondary);text-transform:uppercase;letter-spacing:0.04em;">Detail paket</div>
                <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:4px;">
                  <h2 style="font-size:22px;font-weight:700;">${escapeHtml(m.name)}</h2>
                  <div class="mono" style="font-size:18px;font-weight:600;color:var(--red-500);">${formatRp(m.price)}</div>
                </div>
                <div class="photo-placeholder" style="height:108px;margin-top:14px;">
                  ${m.photo ? `<img src="${m.photo}" alt="${escapeHtml(m.name)}" />` : 'FOTO PAKET'}
                </div>
                <div style="margin-top:12px;">
                  <div class="field-label" style="margin-bottom:2px;">Isi Paket</div>
                  <div style="font-size:13.5px;color:var(--text-secondary);">${escapeHtml(isiText)}</div>
                </div>
                <div style="margin-top:16px;">
                  <label class="field-label">Pilihan ayam *</label>
                  <div class="tab-row">
                    ${CHICKEN_OPTIONS.map(opt => `
                      <button class="tab-btn ${selChicken === opt ? 'active' : ''}" data-chicken="${opt}">${opt}</button>
                    `).join('')}
                  </div>
                </div>
                <div style="margin-top:16px;">
                  <label class="field-label">Pilihan minuman *</label>
                  <select class="select" id="modal-drink-select">
                    ${DRINK_OPTIONS.map(d => `<option value="${d}" ${selDrink === d ? 'selected' : ''}>${d}</option>`).join('')}
                  </select>
                  <div class="field-hint">Pilihan lain: Fanta, Sprite, atau Teh Botol Sosro.</div>
                </div>
                <div class="field-hint" style="margin-top:12px;">* Pilih varian sebelum paket masuk ke pesanan.</div>
                <div style="display:flex;gap:12px;margin-top:20px;">
                  <button class="btn btn-secondary" style="flex:1;" onclick="closeModal()">Kembali</button>
                  <button class="btn btn-primary" style="flex:1;" id="modal-add-pkg">Tambah ke Pesanan</button>
                </div>
              </div>
            </div>
          `;
          root.querySelectorAll('[data-chicken]').forEach(btn => {
            btn.onclick = () => { selChicken = btn.dataset.chicken; renderModal(); };
          });
          document.getElementById('modal-drink-select').onchange = (e) => { selDrink = e.target.value; };
          document.getElementById('modal-add-pkg').onclick = () => {
            const existing = state.pos.cart.find(c => c.menuId === m.id && c.variantChicken === selChicken && c.variantDrink === selDrink);
            if (existing) existing.qty++;
            else state.pos.cart.push({
              uid: 'ci' + Date.now() + Math.random().toString(16).slice(2, 5),
              menuId: m.id, name: m.name, type: 'Paket', kind: 'Paket', price: m.price, qty: 1,
              variantChicken: selChicken, variantDrink: selDrink
            });
            closeModal();
            render();
            showToast('Ditambahkan ke pesanan', `${m.name} (${selChicken} · ${selDrink})`);
          };
        };
        renderModal();
      } else {
        root.innerHTML = `
          <div class="modal-backdrop" onclick="if(event.target===this)closeModal()">
            <div class="modal-box">
              <div style="font-size:12px;font-weight:700;color:var(--text-secondary);">Detail menu satuan · ${escapeHtml(m.kind)}</div>
              <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:4px;">
                <h2 style="font-size:22px;font-weight:700;">${escapeHtml(m.name)}</h2>
                <div class="mono" style="font-size:18px;font-weight:600;color:var(--red-500);">${formatRp(m.price)}</div>
              </div>
              <div class="photo-placeholder" style="height:120px;margin-top:14px;">
                ${m.photo ? `<img src="${m.photo}" alt="${escapeHtml(m.name)}" />` : 'FOTO MENU'}
              </div>
              <div style="margin-top:14px;">
                <div class="field-label" style="margin-bottom:4px;">Deskripsi</div>
                <div style="font-size:14px;color:var(--text-secondary);">${escapeHtml(m.desc || 'Menu satuan My Fried Chicken.')}</div>
              </div>
              <div class="status-box" style="margin-top:16px;padding:10px 14px;font-size:12.5px;color:var(--text-secondary);">
                Menu satuan · Tidak ada pilihan varian
              </div>
              <div style="display:flex;gap:12px;margin-top:20px;">
                <button class="btn btn-secondary" style="flex:1;" onclick="closeModal()">Kembali</button>
                <button class="btn btn-primary" style="flex:1;" onclick="quickAddMenu('${m.id}');closeModal();">Tambah ke Pesanan</button>
              </div>
            </div>
          </div>
        `;
      }
    }

    function openEditVariantModal(uid) {
      const item = state.pos.cart.find(c => c.uid === uid);
      if (!item) return;
      const m = state.menus.find(x => x.id === item.menuId);
      let selChicken = item.variantChicken || 'Crispy';
      let selDrink = item.variantDrink || 'Coca-Cola';
      const root = document.getElementById('modal-root');

      const renderModal = () => {
        root.innerHTML = `
          <div class="modal-backdrop" onclick="if(event.target===this)closeModal()">
            <div class="modal-box">
              <div style="font-size:12px;font-weight:700;color:var(--text-secondary);text-transform:uppercase;">Ubah varian pesanan</div>
              <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:4px;">
                <h2 style="font-size:22px;font-weight:700;">${escapeHtml(item.name)}</h2>
                <div class="mono" style="font-size:18px;font-weight:600;color:var(--red-500);">${formatRp(item.price)}</div>
              </div>
              <div class="photo-placeholder" style="height:96px;margin-top:14px;">FOTO PAKET</div>
              <div style="margin-top:12px;">
                <div class="field-label" style="margin-bottom:2px;">Isi Paket</div>
                <div style="font-size:13.5px;color:var(--text-secondary);">${escapeHtml(m?.desc || '1 × Ayam / 1 × Nasi Putih / 1 × Minuman')}</div>
              </div>
              <div style="margin-top:16px;">
                <label class="field-label">Pilihan ayam *</label>
                <div class="tab-row">
                  ${CHICKEN_OPTIONS.map(opt => `
                    <button class="tab-btn ${selChicken === opt ? 'active' : ''}" data-chicken="${opt}">${opt}</button>
                  `).join('')}
                </div>
              </div>
              <div style="margin-top:16px;">
                <label class="field-label">Pilihan minuman *</label>
                <select class="select" id="edit-drink-select">
                  ${DRINK_OPTIONS.map(d => `<option value="${d}" ${selDrink === d ? 'selected' : ''}>${d}</option>`).join('')}
                </select>
                <div class="field-hint">Pilihan lain: Fanta, Sprite, atau Teh Botol Sosro.</div>
              </div>
              <div class="field-hint" style="margin-top:12px;">Perubahan berlaku untuk ${item.qty} porsi pada baris ini. Jumlah dan harga tetap.</div>
              <div style="display:flex;gap:12px;margin-top:20px;">
                <button class="btn btn-secondary" style="flex:1;" onclick="closeModal()">Batal</button>
                <button class="btn btn-primary" style="flex:1;" id="save-variant-btn">Simpan perubahan</button>
              </div>
            </div>
          </div>
        `;
        root.querySelectorAll('[data-chicken]').forEach(btn => {
          btn.onclick = () => { selChicken = btn.dataset.chicken; renderModal(); };
        });
        document.getElementById('edit-drink-select').onchange = (e) => { selDrink = e.target.value; };
        document.getElementById('save-variant-btn').onclick = () => {
          item.variantChicken = selChicken;
          item.variantDrink = selDrink;
          closeModal();
          render();
          showToast('Varian diperbarui', `${item.name} → ${selChicken} · ${selDrink}`);
        };
      };
      renderModal();
    }

    function changeCartQty(uid, delta) {
      const idx = state.pos.cart.findIndex(c => c.uid === uid);
      if (idx === -1) return;
      state.pos.cart[idx].qty += delta;
      if (state.pos.cart[idx].qty <= 0) state.pos.cart.splice(idx, 1);
      render();
    }

    function removeCartItem(uid) {
      state.pos.cart = state.pos.cart.filter(c => c.uid !== uid);
      render();
    }

    function goToPayment() {
      const { total } = getCartSummary();
      state.pos.payMethod = 'Tunai';
      state.pos.payFailed = false;
      state.pos.cashPaid = Math.ceil(total / 50000) * 50000;
      setView('kasir-pay');
    }

    function renderKasirPay() {
      const totals = getCartSummary();
      const { orderType, cart, payMethod, cashPaid, payFailed } = state.pos;
      const diff = (Number(cashPaid) || 0) - totals.total;
      const isInsufficient = payMethod === 'Tunai' && diff < 0;

      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">Pembayaran</h1>
            ${isInsufficient ? `<p class="page-subtitle" style="color:var(--danger);font-weight:600;">${escapeHtml(orderType)} / Nominal belum mencukupi total bayar</p>` : ''}
            ${payFailed ? `<p class="page-subtitle" style="color:var(--danger);font-weight:600;">${escapeHtml(orderType)} / Coba lagi atau ganti metode pembayaran</p>` : ''}
          </div>
          <button class="btn btn-secondary" onclick="setView('kasir-pos')">← Kembali ke pesanan</button>
        </div>

        <div class="split-2col">
          <div class="card card-padded">
            <div style="font-size:18px;font-weight:700;">Rincian tagihan</div>
            <div style="font-size:13px;color:var(--text-secondary);margin-top:4px;margin-bottom:16px;">${escapeHtml(orderType)}</div>

            <div style="display:flex;flex-direction:column;gap:12px;border-bottom:1px solid var(--border-subtle);padding-bottom:14px;">
              ${cart.map(item => `
                <div style="display:flex;justify-content:space-between;gap:8px;">
                  <div>
                    <div style="font-weight:600;">${item.qty} × ${escapeHtml(item.name)}</div>
                    ${item.type === 'Paket' ? `<div style="font-size:11.5px;color:var(--text-secondary);">${escapeHtml(item.variantChicken)} · ${escapeHtml(item.variantDrink)}</div>` : ''}
                  </div>
                  <div class="mono" style="font-weight:500;">${formatRp(item.price * item.qty)}</div>
                </div>
              `).join('')}
            </div>

            <div class="cart-totals" style="border-top:none;margin-top:10px;padding-top:4px;">
              <div class="total-row"><span>Subtotal</span><span class="mono">${formatRp(totals.subtotal)}</span></div>
              <div class="total-row"><span>Pajak (${state.fees.tax}%)</span><span class="mono">${formatRp(totals.tax)}</span></div>
              <div class="total-row"><span>Service Fee (${state.fees.service}%)</span><span class="mono">${formatRp(totals.service)}</span></div>
              <div class="total-row grand"><span class="label">Total Bayar</span><span class="val">${formatRp(totals.total)}</span></div>
            </div>
          </div>

          <div class="card card-padded">
            <label class="field-label">Metode Pembayaran</label>
            <div class="tab-row">
              ${['Tunai', 'QR', 'Kartu'].map(m => `
                <button class="tab-btn ${payMethod === m ? 'active' : ''}" onclick="setPayMethod('${m}')">${m}</button>
              `).join('')}
            </div>

            ${payMethod === 'Tunai' ? `
              <div style="margin-top:22px;">
                <label class="field-label">Uang Dibayarkan *</label>
                <input class="input mono" type="number" min="0" step="1000" value="${cashPaid}" oninput="updateCashPaid(this.value)" style="font-size:18px;font-weight:600;height:48px;" />
                <div class="quick-pills">
                  <button class="pill-btn ${Number(cashPaid) === totals.total ? 'active' : ''}" onclick="setCashQuick(${totals.total})">Uang pas</button>
                  ${[50000, 100000, 150000, 200000].map(amt => `
                    <button class="pill-btn ${Number(cashPaid) === amt ? 'active' : ''}" onclick="setCashQuick(${amt})">${formatRp(amt)}</button>
                  `).join('')}
                </div>

                <div class="status-box ${isInsufficient ? 'error' : ''}" style="display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-weight:700;font-size:14px;">${isInsufficient ? 'Kekurangan' : 'Kembalian'}</span>
                  <span class="mono" style="font-size:22px;font-weight:600;">${formatRp(Math.abs(diff))}</span>
                </div>

                <div class="field-hint" style="margin-top:10px;">
                  Jika nominal di bawah total bayar, konfirmasi dinonaktifkan hingga nominal dikoreksi.
                </div>

                <button class="btn btn-primary" style="width:100%;margin-top:20px;height:46px;" ${isInsufficient ? 'disabled' : ''} onclick="completePayment()">
                  Konfirmasi pembayaran
                </button>
              </div>
            ` : payFailed ? `
              <div class="status-box error" style="margin-top:24px;text-align:center;padding:28px 20px;">
                <div style="font-size:16px;font-weight:700;letter-spacing:0.03em;">PEMBAYARAN GAGAL</div>
                <p style="font-size:13.5px;margin-top:8px;color:var(--text-primary);">
                  Transaksi ${escapeHtml(payMethod)} tidak dapat diproses. Silakan coba lagi atau ganti metode pembayaran.
                </p>
                <div style="display:flex;gap:12px;margin-top:20px;justify-content:center;">
                  <button class="btn btn-primary" style="min-width:150px;" onclick="retryPayment()">Coba lagi</button>
                  <button class="btn btn-secondary" style="min-width:150px;" onclick="setPayMethod('Tunai')">Ganti metode</button>
                </div>
              </div>
            ` : `
              <div style="margin-top:22px;text-align:center;">
                ${payMethod === 'QR' ? `
                  <div style="font-weight:600;font-size:14px;">Pindai QRIS untuk membayar <span class="mono" style="color:var(--red-500);">${formatRp(totals.total)}</span></div>
                  <div class="qr-box">
                    <svg viewBox="0 0 120 120" width="164" height="164" aria-label="Kode QRIS">
                      <rect width="120" height="120" fill="#fff"/>
                      <rect x="8" y="8" width="30" height="30" fill="none" stroke="#111" stroke-width="6"/>
                      <rect x="16" y="16" width="14" height="14" fill="#111"/>
                      <rect x="82" y="8" width="30" height="30" fill="none" stroke="#111" stroke-width="6"/>
                      <rect x="90" y="16" width="14" height="14" fill="#111"/>
                      <rect x="8" y="82" width="30" height="30" fill="none" stroke="#111" stroke-width="6"/>
                      <rect x="16" y="90" width="14" height="14" fill="#111"/>
                      <rect x="46" y="10" width="8" height="8" fill="#111"/><rect x="62" y="10" width="8" height="8" fill="#111"/>
                      <rect x="54" y="22" width="10" height="10" fill="#111"/><rect x="46" y="38" width="8" height="8" fill="#111"/>
                      <rect x="10" y="48" width="10" height="8" fill="#111"/><rect x="28" y="50" width="12" height="12" fill="#111"/>
                      <rect x="48" y="50" width="24" height="24" rx="4" fill="#D32F2F"/>
                      <text x="60" y="65" text-anchor="middle" fill="#fff" font-size="9" font-weight="700" font-family="monospace">QR</text>
                      <rect x="80" y="48" width="10" height="10" fill="#111"/><rect x="98" y="52" width="12" height="8" fill="#111"/>
                      <rect x="82" y="68" width="14" height="8" fill="#111"/><rect x="48" y="84" width="10" height="10" fill="#111"/>
                      <rect x="66" y="82" width="12" height="12" fill="#111"/><rect x="88" y="84" width="8" height="16" fill="#111"/>
                      <rect x="102" y="82" width="8" height="8" fill="#111"/><rect x="50" y="102" width="18" height="8" fill="#111"/>
                      <rect x="76" y="102" width="14" height="8" fill="#111"/><rect x="98" y="100" width="12" height="10" fill="#111"/>
                    </svg>
                  </div>
                ` : `
                  <div class="status-box" style="padding:28px 20px;margin-bottom:20px;">
                    <div style="font-size:15px;font-weight:700;">Mesin EDC Siap</div>
                    <div style="font-size:13px;color:var(--text-secondary);margin-top:6px;">Tempelkan atau masukkan kartu debit/kredit pelanggan untuk total <strong class="mono" style="color:var(--red-500);">${formatRp(totals.total)}</strong>.</div>
                  </div>
                `}
                <label class="field-label" style="text-align:left;margin-top:16px;">Hasil pembayaran</label>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                  <button class="btn btn-primary" onclick="completePayment()">Berhasil</button>
                  <button class="btn btn-danger-outline" onclick="failPayment()">Gagal</button>
                </div>
              </div>
            `}
          </div>
        </div>
      `;
    }

    function setPayMethod(m) { state.pos.payMethod = m; state.pos.payFailed = false; render(); }
    function updateCashPaid(v) {
      state.pos.cashPaid = v === '' ? 0 : Number(v);
      const pos = document.activeElement?.selectionStart;
      render();
      const inp = document.querySelector('.main-content input[type="number"]');
      if (inp) { inp.focus(); }
    }
    function setCashQuick(amt) { state.pos.cashPaid = amt; render(); }
    function failPayment() { state.pos.payFailed = true; render(); }
    function retryPayment() { state.pos.payFailed = false; render(); }

    function completePayment() {
      const totals = getCartSummary();
      const seq = String(state.nextOrderSeq++).padStart(3, '0');
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const code = `PSN-041126${seq}`;

      // Build kitchen groups from cart
      const groups = state.pos.cart.map((ci, gi) => {
        if (ci.type === 'Paket') {
          const m = state.menus.find(x => x.id === ci.menuId);
          const comps = m?.packageComponents || [
            { label: 'Ayam', mode: 'choice', qty: 1 },
            { label: 'Nasi Putih', mode: 'fixed', qty: 1 },
            { label: 'Minuman', mode: 'choice', qty: 1 }
          ];
          return {
            title: ci.name,
            isPackage: true,
            qty: ci.qty,
            tasks: comps.map((c, ti) => {
              let taskName = c.label;
              if (c.label.toLowerCase().includes('ayam')) taskName = `Ayam ${ci.variantChicken || 'Crispy'}`;
              else if (c.label.toLowerCase().includes('minuman')) taskName = ci.variantDrink || 'Coca-Cola';
              return { id: `nt_${seq}_${gi}_${ti}`, name: taskName, qty: c.qty * ci.qty, done: false };
            })
          };
        }
        return {
          title: ci.name,
          isPackage: false,
          qty: ci.qty,
          tasks: [{ id: `nt_${seq}_${gi}_0`, name: ci.name, qty: ci.qty, done: false }]
        };
      });

      const newOrder = {
        code,
        type: state.pos.orderType,
        time: `${hh}:${mm}`,
        date: '4 Nov 2026',
        table: null,
        payMethod: state.pos.payMethod,
        cashPaid: state.pos.payMethod === 'Tunai' ? Number(state.pos.cashPaid) : totals.total,
        change: state.pos.payMethod === 'Tunai' ? Math.max(0, Number(state.pos.cashPaid) - totals.total) : 0,
        items: JSON.parse(JSON.stringify(state.pos.cart)),
        subtotal: totals.subtotal,
        tax: totals.tax,
        service: totals.service,
        total: totals.total,
        completed: false,
        groups
      };

      state.orders.unshift(newOrder);
      state.pos.lastOrder = newOrder;
      // Pick first empty table as default selection
      const firstEmpty = state.tables.find(t => t.status === 'empty');
      state.pos.selectedTable = firstEmpty ? firstEmpty.num : null;
      state.pos.tableMode = 'order';
      setView('kasir-success');
    }

    function renderKasirSuccess() {
      const o = state.pos.lastOrder;
      if (!o) { setView('kasir-pos'); return ''; }
      const isTakeAway = o.type === 'Take Away';

      return `
        <div class="page-header">
          <h1 class="page-title success">Pembayaran berhasil</h1>
        </div>
        <div class="card" style="padding:28px 32px;">
          <div style="font-size:14px;font-weight:700;color:var(--success);letter-spacing:0.03em;">PEMBAYARAN BERHASIL</div>
          <div class="mono" style="font-size:38px;font-weight:600;color:var(--red-500);margin-top:8px;">${formatRp(o.total)}</div>

          <div style="background:var(--bg-subtle);border-radius:var(--radius-xs);padding:18px 24px;margin-top:20px;">
            <div style="font-size:14px;font-weight:700;">Kode Pesanan</div>
            <div class="mono" style="font-size:30px;font-weight:600;margin-top:4px;">${escapeHtml(o.code)}</div>
          </div>

          <div class="mono" style="font-size:15px;font-weight:600;margin-top:24px;">
            ${escapeHtml(o.type)} &nbsp;•&nbsp; ${escapeHtml(o.date)}, ${escapeHtml(o.time)} &nbsp;•&nbsp; ${escapeHtml(o.payMethod)}
          </div>

          ${o.payMethod === 'Tunai' ? `
            <div style="display:grid;grid-template-columns:180px 1fr;row-gap:6px;margin-top:16px;font-size:15px;">
              <div>Uang dibayarkan</div><div class="mono" style="font-weight:600;">${formatRp(o.cashPaid)}</div>
              <div>Kembalian</div><div class="mono" style="font-weight:600;">${formatRp(o.change)}</div>
            </div>
          ` : ''}

          <div style="color:var(--success);font-size:15px;margin-top:20px;line-height:1.5;">
            Pesanan tersimpan dan masuk ke antrean dapur.<br/>
            Serahkan kode pesanan kepada pelanggan.
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:32px;">
            <button class="btn btn-primary" onclick="state.pos.tableMode='order';setView('kasir-tables')">
              ${isTakeAway ? 'Pilih meja tunggu' : 'Pilih nomor meja'}
            </button>
            <button class="btn btn-secondary mono" style="color:var(--red-600);" onclick="finishWithoutTable()">
              Selesai tanpa meja
            </button>
          </div>
        </div>
      `;
    }

    function finishWithoutTable() {
      if (state.pos.lastOrder) state.pos.lastOrder.table = null;
      setView('kasir-summary');
    }

    function openTablesFromSidebar() {
      state.pos.tableMode = 'manage';
      setView('kasir-tables');
    }

    function renderKasirTables() {
      const isOrderMode = state.pos.tableMode === 'order' && state.pos.lastOrder;
      const o = state.pos.lastOrder;
      const isTakeAway = isOrderMode && o.type === 'Take Away';

      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">${isTakeAway ? 'Pilih meja tunggu' : (isOrderMode ? 'Pilih nomor meja' : 'Daftar meja')}</h1>
            <p class="page-subtitle">Kosong: putih &nbsp;&nbsp;/&nbsp;&nbsp; Terpakai: abu-abu &nbsp;&nbsp;/&nbsp;&nbsp; Dipilih: merah</p>
          </div>
          ${isOrderMode ? `
            <button class="btn btn-secondary" style="color:var(--success);" onclick="setView('kasir-success')">← Kembali ke pembayaran berhasil</button>
          ` : ''}
        </div>

        <div class="tables-layout">
          <div class="card tables-grid">
            ${state.tables.map(t => {
              const isSelected = isOrderMode && state.pos.selectedTable === t.num;
              const isOcc = t.status === 'occupied';
              return `
                <button class="table-tile ${isSelected ? 'selected' : (isOcc ? 'occupied' : '')}"
                  onclick="clickTableTile('${t.num}')">
                  <div class="num">${t.num}</div>
                  <div class="st">${isSelected ? 'Dipilih' : (isOcc ? 'Terpakai' : 'Kosong')}</div>
                </button>
              `;
            }).join('')}
          </div>

          <div class="card card-padded" style="min-height:466px;display:flex;flex-direction:column;justify-content:space-between;">
            ${isOrderMode ? `
              <div>
                <div style="font-size:16px;font-weight:700;">Pesanan terkait</div>
                <div class="mono" style="font-size:22px;font-weight:600;margin-top:8px;">${escapeHtml(o.code)}</div>
                <div style="font-size:13px;margin-top:6px;">${escapeHtml(o.type)} &nbsp;/&nbsp; Sudah dibayar</div>

                <div style="font-size:14px;font-weight:700;margin-top:34px;">
                  ${isTakeAway ? 'Meja tunggu terpilih' : 'Nomor Meja Terpilih'}
                </div>
                <div class="mono" style="font-size:64px;font-weight:600;line-height:1.15;margin-top:8px;">
                  ${state.pos.selectedTable || '—'}
                </div>

                ${isTakeAway ? `
                  <div class="field-hint" style="margin-top:16px;line-height:1.5;">
                    Pesanan tetap Take Away. Catat meja ini sebagai lokasi pelanggan untuk mengantar pesanan saat siap.
                  </div>
                ` : ''}
              </div>

              <button class="btn btn-primary" style="width:100%;" ${!state.pos.selectedTable ? 'disabled' : ''} onclick="saveTableAssignment()">
                ${isTakeAway ? 'Simpan meja tunggu' : 'Simpan nomor meja'}
              </button>
            ` : `
              <div>
                <div style="font-size:16px;font-weight:700;">Status Meja Restoran</div>
                <div style="font-size:13px;color:var(--text-secondary);margin-top:6px;">
                  Klik meja berstatus <strong>Terpakai</strong> untuk mengosongkan meja setelah pelanggan selesai.
                </div>
                <div style="margin-top:24px;display:flex;flex-direction:column;gap:10px;">
                  <div class="status-box" style="margin-top:0;display:flex;justify-content:space-between;">
                    <span>Meja Kosong</span>
                    <strong class="mono" style="color:var(--success);">${state.tables.filter(x => x.status === 'empty').length}</strong>
                  </div>
                  <div class="status-box" style="margin-top:0;display:flex;justify-content:space-between;">
                    <span>Meja Terpakai</span>
                    <strong class="mono" style="color:var(--red-500);">${state.tables.filter(x => x.status === 'occupied').length}</strong>
                  </div>
                </div>
              </div>
              <button class="btn btn-primary" style="width:100%;" onclick="setView('kasir-pos')">Buat pesanan baru</button>
            `}
          </div>
        </div>
      `;
    }

    function clickTableTile(num) {
      const t = state.tables.find(x => x.num === num);
      if (!t) return;
      if (state.pos.tableMode === 'order' && state.pos.lastOrder) {
        if (t.status === 'occupied') {
          showToast('Meja sedang terpakai', `Meja ${num} tidak tersedia.`, 'error');
          return;
        }
        state.pos.selectedTable = num;
        render();
      } else {
        if (t.status === 'occupied') {
          t.status = 'empty';
          t.orderCode = null;
          showToast(`Meja ${num} dikosongkan`, 'Meja kini tersedia untuk pelanggan baru.');
        } else {
          t.status = 'occupied';
          showToast(`Meja ${num} ditandai terpakai`, '');
        }
        render();
      }
    }

    function saveTableAssignment() {
      const o = state.pos.lastOrder;
      const num = state.pos.selectedTable;
      if (!o || !num) return;
      const t = state.tables.find(x => x.num === num);
      if (t) { t.status = 'occupied'; t.orderCode = o.code; }
      o.table = num;
      showToast('Meja tersimpan', `${o.code} ditautkan ke Meja ${num}.`);
      setView('kasir-summary');
    }

    function renderKasirSummary() {
      const o = state.pos.lastOrder;
      if (!o) { setView('kasir-pos'); return ''; }
      const isTakeAway = o.type === 'Take Away';

      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">Ringkasan transaksi</h1>
            <p class="page-subtitle">Kode pesanan dan posisi pelanggan</p>
          </div>
        </div>

        <div class="card card-padded" style="padding:28px 32px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:16px;padding-bottom:20px;border-bottom:1px solid var(--border-subtle);">
            <div>
              <div class="status-badge success" style="margin-bottom:10px;">Pembayaran berhasil</div>
              <div class="mono" style="font-size:28px;font-weight:600;">${escapeHtml(o.code)}</div>
              <div class="mono" style="font-size:13.5px;color:var(--text-secondary);margin-top:4px;">${escapeHtml(o.date)}, ${escapeHtml(o.time)} &nbsp;/&nbsp; ${escapeHtml(o.type)}</div>
            </div>
            <div style="background:var(--red-50);border:1px solid var(--red-200);border-radius:var(--radius-xs);padding:14px 22px;min-width:190px;text-align:center;">
              <div style="font-size:12px;font-weight:700;color:var(--text-secondary);">
                ${isTakeAway ? 'Tipe Pesanan' : 'Nomor Meja'}
              </div>
              <div class="mono" style="font-size:28px;font-weight:600;color:var(--red-600);margin-top:2px;">
                ${isTakeAway ? 'Take Away' : (o.table ? o.table : 'TANPA MEJA')}
              </div>
              ${o.table ? `<div style="font-size:12px;font-weight:600;color:var(--text-primary);margin-top:4px;">Meja tunggu: ${o.table}</div>` : ''}
            </div>
          </div>

          <div class="data-table-wrap" style="margin-top:20px;box-shadow:none;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Menu</th>
                  <th style="width:100px;">Jumlah</th>
                  <th style="width:150px;text-align:right;">Subtotal Item</th>
                </tr>
              </thead>
              <tbody>
                ${o.items.map(it => `
                  <tr>
                    <td>
                      <strong>${escapeHtml(it.name)}</strong>
                      ${it.type === 'Paket' ? `<span style="color:var(--text-secondary);"> · ${escapeHtml(it.variantChicken)} / ${escapeHtml(it.variantDrink)}</span>` : ''}
                    </td>
                    <td class="mono">${it.qty}</td>
                    <td class="mono" style="text-align:right;font-weight:600;">${formatRp(it.price * it.qty)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:22px;flex-wrap:wrap;gap:14px;">
            <div>
              ${isTakeAway && o.table ? `
                <div style="font-size:13.5px;font-weight:600;color:var(--success);">
                  Antarkan ke meja ${o.table} saat siap. Tipe tetap Take Away.
                </div>
              ` : ''}
            </div>
            <div style="font-size:16px;font-weight:700;">
              Total Bayar &nbsp; <span class="mono" style="font-size:24px;color:var(--red-500);">${formatRp(o.total)}</span>
            </div>
          </div>

          <div style="display:flex;gap:12px;margin-top:26px;justify-content:flex-end;">
            <button class="btn btn-primary" style="min-width:200px;" onclick="startFreshOrder()">Pesanan baru</button>
          </div>
        </div>
      `;
    }

    function startFreshOrder() {
      state.pos.cart = [];
      state.pos.lastOrder = null;
      state.pos.payFailed = false;
      setView('kasir-pos');
    }

    // =========================================================

    render();
