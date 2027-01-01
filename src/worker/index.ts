export interface Env {
  DB: D1Database;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

const HTML_PAGE = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Игровой клуб — Бронирование</title>
  <style>
    :root {
      --bg: #0f1115;
      --card: #161920;
      --border: #252933;
      --text: #eef0f4;
      --muted: #8b93a5;
      --accent: #3b82f6;
      --green: #22c55e;
      --yellow: #eab308;
      --red: #ef4444;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    body { background: var(--bg); color: var(--text); padding: 16px; max-width: 900px; margin: 0 auto; }
    h1 { font-size: 22px; font-weight: 600; margin-bottom: 4px; }
    .sub { color: var(--muted); font-size: 13px; margin-bottom: 16px; }
    .tabs { display: flex; gap: 8px; margin-bottom: 16px; }
    .tab { flex: 1; padding: 10px; background: var(--card); border: 1px solid var(--border); color: var(--muted); border-radius: 10px; cursor: pointer; font-size: 14px; font-weight: 500; }
    .tab.active { background: var(--accent); border-color: var(--accent); color: #fff; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 16px; margin-bottom: 14px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 8px; margin-top: 10px; }
    .station { padding: 12px; background: #1c202a; border: 1px solid var(--border); border-radius: 10px; text-align: center; cursor: pointer; }
    .station.selected { border-color: var(--accent); background: rgba(59,130,246,0.15); }
    .station .price { font-size: 12px; color: var(--muted); margin-top: 4px; }
    label { display: block; font-size: 13px; color: var(--muted); margin: 12px 0 6px; }
    input, select { width: 100%; padding: 10px 12px; background: #0f1115; border: 1px solid var(--border); color: var(--text); border-radius: 10px; font-size: 14px; }
    .row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .btn { width: 100%; padding: 12px; margin-top: 16px; background: var(--accent); color: #fff; border: none; border-radius: 10px; font-size: 15px; font-weight: 600; cursor: pointer; }
    .btn-sm { width: auto; padding: 6px 10px; margin: 0; font-size: 12px; border-radius: 8px; }
    .btn-green { background: var(--green); }
    .btn-red { background: var(--red); }
    .booking-item { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 12px; background: #1c202a; border: 1px solid var(--border); border-radius: 10px; margin-top: 8px; flex-wrap: wrap; }
    .badge { padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; }
    .pending { background: rgba(234,179,8,0.15); color: var(--yellow); }
    .confirmed { background: rgba(34,197,94,0.15); color: var(--green); }
    .cancelled { background: rgba(239,68,68,0.15); color: var(--red); }
    .hidden { display: none; }
    .msg { margin-top: 10px; font-size: 13px; }
  </style>
</head>
<body>
  <h1>Игровой клуб</h1>
  <p class="sub">5 ПК (100 ₽/ч) · 1 PS5 (70 ₽/ч) · 10:00 — 02:00</p>

  <div class="tabs">
    <button class="tab active" onclick="switchTab('book')">Бронь</button>
    <button class="tab" onclick="switchTab('list')">Все брони</button>
    <button class="tab" onclick="switchTab('admin')">Админ</button>
  </div>

  <!-- Вкладка бронирования -->
  <div id="tab-book" class="card">
    <label>Выберите место</label>
    <div id="stations-grid" class="grid"></div>
    <div class="row">
      <div>
        <label>Дата</label>
        <input type="date" id="date" />
      </div>
      <div>
        <label>Начало (час)</label>
        <select id="startHour"></select>
      </div>
    </div>
    <div class="row">
      <div>
        <label>Длительность (ч)</label>
        <select id="duration">
          <option value="1">1 час</option>
          <option value="2">2 часа</option>
          <option value="3">3 часа</option>
          <option value="4">4 часа</option>
          <option value="5">5 часов</option>
        </select>
      </div>
      <div>
        <label>Сумма</label>
        <input id="pricePreview" readonly value="100 ₽" />
      </div>
    </div>
    <label>Ваше имя</label>
    <input id="customerName" placeholder="Например, Артём" />
    <label>Телефон (необязательно)</label>
    <input id="customerPhone" placeholder="+7..." />
    <button class="btn" onclick="createBooking('client')">Отправить заявку</button>
    <div id="bookMsg" class="msg"></div>
  </div>

  <!-- Вкладка всех броней -->
  <div id="tab-list" class="card hidden">
    <label>Дата</label>
    <input type="date" id="listDate" onchange="loadBookings()" />
    <div id="publicBookings"></div>
  </div>

  <!-- Вкладка админа -->
  <div id="tab-admin" class="hidden">
    <div class="card">
      <h3 style="font-size:15px;margin-bottom:8px;">Посадить гостя без брони</h3>
      <div class="row">
        <div>
          <label>Место</label>
          <select id="adminStation"></select>
        </div>
        <div>
          <label>Имя гостя</label>
          <input id="adminName" placeholder="Гость" />
        </div>
      </div>
      <div class="row">
        <div>
          <label>Дата</label>
          <input type="date" id="adminDate" />
        </div>
        <div>
          <label>Начало (час)</label>
          <select id="adminStartHour"></select>
        </div>
      </div>
      <label>Длительность (ч)</label>
      <select id="adminDuration">
        <option value="1">1 час</option>
        <option value="2">2 часа</option>
        <option value="3">3 часа</option>
        <option value="4">4 часа</option>
      </select>
      <button class="btn" onclick="createBooking('admin')">Добавить и подтвердить</button>
      <div id="adminMsg" class="msg"></div>
    </div>
    <div class="card">
      <h3 style="font-size:15px;margin-bottom:8px;">Управление заявками</h3>
      <div id="adminBookings"></div>
    </div>
  </div>

  <script>
    const stations = [
      { id: 'pc-1', title: 'ПК 1', price: 100 },
      { id: 'pc-2', title: 'ПК 2', price: 100 },
      { id: 'pc-3', title: 'ПК 3', price: 100 },
      { id: 'pc-4', title: 'ПК 4', price: 100 },
      { id: 'pc-5', title: 'ПК 5', price: 100 },
      { id: 'ps5-1', title: 'PS5', price: 70 },
    ];
    let selectedStation = 'pc-1';
    const today = new Date().toISOString().slice(0, 10);

    function formatHour(h) { return String(h % 24).padStart(2, '0') + ':00'; }
    function statusLabel(s) {
      if (s === 'confirmed') return '<span class="badge confirmed">Подтверждена</span>';
      if (s === 'cancelled') return '<span class="badge cancelled">Отменена</span>';
      return '<span class="badge pending">Ожидает</span>';
    }

    function init() {
      ['date', 'listDate', 'adminDate'].forEach(id => document.getElementById(id).value = today);
      const grid = document.getElementById('stations-grid');
      const adminSel = document.getElementById('adminStation');
      stations.forEach(s => {
        const div = document.createElement('div');
        div.className = 'station' + (s.id === selectedStation ? ' selected' : '');
        div.innerHTML = '<div><b>' + s.title + '</b></div><div class="price">' + s.price + ' ₽/ч</div>';
        div.onclick = () => {
          selectedStation = s.id;
          document.querySelectorAll('.station').forEach(el => el.classList.remove('selected'));
          div.classList.add('selected');
          updatePrice();
        };
        grid.appendChild(div);
        const opt = document.createElement('option');
        opt.value = s.id; opt.textContent = s.title + ' (' + s.price + ' ₽/ч)';
        adminSel.appendChild(opt);
      });

      ['startHour', 'adminStartHour'].forEach(id => {
        const sel = document.getElementById(id);
        for (let h = 10; h <= 25; h++) {
          const opt = document.createElement('option');
          opt.value = h; opt.textContent = formatHour(h);
          sel.appendChild(opt);
        }
      });
      document.getElementById('duration').onchange = updatePrice;
      updatePrice();
      loadBookings();
    }

    function updatePrice() {
      const st = stations.find(s => s.id === selectedStation);
      const dur = Number(document.getElementById('duration').value);
      document.getElementById('pricePreview').value = (st.price * dur) + ' ₽';
    }

    function switchTab(name) {
      document.querySelectorAll('.tab').forEach((t, i) => t.classList.toggle('active', ['book','list','admin'][i] === name));
      document.getElementById('tab-book').classList.toggle('hidden', name !== 'book');
      document.getElementById('tab-list').classList.toggle('hidden', name !== 'list');
      document.getElementById('tab-admin').classList.toggle('hidden', name !== 'admin');
      if (name !== 'book') loadBookings();
    }

    async function createBooking(source) {
      const isAdmin = source === 'admin';
      const payload = {
        station_id: isAdmin ? document.getElementById('adminStation').value : selectedStation,
        customer_name: (isAdmin ? document.getElementById('adminName').value : document.getElementById('customerName').value).trim(),
        customer_phone: isAdmin ? '' : document.getElementById('customerPhone').value.trim(),
        booking_date: isAdmin ? document.getElementById('adminDate').value : document.getElementById('date').value,
        start_hour: Number(isAdmin ? document.getElementById('adminStartHour').value : document.getElementById('startHour').value),
        duration: Number(isAdmin ? document.getElementById('adminDuration').value : document.getElementById('duration').value),
        source
      };
      const msgEl = document.getElementById(isAdmin ? 'adminMsg' : 'bookMsg');
      if (!payload.customer_name) { msgEl.style.color = '#ef4444'; msgEl.textContent = 'Введите имя!'; return; }
      const res = await fetch('/api/bookings', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        msgEl.style.color = '#ef4444';
        msgEl.textContent = data.error || 'Ошибка';
        return;
      }
      msgEl.style.color = '#22c55e';
      msgEl.textContent = isAdmin ? 'Гость добавлен и подтверждён!' : 'Заявка отправлена! Ожидает подтверждения админа.';
      loadBookings();
    }

    async function loadBookings() {
      const date = document.getElementById('listDate').value;
      const res = await fetch('/api/bookings?date=' + encodeURIComponent(date));
      const data = await res.json();
      const pub = document.getElementById('publicBookings');
      const adm = document.getElementById('adminBookings');
      const list = data.bookings || [];

      if (!list.length) {
        pub.innerHTML = '<p class="sub" style="margin-top:12px;">На эту дату броней нет.</p>';
        adm.innerHTML = '<p class="sub" style="margin-top:12px;">Заявок пока нет.</p>';
        return;
      }

      pub.innerHTML = list.filter(b => b.status !== 'cancelled').map(b =>
        '<div class="booking-item"><div><b>' + b.station_title + '</b> · ' + formatHour(b.start_hour) + '–' + formatHour(b.start_hour + b.duration) + '<div class="sub" style="margin:2px 0 0;">' + b.customer_name + ' · ' + b.total_price + ' ₽</div></div>' + statusLabel(b.status) + '</div>'
      ).join('');

      adm.innerHTML = list.map(b =>
        '<div class="booking-item"><div><b>' + b.station_title + '</b> · ' + b.booking_date + ' ' + formatHour(b.start_hour) + '–' + formatHour(b.start_hour + b.duration) + '<div class="sub" style="margin:2px 0 0;">' + b.customer_name + (b.customer_phone ? ' (' + b.customer_phone + ')' : '') + ' · ' + b.total_price + ' ₽</div></div>' +
        '<div style="display:flex;gap:6px;align-items:center;">' + statusLabel(b.status) +
        (b.status === 'pending' ? '<button class="btn btn-sm btn-green" onclick="setStatus(' + b.id + ', \'confirmed\')">Ок</button>' : '') +
        (b.status !== 'cancelled' ? '<button class="btn btn-sm btn-red" onclick="setStatus(' + b.id + ', \'cancelled\')">Отмена</button>' : '') +
        '</div></div>'
      ).join('');
    }

    async function setStatus(id, status) {
      await fetch('/api/bookings/' + id, {
        method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ status })
      });
      loadBookings();
    }

    init();
  </script>
</body>
</html>`;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // API: список броней
    if (request.method === "GET" && url.pathname === "/api/bookings") {
      const date = url.searchParams.get("date");
      const query = date
        ? env.DB.prepare(
            `SELECT b.*, s.title as station_title
             FROM bookings b JOIN stations s ON s.id = b.station_id
             WHERE b.booking_date = ? ORDER BY b.start_hour ASC, b.id DESC`
          ).bind(date)
        : env.DB.prepare(
            `SELECT b.*, s.title as station_title
             FROM bookings b JOIN stations s ON s.id = b.station_id
             ORDER BY b.booking_date DESC, b.start_hour ASC LIMIT 100`
          );
      const { results } = await query.all();
      return json({ bookings: results });
    }

    // API: создание брони
    if (request.method === "POST" && url.pathname === "/api/bookings") {
      const body = (await request.json().catch(() => null)) as any;
      if (!body?.station_id || !body?.customer_name || !body?.booking_date) {
        return json({ error: "Заполните все поля" }, 400);
      }
      const start = Number(body.start_hour);
      const duration = Number(body.duration);
      const end = start + duration;

      const station = await env.DB.prepare(
        "SELECT id, price_per_hour FROM stations WHERE id = ?"
      )
        .bind(body.station_id)
        .first<{ id: string; price_per_hour: number }>();
      if (!station) return json({ error: "Место не найдено" }, 404);

      const conflict = await env.DB.prepare(
        `SELECT id FROM bookings
         WHERE station_id = ? AND booking_date = ? AND status != 'cancelled'
           AND NOT ((start_hour + duration) <= ? OR start_hour >= ?)
         LIMIT 1`
      )
        .bind(body.station_id, body.booking_date, start, end)
        .first();
      if (conflict) {
        return json({ error: "Это время уже занято!" }, 409);
      }

      const status = body.source === "admin" ? "confirmed" : "pending";
      const total = station.price_per_hour * duration;
      const inserted = await env.DB.prepare(
        `INSERT INTO bookings (station_id, customer_name, customer_phone, booking_date, start_hour, duration, total_price, status, source, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`
      )
        .bind(
          body.station_id,
          body.customer_name,
          body.customer_phone || "",
          body.booking_date,
          start,
          duration,
          total,
          status,
          body.source === "admin" ? "admin" : "client",
          Date.now()
        )
        .first();

      return json({ booking: inserted }, 201);
    }

    // API: подтверждение / отмена админом
    if (request.method === "PATCH" && url.pathname.startsWith("/api/bookings/")) {
      const id = Number(url.pathname.split("/").pop());
      const body = (await request.json().catch(() => null)) as any;
      if (!["confirmed", "cancelled", "pending"].includes(body?.status)) {
        return json({ error: "Неверный статус" }, 400);
      }
      await env.DB.prepare("UPDATE bookings SET status = ? WHERE id = ?")
        .bind(body.status, id)
        .run();
      return json({ ok: true });
    }

    // Сам сайт
    return new Response(HTML_PAGE, {
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  },
};
