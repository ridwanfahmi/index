    // OWNER: MANAJEMEN MENU
    // =========================================================
    function renderOwnerSubTabs(active) {
      const tabs = [
        { id: 'owner-menu', label: 'Daftar menu' },
        { id: 'owner-cat', label: 'Kategori' },
        { id: 'owner-pred', label: 'Predikat' },
        { id: 'owner-fee', label: 'Pengaturan biaya' }
      ];
      return `
        <div class="tab-row" style="margin-bottom:20px;">
          ${tabs.map(t => `
            <button class="tab-btn ${active === t.id ? 'active' : ''}" onclick="setView('${t.id}')">${t.label}</button>
          `).join('')}
        </div>
      `;
    }

    function renderOwnerMenu() {
      const { menuSearch, menuTypeFilter } = state.owner;
      const filtered = state.menus.filter(m => {
        const ms = m.name.toLowerCase().includes(menuSearch.toLowerCase());
        const mt = menuTypeFilter === 'Semua' || m.type === menuTypeFilter;
        return ms && mt;
      });

      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">Daftar menu</h1>
            <p class="page-subtitle">Kelola menu satuan, menu paket, kategori, predikat, dan pengaturan biaya.</p>
          </div>
        </div>

        ${renderOwnerSubTabs('owner-menu')}

        <label class="field-label">Cari menu</label>
        <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-bottom:20px;">
          <input class="input" style="flex:1;min-width:240px;" placeholder="Cari nama menu..." value="${escapeHtml(menuSearch)}" oninput="updateOwnerMenuSearch(this.value)" />
          <select class="select" style="width:170px;font-weight:700;" onchange="state.owner.menuTypeFilter=this.value;render()">
            <option value="Semua" ${menuTypeFilter === 'Semua' ? 'selected' : ''}>Semua tipe</option>
            <option value="Satuan" ${menuTypeFilter === 'Satuan' ? 'selected' : ''}>Satuan</option>
            <option value="Paket" ${menuTypeFilter === 'Paket' ? 'selected' : ''}>Paket</option>
          </select>
          <button class="btn btn-primary" onclick="openMenuForm('satuan', null)">+ Menu satuan</button>
          <button class="btn btn-primary" onclick="openMenuForm('paket', null)">+ Menu paket</button>
        </div>

        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th style="width:72px;">Foto</th>
                <th>Nama menu</th>
                <th style="width:96px;">Tipe</th>
                <th style="width:120px;">Harga jual</th>
                <th>Kategori</th>
                <th>Predikat</th>
                <th style="width:116px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(m => `
                <tr>
                  <td>
                    <div class="photo-placeholder" style="width:48px;height:46px;margin:0;font-size:10px;">
                      ${m.photo ? `<img src="${m.photo}" alt="" />` : 'Foto'}
                    </div>
                  </td>
                  <td>
                    <div style="font-weight:700;font-size:13.5px;">${escapeHtml(m.name)}</div>
                    <div style="font-size:11.5px;color:var(--text-secondary);margin-top:2px;">${escapeHtml(m.desc || '')}</div>
                  </td>
                  <td>
                    <span class="type-pill ${m.type === 'Paket' ? 'paket' : 'satuan'}">${escapeHtml(m.type)}</span>
                  </td>
                  <td class="mono" style="font-weight:500;">${formatRp(m.price)}</td>
                  <td style="font-size:13px;">${escapeHtml(m.categories.join(', ') || '—')}</td>
                  <td style="font-size:13px;">${escapeHtml(m.predicates.join(', ') || '—')}</td>
                  <td>
                    <div style="display:flex;gap:12px;">
                      <button class="btn-link" onclick="openMenuForm('${m.type === 'Paket' ? 'paket' : 'satuan'}','${m.id}')">Ubah</button>
                      <button class="btn-link danger" onclick="openDeleteMenuModal('${m.id}')">Hapus</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    function updateOwnerMenuSearch(v) {
      state.owner.menuSearch = v;
      const pos = document.activeElement?.selectionStart;
      render();
      const inp = document.querySelector('.main-content input[placeholder="Cari nama menu..."]');
      if (inp) { inp.focus(); if (pos !== undefined) inp.setSelectionRange(pos, pos); }
    }

    function openMenuForm(mode, menuId) {
      state.owner.formMode = mode;
      state.owner.editingMenuId = menuId;
      const existing = menuId ? state.menus.find(m => m.id === menuId) : null;
      if (existing) {
        state.owner.formDraft = {
          name: existing.name,
          kind: existing.kind || 'Makanan',
          price: existing.price ?? '',
          cost: existing.cost ?? '',
          categories: [...existing.categories],
          predicates: [...existing.predicates],
          desc: existing.desc || '',
          photo: existing.photo || null,
          catalogSearch: '',
          packageComponents: existing.packageComponents
            ? JSON.parse(JSON.stringify(existing.packageComponents))
            : [
                { id: 'c1', label: 'Ayam', mode: 'choice', options: ['Ayam Crispy', 'Ayam Spicy'], qty: 1 },
                { id: 'c2', label: 'Nasi Putih', mode: 'fixed', options: ['Nasi Putih'], qty: 1 }
              ]
        };
      } else {
        state.owner.formDraft = {
          name: '',
          kind: 'Makanan',
          price: '',
          cost: '',
          categories: mode === 'paket' ? ['Paket Murah'] : ['Ayam'],
          predicates: [],
          desc: '',
          photo: null,
          catalogSearch: '',
          packageComponents: [
            { id: 'c1', label: 'Ayam', mode: 'choice', options: ['Ayam Crispy', 'Ayam Spicy'], qty: 1 },
            { id: 'c2', label: 'Nasi Putih', mode: 'fixed', options: ['Nasi Putih'], qty: 1 },
            { id: 'c3', label: 'Minuman', mode: 'choice', options: ['Coca-Cola', 'Fanta', 'Sprite', 'Teh Botol Sosro'], qty: 1 }
          ]
        };
      }
      setView('owner-menu-form');
    }

    function renderOwnerMenuForm() {
      const d = state.owner.formDraft;
      const isPaket = state.owner.formMode === 'paket';
      const isEdit = !!state.owner.editingMenuId;

      const allCatalogNames = Array.from(new Set([
        ...state.menus.filter(m => m.type === 'Satuan').map(m => m.name),
        ...state.extraCatalog
      ]));
      const catalogMatches = allCatalogNames.filter(n => n.toLowerCase().includes((d.catalogSearch || '').toLowerCase())).slice(0, 6);

      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">${isEdit ? 'Ubah' : 'Tambah'} menu ${isPaket ? 'paket' : 'satuan'}</h1>
            <p class="page-subtitle">${isPaket ? 'Isi paket, jumlah, dan pilihan varian' : 'Harga modal hanya untuk Owner'}</p>
          </div>
          <button class="btn btn-secondary" onclick="setView('owner-menu')">← Kembali ke daftar menu</button>
        </div>

        <div class="card card-padded" style="padding:26px 28px;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;">
            <div>
              <label class="field-label">Nama Menu *</label>
              <input class="input" value="${escapeHtml(d.name)}" placeholder="${isPaket ? 'Contoh: PaNas 1' : 'Contoh: Ayam Crispy'}" oninput="state.owner.formDraft.name=this.value" />
            </div>
            ${!isPaket ? `
              <div>
                <label class="field-label">Jenis *</label>
                <select class="select" onchange="state.owner.formDraft.kind=this.value">
                  <option value="Makanan" ${d.kind === 'Makanan' ? 'selected' : ''}>Makanan</option>
                  <option value="Minuman" ${d.kind === 'Minuman' ? 'selected' : ''}>Minuman</option>
                </select>
              </div>
            ` : `
              <div>
                <label class="field-label">Foto menu</label>
                <div style="display:flex;align-items:center;gap:12px;">
                  <div class="photo-placeholder" style="width:68px;height:42px;margin:0;">${d.photo ? `<img src="${d.photo}" />` : 'Foto'}</div>
                  <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
                    Unggah foto paket
                    <input type="file" accept="image/*" style="display:none;" onchange="handleMenuPhotoUpload(this)" />
                  </label>
                  <span style="font-size:12px;color:var(--text-secondary);">JPG atau PNG</span>
                </div>
              </div>
            `}

            <div>
              <label class="field-label">${isPaket ? 'Harga Paket *' : 'Harga Jual *'}</label>
              <input class="input mono" type="number" min="0" step="500" value="${escapeHtml(d.price)}" placeholder="15000" oninput="state.owner.formDraft.price=this.value" />
            </div>
            <div>
              <label class="field-label">${isPaket ? 'Harga Modal Paket *' : 'Harga Modal *'}</label>
              <input class="input mono" type="number" min="0" step="500" value="${escapeHtml(d.cost)}" placeholder="9000" oninput="state.owner.formDraft.cost=this.value" />
              <div class="field-hint">${isPaket ? 'Satu harga jual dan satu harga modal untuk seluruh paket.' : 'Harga modal hanya terlihat oleh Owner.'}</div>
            </div>
          </div>

          ${isPaket ? `
            <div style="margin-top:24px;padding-top:20px;border-top:1px solid var(--border-subtle);">
              <label class="field-label">Isi Paket *</label>
              <div class="field-hint" style="margin-top:0;margin-bottom:12px;">Cari dan pilih menu yang sudah ada di katalog; nama item tidak diketik bebas.</div>

              <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
                <input class="input" style="flex:1;min-width:200px;" placeholder="Cari menu katalog (mis. Ayam, Nasi)..." value="${escapeHtml(d.catalogSearch || '')}" oninput="updatePkgCatalogSearch(this.value)" />
                <button class="btn btn-secondary" onclick="addPackageGroup('choice')">+ Grup pilihan pelanggan</button>
              </div>

              <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;">
                ${catalogMatches.map(name => `
                  <button class="pill-btn" style="font-family:var(--font-sans);" onclick="addFixedPkgItem('${escapeHtml(name)}')">+ Item tetap: ${escapeHtml(name)}</button>
                `).join('')}
              </div>

              <div class="data-table-wrap" style="box-shadow:none;">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Komponen paket</th>
                      <th>Menu dari katalog</th>
                      <th style="width:130px;">Jumlah</th>
                      <th style="width:80px;">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${d.packageComponents.map((comp, idx) => `
                      <tr>
                        <td>
                          <div style="font-weight:700;">${escapeHtml(comp.label)}</div>
                          <div style="font-size:11.5px;color:var(--text-secondary);">${comp.mode === 'choice' ? 'Pilihan pelanggan' : 'Item tetap'}</div>
                        </td>
                        <td>
                          <div class="chip-group" style="margin-top:0;">
                            ${comp.options.map(opt => `<span class="chip selected" style="cursor:default;">${escapeHtml(opt)}</span>`).join('')}
                          </div>
                          <div style="font-size:11.5px;color:var(--text-secondary);margin-top:4px;">
                            ${comp.mode === 'choice' ? 'Pelanggan pilih salah satu.' : 'Otomatis masuk ke paket.'}
                          </div>
                        </td>
                        <td>
                          <div class="qty-control">
                            <button class="qty-btn" onclick="changePkgCompQty(${idx}, -1)">−</button>
                            <span class="qty-val">${comp.qty}</span>
                            <button class="qty-btn" onclick="changePkgCompQty(${idx}, 1)">+</button>
                          </div>
                        </td>
                        <td>
                          <button class="btn-link danger" onclick="removePkgComp(${idx})">Hapus</button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          ` : ''}

          <div style="margin-top:20px;">
            <label class="field-label">Kategori * · boleh lebih dari satu</label>
            <div class="chip-group">
              ${state.categories.map(cat => `
                <button type="button" class="chip ${d.categories.includes(cat) ? 'selected' : ''}" onclick="toggleDraftTag('categories','${escapeHtml(cat)}')">
                  ${escapeHtml(cat)} ${d.categories.includes(cat) ? '×' : '+'}
                </button>
              `).join('')}
            </div>
          </div>

          <div style="margin-top:18px;">
            <label class="field-label">Predikat · opsional</label>
            <div class="chip-group">
              ${state.predicates.map(pr => `
                <button type="button" class="chip ${d.predicates.includes(pr) ? 'selected' : ''}" onclick="toggleDraftTag('predicates','${escapeHtml(pr)}')">
                  ${escapeHtml(pr)} ${d.predicates.includes(pr) ? '×' : '+'}
                </button>
              `).join('')}
            </div>
          </div>

          ${!isPaket ? `
            <div style="margin-top:18px;">
              <label class="field-label">Foto Menu</label>
              <div style="display:flex;align-items:center;gap:14px;">
                <div class="photo-placeholder" style="width:120px;height:66px;margin:0;">
                  ${d.photo ? `<img src="${d.photo}" />` : 'FOTO MENU'}
                </div>
                <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
                  Unggah foto
                  <input type="file" accept="image/*" style="display:none;" onchange="handleMenuPhotoUpload(this)" />
                </label>
              </div>
            </div>
          ` : ''}

          <div style="margin-top:18px;">
            <label class="field-label">Deskripsi</label>
            <textarea class="textarea" placeholder="Tulis deskripsi singkat menu..." oninput="state.owner.formDraft.desc=this.value">${escapeHtml(d.desc)}</textarea>
          </div>

          <div class="field-hint" style="margin-top:10px;">* Wajib diisi</div>

          <div style="display:flex;gap:12px;margin-top:22px;justify-content:flex-end;">
            <button class="btn btn-secondary" style="min-width:120px;" onclick="setView('owner-menu')">Batal</button>
            <button class="btn btn-primary" style="min-width:170px;" onclick="saveMenuForm()">${isPaket ? 'Simpan paket' : 'Simpan menu'}</button>
          </div>
        </div>
      `;
    }

    function updatePkgCatalogSearch(val) {
      state.owner.formDraft.catalogSearch = val;
      render();
      const inp = document.querySelector('.main-content input[placeholder^="Cari menu katalog"]');
      if (inp) { inp.focus(); inp.setSelectionRange(val.length, val.length); }
    }

    function addFixedPkgItem(name) {
      state.owner.formDraft.packageComponents.push({
        id: 'pc' + Date.now(),
        label: name,
        mode: 'fixed',
        options: [name],
        qty: 1
      });
      render();
    }

    function addPackageGroup() {
      state.owner.formDraft.packageComponents.push({
        id: 'pg' + Date.now(),
        label: 'Pilihan Tambahan',
        mode: 'choice',
        options: ['Ayam Crispy', 'Ayam Spicy'],
        qty: 1
      });
      render();
    }

    function changePkgCompQty(idx, delta) {
      const c = state.owner.formDraft.packageComponents[idx];
      if (!c) return;
      c.qty = Math.max(1, c.qty + delta);
      render();
    }

    function removePkgComp(idx) {
      state.owner.formDraft.packageComponents.splice(idx, 1);
      render();
    }

    function toggleDraftTag(field, val) {
      const arr = state.owner.formDraft[field];
      const idx = arr.indexOf(val);
      if (idx >= 0) arr.splice(idx, 1);
      else arr.push(val);
      render();
    }

    function handleMenuPhotoUpload(input) {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        state.owner.formDraft.photo = e.target.result;
        render();
      };
      reader.readAsDataURL(file);
    }

    function saveMenuForm() {
      const d = state.owner.formDraft;
      if (!d.name.trim() || d.price === '' || d.cost === '' || d.categories.length === 0) {
        showToast('Lengkapi data wajib', 'Nama menu, harga jual, harga modal, dan minimal 1 kategori wajib diisi.', 'error');
        return;
      }
      const isPaket = state.owner.formMode === 'paket';
      const payload = {
        name: d.name.trim(),
        type: isPaket ? 'Paket' : 'Satuan',
        kind: isPaket ? 'Paket' : d.kind,
        price: Number(d.price),
        cost: Number(d.cost),
        categories: [...d.categories],
        predicates: [...d.predicates],
        desc: d.desc.trim(),
        posCategory: isPaket ? 'Paket' : (d.kind === 'Minuman' ? 'Minuman' : 'Ayam'),
        photo: d.photo,
        packageComponents: isPaket ? JSON.parse(JSON.stringify(d.packageComponents)) : undefined
      };

      if (state.owner.editingMenuId) {
        const idx = state.menus.findIndex(m => m.id === state.owner.editingMenuId);
        if (idx >= 0) state.menus[idx] = { ...state.menus[idx], ...payload };
        showToast('Menu berhasil diubah', `Perubahan untuk ${payload.name} telah disimpan.`);
      } else {
        state.menus.push({ id: 'm' + Date.now(), ...payload });
        showToast('Menu berhasil ditambahkan', `${payload.name} kini tersedia di daftar menu.`);
      }
      setView('owner-menu');
    }

    function openDeleteMenuModal(menuId) {
      const m = state.menus.find(x => x.id === menuId);
      if (!m) return;
      document.getElementById('modal-root').innerHTML = `
        <div class="modal-backdrop" onclick="if(event.target===this)closeModal()">
          <div class="modal-box" style="max-width:420px;">
            <h2 style="font-size:20px;font-weight:700;">Hapus menu?</h2>
            <p style="font-size:14px;color:var(--text-secondary);margin-top:10px;line-height:1.5;">
              Menu <strong>${escapeHtml(m.name)}</strong> akan dihapus dari katalog dan tidak lagi tampil di layar Kasir.
            </p>
            <div style="display:flex;gap:12px;margin-top:22px;justify-content:flex-end;">
              <button class="btn btn-secondary" onclick="closeModal()">Batal</button>
              <button class="btn btn-primary" onclick="confirmDeleteMenu('${m.id}')">Hapus menu</button>
            </div>
          </div>
        </div>
      `;
    }

    function confirmDeleteMenu(menuId) {
      const m = state.menus.find(x => x.id === menuId);
      state.menus = state.menus.filter(x => x.id !== menuId);
      closeModal();
      render();
      if (m) showToast('Menu berhasil dihapus', `${m.name} telah dihapus dari daftar menu.`);
    }

    // =========================================================
    // OWNER: KATEGORI & PREDIKAT
    // =========================================================
    function renderOwnerTaxonomy(kind) {
      const isCat = kind === 'cat';
      const title = isCat ? 'Kategori' : 'Predikat';
      const list = isCat ? state.categories : state.predicates;
      const searchVal = isCat ? state.owner.catSearch : state.owner.predSearch;
      const editIdx = isCat ? state.owner.catEditIndex : state.owner.predEditIndex;
      const inputVal = isCat ? state.owner.catInput : state.owner.predInput;

      const filtered = list
        .map((name, idx) => ({ name, idx }))
        .filter(item => item.name.toLowerCase().includes(searchVal.toLowerCase()));

      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">${title}</h1>
            <p class="page-subtitle">Tambah, ubah, dan hapus ${title.toLowerCase()} menu.</p>
          </div>
        </div>

        ${renderOwnerSubTabs(isCat ? 'owner-cat' : 'owner-pred')}

        <div class="split-2col" style="grid-template-columns:1fr 340px;">
          <div>
            <label class="field-label">Cari ${title.toLowerCase()}</label>
            <input class="input" style="margin-bottom:14px;" placeholder="Cari nama..." value="${escapeHtml(searchVal)}" oninput="updateTaxSearch('${kind}', this.value)" />

            <div class="data-table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Nama ${title}</th>
                    <th style="width:130px;">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered.map(item => `
                    <tr>
                      <td style="font-weight:600;">${escapeHtml(item.name)}</td>
                      <td>
                        <div style="display:flex;gap:14px;">
                          <button class="btn-link" onclick="editTaxonomy('${kind}', ${item.idx})">Ubah</button>
                          <button class="btn-link danger" onclick="deleteTaxonomy('${kind}', ${item.idx})">Hapus</button>
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="card card-padded">
            <h2 style="font-size:18px;font-weight:700;">${editIdx !== null ? `Ubah ${title.toLowerCase()}` : `Tambah ${title.toLowerCase()}`}</h2>
            <div style="margin-top:16px;">
              <label class="field-label">Nama ${title} *</label>
              <input class="input" placeholder="${isCat ? 'Contoh: Minuman Dingin' : 'Contoh: Kids Friendly'}" value="${escapeHtml(inputVal)}" oninput="state.owner.${isCat ? 'catInput' : 'predInput'}=this.value" />
            </div>
            <div style="display:flex;gap:10px;margin-top:20px;">
              <button class="btn btn-primary" style="flex:1;" onclick="saveTaxonomy('${kind}')">Simpan</button>
              <button class="btn btn-secondary" onclick="resetTaxonomy('${kind}')">Batal</button>
            </div>
          </div>
        </div>
      `;
    }

    function updateTaxSearch(kind, val) {
      if (kind === 'cat') state.owner.catSearch = val;
      else state.owner.predSearch = val;
      render();
      const inp = document.querySelector('.main-content input[placeholder="Cari nama..."]');
      if (inp) { inp.focus(); inp.setSelectionRange(val.length, val.length); }
    }

    function editTaxonomy(kind, idx) {
      if (kind === 'cat') { state.owner.catEditIndex = idx; state.owner.catInput = state.categories[idx]; }
      else { state.owner.predEditIndex = idx; state.owner.predInput = state.predicates[idx]; }
      render();
    }

    function resetTaxonomy(kind) {
      if (kind === 'cat') { state.owner.catEditIndex = null; state.owner.catInput = ''; }
      else { state.owner.predEditIndex = null; state.owner.predInput = ''; }
      render();
    }

    function saveTaxonomy(kind) {
      const isCat = kind === 'cat';
      const list = isCat ? state.categories : state.predicates;
      const val = (isCat ? state.owner.catInput : state.owner.predInput).trim();
      const idx = isCat ? state.owner.catEditIndex : state.owner.predEditIndex;
      if (!val) { showToast('Nama wajib diisi', '', 'error'); return; }
      if (idx !== null) {
        list[idx] = val;
        showToast(`${isCat ? 'Kategori' : 'Predikat'} diubah`, `Diperbarui menjadi "${val}".`);
      } else {
        list.push(val);
        showToast(`${isCat ? 'Kategori' : 'Predikat'} ditambahkan`, `"${val}" berhasil disimpan.`);
      }
      resetTaxonomy(kind);
    }

    function deleteTaxonomy(kind, idx) {
      const isCat = kind === 'cat';
      const list = isCat ? state.categories : state.predicates;
      const removed = list.splice(idx, 1)[0];
      resetTaxonomy(kind);
      showToast(`${isCat ? 'Kategori' : 'Predikat'} dihapus`, `"${removed}" telah dihapus.`);
    }

    // =========================================================
    // OWNER: PENGATURAN BIAYA
    // =========================================================
    function renderOwnerFee() {
      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">Pengaturan biaya</h1>
            <p class="page-subtitle">Pajak dan service fee yang diterapkan otomatis di transaksi Kasir.</p>
          </div>
        </div>

        ${renderOwnerSubTabs('owner-fee')}

        <div class="card card-padded" style="max-width:560px;padding:28px;">
          ${state.fees.savedBanner ? `
            <div class="status-box success" style="margin-top:0;margin-bottom:20px;display:flex;align-items:center;gap:12px;">
              <span style="font-size:18px;font-weight:700;">✓</span>
              <div>
                <div style="font-weight:700;">Pengaturan biaya berhasil disimpan</div>
                <div class="mono" style="font-size:12.5px;margin-top:2px;">Pajak ${state.fees.tax}% · Service fee ${state.fees.service}%</div>
              </div>
            </div>
          ` : ''}

          <h2 style="font-size:18px;font-weight:700;">Pajak dan service fee</h2>
          <p style="font-size:13px;color:var(--text-secondary);margin-top:4px;">Persentase digunakan dalam rincian tagihan pelanggan.</p>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:20px;">
            <div>
              <label class="field-label">Pajak (%)</label>
              <input id="fee-tax-input" class="input mono" type="number" min="0" max="50" value="${state.fees.tax}" />
              <div class="field-hint">Satuan persen (%)</div>
            </div>
            <div>
              <label class="field-label">Service Fee (%)</label>
              <input id="fee-svc-input" class="input mono" type="number" min="0" max="50" value="${state.fees.service}" />
              <div class="field-hint">Satuan persen (%)</div>
            </div>
          </div>

          <button class="btn btn-primary" style="margin-top:24px;min-width:200px;" onclick="saveFees()">Simpan pengaturan</button>
        </div>
      `;
    }

    function saveFees() {
      const t = Number(document.getElementById('fee-tax-input').value);
      const s = Number(document.getElementById('fee-svc-input').value);
      state.fees.tax = isNaN(t) ? 10 : Math.max(0, t);
      state.fees.service = isNaN(s) ? 5 : Math.max(0, s);
      state.fees.savedBanner = true;
      render();
      showToast('Pengaturan biaya disimpan', `Pajak ${state.fees.tax}% · Service fee ${state.fees.service}% aktif di Kasir.`);
    }

    // =========================================================
    // OWNER: LAPORAN KEUNTUNGAN & BANDINGKAN
    // =========================================================
    function renderOwnerProfit() {
      const gran = state.owner.profitGranularity;
      const data = PROFIT_DATA[gran];
      const totalRp = data.points.reduce((sum, p) => sum + p.val * 1000, 0);
      const yTicks = [data.maxY, Math.round(data.maxY * 2 / 3), Math.round(data.maxY / 3), 0];

      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">Laporan keuntungan</h1>
            <p class="page-subtitle">Pilih mingguan (Senin–Minggu), bulanan, tahunan, atau rentang khusus.</p>
          </div>
        </div>

        <div class="tab-row" style="margin-bottom:20px;">
          ${['Mingguan', 'Bulanan', 'Tahunan', 'Rentang khusus'].map(g => `
            <button class="tab-btn ${gran === g ? 'active' : ''}" onclick="state.owner.profitGranularity='${g}';render()">${g}</button>
          `).join('')}
          <button class="btn btn-secondary" style="flex:1;min-width:160px;" onclick="setView('owner-profit-compare')">Bandingkan timeline</button>
        </div>

        <div style="display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:22px;">
          <div>
            <label class="field-label">Tanggal mulai</label>
            <input class="input" type="date" style="width:208px;" value="${state.owner.profitStart}" onchange="state.owner.profitStart=this.value;render()" />
          </div>
          <div>
            <label class="field-label">Tanggal akhir</label>
            <input class="input" type="date" style="width:208px;" value="${state.owner.profitEnd}" onchange="state.owner.profitEnd=this.value;render()" />
          </div>
          <div style="padding-bottom:11px;font-size:13px;color:var(--text-secondary);">Durasi: ${escapeHtml(data.duration)}</div>
        </div>

        <div class="card card-padded" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px;margin-bottom:20px;">
          <div>
            <div style="font-size:14px;font-weight:700;">Keuntungan periode terpilih</div>
            <div class="mono" style="font-size:32px;font-weight:600;color:var(--red-500);margin-top:4px;">${formatRp(totalRp)}</div>
          </div>
          <div class="mono" style="font-size:13px;color:var(--text-secondary);">Σ [(harga jual − modal) × jumlah]</div>
        </div>

        <div class="card chart-card">
          <div class="chart-title">Timeline keuntungan</div>
          <div class="chart-sub">${escapeHtml(data.unit)}</div>

          <div class="bar-chart">
            <div class="chart-yaxis">
              ${yTicks.map(v => `<span>${v}</span>`).join('')}
            </div>
            <div class="chart-plot">
              <div class="chart-bars-area">
                <div class="chart-gridlines">
                  <div class="chart-gridline"></div>
                  <div class="chart-gridline"></div>
                  <div class="chart-gridline"></div>
                  <div class="chart-gridline"></div>
                </div>
                ${data.points.map(p => {
                  const pct = Math.min(86, Math.max(4, Math.round((p.val / data.maxY) * 86)));
                  return `
                    <div class="bar-group">
                      <div class="bar-pair">
                        <div class="bar-col">
                          <div class="bar-val">${p.val}</div>
                          <div class="bar-rect red" style="height:${pct}%;" title="${p.label}: ${formatRp(p.val * 1000)}"></div>
                        </div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
              <div class="chart-xlabels">
                ${data.points.map(p => `<div class="chart-xlabel">${escapeHtml(p.label)}</div>`).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function renderOwnerProfitCompare() {
      const gran = state.owner.profitGranularity;
      const data = PROFIT_DATA[gran];
      const activeTotal = data.points.reduce((s, p) => s + p.val * 1000, 0);
      const cmpTotal = data.points.reduce((s, p) => s + p.cmp * 1000, 0);
      const diff = activeTotal - cmpTotal;
      const pct = cmpTotal > 0 ? Math.round((diff / cmpTotal) * 100) : 0;
      const yTicks = [data.maxY, Math.round(data.maxY * 2 / 3), Math.round(data.maxY / 3), 0];

      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">Bandingkan keuntungan</h1>
            <p class="page-subtitle">Bandingkan keuntungan dua periode dengan durasi yang sama.</p>
          </div>
          <button class="btn btn-secondary" onclick="setView('owner-profit')">← Kembali ke laporan</button>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
          <div>
            <label class="field-label">Periode aktif</label>
            <input class="input input-readonly" readonly value="${escapeHtml(data.rangeLabel)} · ${escapeHtml(data.duration)}" />
          </div>
          <div>
            <label class="field-label">Periode Pembanding</label>
            <select class="select" onchange="state.owner.profitGranularity=this.value;render()">
              <option value="Rentang khusus" ${gran === 'Rentang khusus' ? 'selected' : ''}>27 Okt–2 Nov 2026 (7 hari)</option>
              <option value="Mingguan" ${gran === 'Mingguan' ? 'selected' : ''}>26 Okt–1 Nov 2026 (Mingguan)</option>
              <option value="Bulanan" ${gran === 'Bulanan' ? 'selected' : ''}>Okt 2026 (Bulanan)</option>
              <option value="Tahunan" ${gran === 'Tahunan' ? 'selected' : ''}>Tahun 2025 (Tahunan)</option>
            </select>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
          <div style="font-size:13px;color:var(--success);font-weight:600;">
            Periode aktif: ${escapeHtml(data.duration)} &nbsp;·&nbsp; Pembanding: ${escapeHtml(data.duration)} ✓
          </div>
          <button class="btn btn-primary" onclick="showToast('Perbandingan diperbarui','Menampilkan grafik dua periode terpilih.')">Tampilkan perbandingan</button>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:18px;">
          <div class="card card-padded">
            <div style="font-size:13px;">Periode aktif</div>
            <div class="mono" style="font-size:28px;font-weight:600;color:var(--red-500);margin-top:6px;">${formatRp(activeTotal)}</div>
          </div>
          <div class="card card-padded">
            <div style="font-size:13px;">Periode pembanding</div>
            <div class="mono" style="font-size:28px;font-weight:600;color:var(--red-500);margin-top:6px;">${formatRp(cmpTotal)}</div>
          </div>
        </div>

        <div style="font-size:17px;font-weight:700;color:${diff >= 0 ? 'var(--success)' : 'var(--danger)'};margin-bottom:16px;">
          Selisih ${diff >= 0 ? '+' : ''}${formatRp(diff)} &nbsp;/&nbsp; ${diff >= 0 ? '+' : ''}${pct}%
        </div>

        <div class="card chart-card">
          <div class="chart-title">Perbandingan keuntungan</div>
          <div class="chart-sub">
            <span><span class="legend-dot" style="background:var(--red-500);"></span>Aktif: ${escapeHtml(data.rangeLabel)}</span>
            <span><span class="legend-dot" style="background:var(--yellow-400);"></span>Pembanding: ${escapeHtml(data.compareLabel)}</span>
            <span>· ${escapeHtml(data.unit)}</span>
          </div>

          <div class="bar-chart">
            <div class="chart-yaxis">
              ${yTicks.map(v => `<span>${v}</span>`).join('')}
            </div>
            <div class="chart-plot">
              <div class="chart-bars-area">
                <div class="chart-gridlines">
                  <div class="chart-gridline"></div>
                  <div class="chart-gridline"></div>
                  <div class="chart-gridline"></div>
                  <div class="chart-gridline"></div>
                </div>
                ${data.points.map(p => {
                  const p1 = Math.min(86, Math.max(4, Math.round((p.val / data.maxY) * 86)));
                  const p2 = Math.min(86, Math.max(4, Math.round((p.cmp / data.maxY) * 86)));
                  return `
                    <div class="bar-group">
                      <div class="bar-pair">
                        <div class="bar-col narrow">
                          <div class="bar-val">${p.val}</div>
                          <div class="bar-rect red" style="height:${p1}%;" title="Aktif: ${formatRp(p.val * 1000)}"></div>
                        </div>
                        <div class="bar-col narrow">
                          <div class="bar-val">${p.cmp}</div>
                          <div class="bar-rect yellow" style="height:${p2}%;" title="Pembanding: ${formatRp(p.cmp * 1000)}"></div>
                        </div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
              <div class="chart-xlabels">
                ${data.points.map(p => `<div class="chart-xlabel">${escapeHtml(p.cmpLabel)}</div>`).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // =========================================================
    // OWNER: TREN MENU & PERBANDINGAN TREN
    // =========================================================
    function getTrendMultiplier(gran) {
      if (gran === 'Bulanan') return 4;
      if (gran === 'Tahunan') return 48;
      return 1;
    }

    function renderOwnerTrend() {
      const gran = state.owner.trendGranularity;
      const mult = getTrendMultiplier(gran);
      const entries = Object.entries(TREND_MENUS).map(([name, info]) => ({
        name,
        category: info.category,
        sold: info.daily.reduce((a, b) => a + b, 0) * mult
      }));
      const top5 = [...entries].sort((a, b) => b.sold - a.sold).slice(0, 5);
      const low5 = [...entries].sort((a, b) => a.sold - b.sold).slice(0, 5);

      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">Tren menu</h1>
            <p class="page-subtitle">Lihat peringkat berdasarkan porsi terjual, lalu pilih menu untuk melihat trennya.</p>
          </div>
        </div>

        <div class="tab-row" style="max-width:680px;margin-bottom:20px;">
          ${['Mingguan', 'Bulanan', 'Tahunan', 'Rentang khusus'].map(g => `
            <button class="tab-btn ${gran === g ? 'active' : ''}" onclick="state.owner.trendGranularity='${g}';render()">${g}</button>
          `).join('')}
        </div>

        <div style="display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap;">
          <div>
            <label class="field-label">Tanggal mulai</label>
            <input class="input" type="date" style="width:208px;" value="${state.owner.trendStart}" onchange="state.owner.trendStart=this.value;render()" />
          </div>
          <div>
            <label class="field-label">Tanggal akhir</label>
            <input class="input" type="date" style="width:208px;" value="${state.owner.trendEnd}" onchange="state.owner.trendEnd=this.value;render()" />
          </div>
          <div style="padding-bottom:11px;font-size:13px;color:var(--text-secondary);">
            Durasi: ${gran === 'Bulanan' ? '30 hari' : (gran === 'Tahunan' ? '365 hari' : '7 hari')}
          </div>
        </div>

        <div class="rank-grid">
          <div class="card card-padded">
            <h2 style="font-size:20px;font-weight:700;margin-bottom:16px;">5 menu paling laris</h2>
            <div style="display:grid;grid-template-columns:1fr 64px 66px;padding:0 12px 8px;font-size:12px;font-weight:700;">
              <span>Nama menu / Kategori</span><span style="text-align:center;">Terjual</span><span></span>
            </div>
            <div style="display:flex;flex-direction:column;gap:4px;">
              ${top5.map((m, i) => `
                <div class="rank-row">
                  <div>
                    <div style="font-weight:700;font-size:14px;">${i + 1}. &nbsp;${escapeHtml(m.name)}</div>
                    <div style="font-size:12px;color:var(--text-secondary);padding-left:20px;">${escapeHtml(m.category)}</div>
                  </div>
                  <div class="mono" style="text-align:center;font-size:17px;font-weight:600;">${m.sold}</div>
                  <div style="text-align:right;">
                    <button class="btn-link dark" onclick="openTrendDetail('${escapeHtml(m.name)}')">Detail ›</button>
                  </div>
                </div>
              `).join('')}
            </div>
            <div style="font-size:11px;font-weight:700;margin-top:16px;">Diurutkan dari porsi terjual terbanyak.</div>
          </div>

          <div class="card card-padded">
            <h2 style="font-size:20px;font-weight:700;color:var(--danger);margin-bottom:16px;">5 menu kurang laris</h2>
            <div style="display:grid;grid-template-columns:1fr 64px 66px;padding:0 12px 8px;font-size:12px;font-weight:700;">
              <span>Nama menu / Kategori</span><span style="text-align:center;">Terjual</span><span></span>
            </div>
            <div style="display:flex;flex-direction:column;gap:4px;">
              ${low5.map((m, i) => `
                <div class="rank-row">
                  <div>
                    <div style="font-weight:700;font-size:14px;">${i + 1}. &nbsp;${escapeHtml(m.name)}</div>
                    <div style="font-size:12px;color:var(--text-secondary);padding-left:20px;">${escapeHtml(m.category)}</div>
                  </div>
                  <div class="mono" style="text-align:center;font-size:17px;font-weight:600;">${m.sold}</div>
                  <div style="text-align:right;">
                    <button class="btn-link dark" onclick="openTrendDetail('${escapeHtml(m.name)}')">Detail ›</button>
                  </div>
                </div>
              `).join('')}
            </div>
            <div style="font-size:11px;font-weight:700;margin-top:16px;">Diurutkan dari porsi terjual paling sedikit.</div>
          </div>
        </div>

        <button class="btn btn-primary" style="margin-top:20px;min-width:250px;" onclick="setView('owner-trend-compare')">
          Lihat tren menu lain
        </button>
      `;
    }

    function openTrendDetail(menuName) {
      state.owner.trendMenu1 = menuName;
      if (state.owner.trendMenu2 === menuName) state.owner.trendMenu2 = '';
      setView('owner-trend-compare');
    }

    function renderOwnerTrendCompare() {
      const m1Name = state.owner.trendMenu1 || 'Ayam Crispy';
      const m2Name = state.owner.trendMenu2 || '';
      const gran = state.owner.trendCompareGranularity;
      const mult = getTrendMultiplier(gran);
      const allNames = Object.keys(TREND_MENUS);

      const m1 = TREND_MENUS[m1Name] || TREND_MENUS['Ayam Crispy'];
      const m2 = m2Name ? TREND_MENUS[m2Name] : null;

      const s1 = m1.daily.map(v => v * mult);
      const s2 = m2 ? m2.daily.map(v => v * mult) : null;
      const sum1 = s1.reduce((a, b) => a + b, 0);
      const sum2 = s2 ? s2.reduce((a, b) => a + b, 0) : 0;

      const maxVal = Math.max(...s1, ...(s2 || [0]), 10);
      const maxY = Math.ceil(maxVal / 10) * 10;

      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">Bandingkan tren menu</h1>
            <p class="page-subtitle">Pilih dua menu berbeda, lalu tentukan periode dengan durasi yang sama.</p>
          </div>
          <button class="btn btn-secondary" onclick="setView('owner-trend')">← Kembali ke tren menu</button>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
          <div>
            <label class="field-label">Menu 1</label>
            <select class="select" onchange="state.owner.trendMenu1=this.value;render()">
              ${allNames.map(n => `<option value="${escapeHtml(n)}" ${m1Name === n ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label">Menu 2 · opsional untuk membandingkan</label>
            <select class="select" onchange="state.owner.trendMenu2=this.value;render()">
              <option value="" ${!m2Name ? 'selected' : ''}>— Tidak membandingkan —</option>
              ${allNames.filter(n => n !== m1Name).map(n => `<option value="${escapeHtml(n)}" ${m2Name === n ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('')}
            </select>
            ${m2Name ? `
              <div style="text-align:right;margin-top:6px;">
                <button class="btn-link danger" style="text-decoration:underline;" onclick="state.owner.trendMenu2='';render()">Hapus pembanding</button>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="tab-row" style="max-width:640px;margin-top:16px;">
          ${['Mingguan', 'Bulanan', 'Tahunan', 'Rentang khusus'].map(g => `
            <button class="tab-btn ${gran === g ? 'active' : ''}" style="height:38px;" onclick="state.owner.trendCompareGranularity='${g}';render()">${g}</button>
          `).join('')}
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:18px;">
          <div>
            <label class="field-label">Periode Menu 1</label>
            <input class="input input-readonly" readonly value="3–9 Nov 2026 · ${gran === 'Bulanan' ? '30 hari' : (gran === 'Tahunan' ? '365 hari' : '7 hari')}" />
          </div>
          <div>
            <label class="field-label">Periode Menu 2</label>
            <input class="input input-readonly" readonly value="${m2 ? `3–9 Nov 2026 · ${gran === 'Bulanan' ? '30 hari' : (gran === 'Tahunan' ? '365 hari' : '7 hari')}` : '—'}" />
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
          <div style="font-size:12.5px;color:var(--text-secondary);">
            ${m2 ? 'Durasi sesuai: Menu 1 = 7 hari · Menu 2 = 7 hari' : 'Menampilkan tren tunggal untuk Menu 1'}
          </div>
          <button class="btn btn-primary" onclick="showToast('Grafik tren diperbarui','Data penjualan porsi per hari berhasil dimuat.')">
            ${m2 ? 'Bandingkan 2 menu' : 'Tampilkan tren menu'}
          </button>
        </div>

        <div class="card card-padded" style="display:grid;grid-template-columns:${m2 ? '1fr 1fr' : '1fr'};gap:20px;margin-bottom:20px;">
          <div>
            <div style="font-size:14px;font-weight:700;">${escapeHtml(m1Name)} · ${escapeHtml(m1.category)}</div>
            <div style="font-size:23px;font-weight:700;margin-top:6px;"><span class="mono" style="color:var(--red-500);">${sum1}</span> porsi terjual</div>
          </div>
          ${m2 ? `
            <div>
              <div style="font-size:14px;font-weight:700;">${escapeHtml(m2Name)} · ${escapeHtml(m2.category)}</div>
              <div style="font-size:23px;font-weight:700;margin-top:6px;"><span class="mono" style="color:var(--yellow-800);">${sum2}</span> porsi terjual</div>
            </div>
          ` : ''}
        </div>

        <div class="card chart-card">
          <div class="chart-title">Tren penjualan &nbsp;/&nbsp; porsi per hari</div>
          <div class="chart-sub">
            <span><span class="legend-dot" style="background:var(--red-500);"></span>${escapeHtml(m1Name)}</span>
            ${m2 ? `<span><span class="legend-dot" style="background:var(--yellow-400);"></span>${escapeHtml(m2Name)}</span>` : ''}
          </div>

          <div class="bar-chart">
            <div class="chart-plot">
              <div class="chart-bars-area">
                <div class="chart-gridlines">
                  <div class="chart-gridline"></div>
                  <div class="chart-gridline"></div>
                  <div class="chart-gridline"></div>
                  <div class="chart-gridline"></div>
                </div>
                ${TREND_DAYS.map((day, i) => {
                  const h1 = Math.min(86, Math.max(4, Math.round((s1[i] / maxY) * 86)));
                  const h2 = s2 ? Math.min(86, Math.max(4, Math.round((s2[i] / maxY) * 86))) : 0;
                  return `
                    <div class="bar-group">
                      <div class="bar-pair">
                        <div class="bar-col narrow">
                          <div class="bar-val">${s1[i]}</div>
                          <div class="bar-rect red" style="height:${h1}%;"></div>
                        </div>
                        ${s2 ? `
                          <div class="bar-col narrow">
                            <div class="bar-val">${s2[i]}</div>
                            <div class="bar-rect yellow" style="height:${h2}%;"></div>
                          </div>
                        ` : ''}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
              <div class="chart-xlabels">
                ${TREND_DAYS.map(day => `<div class="chart-xlabel">${day}</div>`).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    render();
