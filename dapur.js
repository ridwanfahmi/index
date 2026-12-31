    // DAPUR VIEWS
    // =========================================================
    function renderDapurQueue() {
      const activeOrders = state.orders.filter(o => !o.completed);
      const completedOrders = state.orders.filter(o => o.completed);
      const isAct = state.dapur.queueTab === 'active';

      const perPage = 3;
      const totalPages = Math.max(1, Math.ceil(activeOrders.length / perPage));
      if (state.dapur.page > totalPages) state.dapur.page = totalPages;
      const startIdx = (state.dapur.page - 1) * perPage;
      const pageItems = activeOrders.slice(startIdx, startIdx + perPage);

      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">${isAct ? 'Antrean pesanan' : 'Pesanan selesai'}</h1>
            <p class="page-subtitle" style="font-size:15px;font-weight:700;color:var(--text-primary);">
              ${isAct ? `${activeOrders.length} Pesanan Aktif` : `${completedOrders.length} Pesanan Selesai`}
            </p>
          </div>
        </div>

        <div class="tab-row" style="max-width:580px;">
          <button class="tab-btn ${isAct ? 'active' : ''}" onclick="setDapurQueueTab('active')">Pesanan Aktif (${activeOrders.length})</button>
          <button class="tab-btn ${!isAct ? 'active' : ''}" onclick="setDapurQueueTab('completed')">Pesanan Selesai (${completedOrders.length})</button>
        </div>

        ${isAct ? `
          ${pageItems.length === 0 ? `
            <div class="card card-padded" style="margin-top:20px;text-align:center;color:var(--text-secondary);padding:48px;">
              Tidak ada pesanan aktif di antrean dapur.
            </div>
          ` : `
            <div class="kitchen-grid">
              ${pageItems.map(o => {
                const prog = getOrderProgress(o);
                const statusLabel = getOrderStatusLabel(o);
                return `
                  <div class="card order-ticket">
                    <div class="ticket-code">${escapeHtml(o.code)}</div>
                    <div class="ticket-meta">${escapeHtml(o.type)} &nbsp;/&nbsp; ${escapeHtml(o.time)}</div>
                    <div class="ticket-location">${o.table ? `MEJA ${escapeHtml(o.table)}` : 'TANPA MEJA'}</div>

                    <div style="font-size:13px;font-weight:700;margin-top:18px;">Daftar menu</div>
                    <div class="ticket-menu-list">
                      ${o.groups.map(g => g.isPackage ? `
                        <div style="margin-bottom:6px;">
                          <div>${g.qty} × ${escapeHtml(g.title)}</div>
                          ${g.tasks.map(t => `
                            <div class="sub-item">
                              <span>${t.qty} ${escapeHtml(t.name)}</span>
                              ${t.done ? '<span style="color:var(--success);font-weight:700;">✓</span>' : ''}
                            </div>
                          `).join('')}
                        </div>
                      ` : `
                        <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
                          <span>${g.qty} × ${escapeHtml(g.title)}</span>
                          ${g.tasks[0]?.done ? '<span style="color:var(--success);font-weight:700;">✓</span>' : ''}
                        </div>
                      `).join('')}
                    </div>

                    <div style="margin-top:16px;">
                      <div class="status-badge warn">${statusLabel}</div>
                      <div class="mono" style="font-size:13px;font-weight:600;margin-top:12px;">${prog.done}/${prog.total} menu selesai</div>
                      <button class="btn btn-primary" style="width:100%;margin-top:12px;" onclick="openKitchenOrder('${o.code}')">Lihat Detail</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="pagination-bar">
              <div style="font-size:13px;color:var(--text-secondary);">
                Menampilkan ${startIdx + 1}–${Math.min(startIdx + perPage, activeOrders.length)} dari ${activeOrders.length} pesanan
              </div>
              <div class="pagination-btns">
                <button class="page-btn" ${state.dapur.page <= 1 ? 'disabled' : ''} onclick="setDapurPage(${state.dapur.page - 1})">‹</button>
                ${Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
                  <button class="page-btn ${state.dapur.page === p ? 'active' : ''}" onclick="setDapurPage(${p})">${p}</button>
                `).join('')}
                <button class="page-btn" ${state.dapur.page >= totalPages ? 'disabled' : ''} onclick="setDapurPage(${state.dapur.page + 1})">›</button>
              </div>
            </div>
          `}
        ` : `
          <div class="data-table-wrap" style="margin-top:20px;">
            ${completedOrders.length === 0 ? `
              <div style="padding:48px;text-align:center;color:var(--text-secondary);">
                Antrean selesai kosong. Tandai seluruh menu pada pesanan aktif untuk menyelesaikannya.
              </div>
            ` : `
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Nomor pesanan</th>
                    <th>Jenis pesanan</th>
                    <th>Meja</th>
                    <th>Waktu pesanan</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  ${completedOrders.map(o => `
                    <tr>
                      <td class="mono" style="font-weight:600;">${escapeHtml(o.code)}</td>
                      <td>${escapeHtml(o.type)}</td>
                      <td class="mono">${o.table ? `MEJA ${escapeHtml(o.table)}` : 'TANPA MEJA'}</td>
                      <td class="mono">${escapeHtml(o.time)}</td>
                      <td><button class="btn-link" onclick="openKitchenOrder('${o.code}')">Lihat detail</button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            `}
          </div>
        `}
      `;
    }

    function setDapurQueueTab(t) { state.dapur.queueTab = t; state.dapur.page = 1; render(); }
    function setDapurPage(p) { state.dapur.page = p; render(); }
    function openKitchenOrder(code) { state.dapur.selectedOrderCode = code; setView('dapur-detail'); }

    function renderDapurDetail() {
      const o = state.orders.find(x => x.code === state.dapur.selectedOrderCode);
      if (!o) { setView('dapur-queue'); return ''; }
      const prog = getOrderProgress(o);
      const allDone = prog.done === prog.total && prog.total > 0;
      const statusLabel = getOrderStatusLabel(o);

      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">${allDone ? 'Detail pesanan selesai' : 'Detail pesanan'}</h1>
            ${allDone ? `<p class="page-subtitle" style="color:var(--success);font-weight:600;">Seluruh menu pada pesanan ini sudah selesai dikerjakan.</p>` : ''}
          </div>
          <button class="btn btn-secondary" onclick="state.dapur.queueTab='${allDone ? 'completed' : 'active'}';setView('dapur-queue')">
            ← ${allDone ? 'Kembali ke pesanan selesai' : 'Kembali ke antrean'}
          </button>
        </div>

        <div class="card card-padded" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px;">
          <div>
            <div class="mono" style="font-size:28px;font-weight:600;">${escapeHtml(o.code)}</div>
            <div class="mono" style="font-size:14px;font-weight:500;color:${allDone ? 'var(--success)' : 'var(--warning)'};margin-top:6px;">
              ${escapeHtml(o.type)} &nbsp;/&nbsp; Waktu pesanan ${escapeHtml(o.time)} &nbsp;/&nbsp; Status: ${statusLabel}
            </div>
          </div>
          <div style="background:var(--bg-subtle);border-radius:var(--radius-xs);padding:14px 28px;min-width:210px;text-align:center;">
            <div class="mono" style="font-size:32px;font-weight:600;color:var(--red-600);">
              ${o.table ? `MEJA ${escapeHtml(o.table)}` : 'TANPA MEJA'}
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:24px;margin-bottom:12px;">
          <div style="font-size:18px;font-weight:700;">Daftar Menu</div>
          <div class="mono" style="font-size:14px;font-weight:600;">${prog.done}/${prog.total} menu selesai</div>
        </div>

        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Nama Menu / Isi Paket</th>
                <th style="width:120px;">Jumlah</th>
                <th style="width:240px;">Status Menu</th>
              </tr>
            </thead>
            <tbody>
              ${o.groups.map(g => {
                if (g.isPackage) {
                  return `
                    <tr style="background:var(--bg-subtle);">
                      <td style="font-weight:700;">Paket · ${escapeHtml(g.title)} — Isi Paket</td>
                      <td>${g.qty} paket</td>
                      <td></td>
                    </tr>
                    ${g.tasks.map(t => `
                      <tr>
                        <td style="padding-left:24px;">↳ ${escapeHtml(t.name)}</td>
                        <td class="mono">${t.qty}</td>
                        <td>
                          ${t.done ? `
                            <button class="btn" style="width:100%;background:var(--success-tint);color:var(--success);" onclick="toggleKitchenTask('${o.code}','${t.id}')">✓ Selesai</button>
                          ` : `
                            <button class="btn btn-primary" style="width:100%;" onclick="toggleKitchenTask('${o.code}','${t.id}')">Tandai Selesai</button>
                          `}
                        </td>
                      </tr>
                    `).join('')}
                  `;
                }
                const t = g.tasks[0];
                return `
                  <tr>
                    <td>Satuan · ${escapeHtml(g.title)}</td>
                    <td class="mono">${t.qty}</td>
                    <td>
                      ${t.done ? `
                        <button class="btn" style="width:100%;background:var(--success-tint);color:var(--success);" onclick="toggleKitchenTask('${o.code}','${t.id}')">✓ Selesai</button>
                      ` : `
                        <button class="btn btn-primary" style="width:100%;" onclick="toggleKitchenTask('${o.code}','${t.id}')">Tandai Selesai</button>
                      `}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    function toggleKitchenTask(orderCode, taskId) {
      const o = state.orders.find(x => x.code === orderCode);
      if (!o) return;
      for (const g of o.groups) {
        const t = g.tasks.find(x => x.id === taskId);
        if (t) { t.done = !t.done; break; }
      }
      const prog = getOrderProgress(o);
      if (prog.done === prog.total && prog.total > 0) {
        o.completed = true;
        showToast('Pesanan selesai', `${o.code} dipindahkan ke Pesanan Selesai.`);
      } else {
        o.completed = false;
      }
      render();
    }

    function renderDapurStock() {
      const lowItems = state.stocks.filter(s => s.current < s.needed);
      const filtered = state.stocks.filter(s => {
        if (state.dapur.stockFilter === 'Kurang') return s.current < s.needed;
        if (state.dapur.stockFilter === 'Mencukupi') return s.current >= s.needed;
        return true;
      });

      return `
        <div class="page-header">
          <h1 class="page-title">Stok siap saji</h1>
        </div>

        ${lowItems.length > 0 ? `
          <div class="alert-banner low">
            Stok kurang: ${lowItems.map(x => `${escapeHtml(x.name)} membutuhkan ${x.needed - x.current} porsi lagi`).join(', ')}.
          </div>
        ` : `
          <div class="alert-banner ok">
            ✓ Seluruh stok siap saji saat ini mencukupi kebutuhan pesanan aktif.
          </div>
        `}

        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:12px;flex-wrap:wrap;">
          <div style="font-size:19px;font-weight:700;">Nama makanan / stok siap saji</div>
          <select class="select" style="width:240px;font-weight:700;" onchange="state.dapur.stockFilter=this.value;render()">
            <option value="Semua" ${state.dapur.stockFilter === 'Semua' ? 'selected' : ''}>Semua status</option>
            <option value="Kurang" ${state.dapur.stockFilter === 'Kurang' ? 'selected' : ''}>Kurang</option>
            <option value="Mencukupi" ${state.dapur.stockFilter === 'Mencukupi' ? 'selected' : ''}>Mencukupi</option>
          </select>
        </div>

        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Nama Makanan</th>
                <th>Stok Saat Ini</th>
                <th>Total Kebutuhan</th>
                <th>Sisa / Kekurangan</th>
                <th>Status Stok</th>
                <th style="width:170px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(s => {
                const diff = s.current - s.needed;
                const isLow = diff < 0;
                return `
                  <tr>
                    <td style="font-weight:700;">${escapeHtml(s.name)}</td>
                    <td class="mono">${s.current}</td>
                    <td class="mono">${s.needed}</td>
                    <td style="color:${isLow ? 'var(--danger)' : 'var(--success)'};">${isLow ? `Kurang ${Math.abs(diff)}` : `Sisa ${diff}`}</td>
                    <td style="font-weight:700;color:${isLow ? 'var(--danger)' : 'var(--success)'};">${isLow ? 'Kurang' : 'Mencukupi'}</td>
                    <td>
                      <button class="btn ${isLow ? 'btn-primary' : 'btn-secondary'}" style="height:36px;width:140px;" onclick="openEditStock('${s.id}')">Tambah stok</button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    function openEditStock(id) {
      const s = state.stocks.find(x => x.id === id);
      if (!s) return;
      state.dapur.editingStockId = id;
      state.dapur.stockDelta = Math.max(1, s.needed - s.current + 2);
      setView('dapur-stock-edit');
    }

    function renderDapurStockEdit() {
      const s = state.stocks.find(x => x.id === state.dapur.editingStockId);
      if (!s) { setView('dapur-stock'); return ''; }
      const delta = Math.max(0, Number(state.dapur.stockDelta) || 0);
      const nextStock = s.current + delta;
      const diff = nextStock - s.needed;
      const isOk = diff >= 0;

      return `
        <div class="page-header">
          <h1 class="page-title">Perbarui stok</h1>
          <button class="btn btn-secondary" onclick="setView('dapur-stock')">← Kembali ke stok siap saji</button>
        </div>

        <div class="split-2col" style="grid-template-columns:1fr 380px;">
          <div class="card card-padded">
            <h2 style="font-size:20px;font-weight:700;">${escapeHtml(s.name)}</h2>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px;">
              <div class="status-box" style="margin-top:0;">
                <div style="font-size:12px;color:var(--text-secondary);">Stok Saat Ini</div>
                <div class="mono" style="font-size:20px;font-weight:600;margin-top:4px;">${s.current} porsi</div>
              </div>
              <div class="status-box" style="margin-top:0;">
                <div style="font-size:12px;color:var(--text-secondary);">Total Kebutuhan</div>
                <div class="mono" style="font-size:20px;font-weight:600;margin-top:4px;">${s.needed} porsi</div>
              </div>
            </div>

            ${s.current < s.needed ? `
              <div style="margin-top:14px;font-size:13.5px;font-weight:700;color:var(--danger);">
                Kekurangan Stok: ${s.needed - s.current} porsi
              </div>
            ` : ''}

            <div style="margin-top:22px;">
              <label class="field-label">Jumlah Tambahan *</label>
              <div style="display:flex;align-items:center;gap:10px;">
                <button class="qty-btn" style="width:44px;height:44px;font-size:18px;" onclick="adjustStockDelta(-1)">−</button>
                <input class="input mono" type="number" min="0" value="${delta}" style="width:110px;height:44px;text-align:center;font-size:18px;font-weight:600;" oninput="state.dapur.stockDelta=Math.max(0,Number(this.value)||0);render()" />
                <button class="qty-btn" style="width:44px;height:44px;font-size:18px;" onclick="adjustStockDelta(1)">+</button>
                <button class="pill-btn" onclick="adjustStockDelta(5)">+5</button>
                <button class="pill-btn" onclick="adjustStockDelta(10)">+10</button>
              </div>
            </div>

            <div style="display:flex;gap:12px;margin-top:28px;">
              <button class="btn btn-secondary" style="min-width:120px;" onclick="setView('dapur-stock')">Batal</button>
              <button class="btn btn-primary" style="flex:1;" ${delta <= 0 ? 'disabled' : ''} onclick="saveStockUpdate()">Simpan perubahan stok</button>
            </div>
          </div>

          <div class="card card-padded">
            <div style="font-size:16px;font-weight:700;">Pratinjau stok terbaru</div>
            <div class="mono" style="font-size:14px;color:var(--text-secondary);margin-top:14px;">${s.current} + ${delta}</div>
            <div class="mono" style="font-size:36px;font-weight:600;color:var(--red-500);margin-top:4px;">${nextStock} porsi</div>

            <div style="margin-top:18px;padding-top:16px;border-top:1px solid var(--border-subtle);display:flex;flex-direction:column;gap:8px;font-size:13.5px;">
              <div>Total kebutuhan: <strong class="mono">${s.needed} porsi</strong></div>
              <div>${isOk ? 'Sisa stok' : 'Masih kurang'}: <strong class="mono" style="color:${isOk ? 'var(--success)' : 'var(--danger)'};">${Math.abs(diff)} porsi</strong></div>
              <div style="margin-top:6px;">
                <span class="status-badge ${isOk ? 'success' : 'danger'}">${isOk ? 'Mencukupi' : 'Kurang'}</span>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function adjustStockDelta(step) {
      state.dapur.stockDelta = Math.max(0, (Number(state.dapur.stockDelta) || 0) + step);
      render();
    }

    function saveStockUpdate() {
      const s = state.stocks.find(x => x.id === state.dapur.editingStockId);
      if (!s) return;
      const delta = Number(state.dapur.stockDelta) || 0;
      s.current += delta;
      showToast('Stok berhasil diperbarui', `${s.name} bertambah +${delta} porsi (total ${s.current} porsi).`);
      setView('dapur-stock');
    }

    // =========================================================

    render();
