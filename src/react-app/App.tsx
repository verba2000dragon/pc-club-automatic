import { useEffect, useState } from "react";

type Station = { id: string; title: string; price: number };
type Booking = {
  id: number;
  station_id: string;
  station_title: string;
  customer_name: string;
  customer_phone: string;
  booking_date: string;
  start_hour: number;
  duration: number;
  total_price: number;
  status: "pending" | "confirmed" | "cancelled";
};

const STATIONS: Station[] = [
  { id: "pc-1", title: "ПК 1", price: 100 },
  { id: "pc-2", title: "ПК 2", price: 100 },
  { id: "pc-3", title: "ПК 3", price: 100 },
  { id: "pc-4", title: "ПК 4", price: 100 },
  { id: "pc-5", title: "ПК 5", price: 100 },
  { id: "ps5-1", title: "PS5", price: 70 },
];

const todayStr = () => new Date().toISOString().slice(0, 10);
const fmtHour = (h: number) => `${String(h % 24).padStart(2, "0")}:00`;

export default function App() {
  const [tab, setTab] = useState<"book" | "list" | "admin">("book");
  const [stationId, setStationId] = useState("pc-1");
  const [date, setDate] = useState(todayStr);
  const [startHour, setStartHour] = useState(12);
  const [duration, setDuration] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [adminStation, setAdminStation] = useState("pc-1");
  const [adminName, setAdminName] = useState("");
  const [adminHour, setAdminHour] = useState(12);
  const [adminDuration, setAdminDuration] = useState(1);
  const [adminMsg, setAdminMsg] = useState("");

  const selectedStation = STATIONS.find((s) => s.id === stationId) ?? STATIONS[0];
  const totalPrice = selectedStation.price * duration;

  async function loadBookings(targetDate = date) {
    const res = await fetch(`/api/bookings?date=${encodeURIComponent(targetDate)}`);
    const data = await res.json().catch(() => ({}));
    setBookings(Array.isArray(data.bookings) ? data.bookings : []);
  }

  useEffect(() => {
    loadBookings(date);
  }, [date, tab]);

  async function submitBooking(source: "client" | "admin") {
    const isAdmin = source === "admin";
    const payload = {
      station_id: isAdmin ? adminStation : stationId,
      customer_name: (isAdmin ? adminName : name).trim(),
      customer_phone: isAdmin ? "" : phone.trim(),
      booking_date: date,
      start_hour: isAdmin ? adminHour : startHour,
      duration: isAdmin ? adminDuration : duration,
      source,
    };
    const setStatusMsg = isAdmin ? setAdminMsg : setMsg;
    if (!payload.customer_name) {
      setStatusMsg("Введите имя");
      return;
    }
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatusMsg(data.error || "Ошибка сохранения");
      return;
    }
    if (isAdmin) {
      setAdminName("");
      setAdminMsg("Гость посажен и подтверждён");
    } else {
      setName("");
      setPhone("");
      setMsg("Заявка отправлена, ждёт подтверждения админа");
    }
    loadBookings(date);
  }

  async function setBookingStatus(id: number, status: "confirmed" | "cancelled") {
    await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status }),
    });
    loadBookings(date);
  }

  const badge = (s: Booking["status"]) => {
    if (s === "confirmed") return { text: "Подтверждена", color: "#22c55e" };
    if (s === "cancelled") return { text: "Отменена", color: "#ef4444" };
    return { text: "Ожидает", color: "#eab308" };
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0f1115", color: "#eef0f4", padding: 16, fontFamily: "system-ui, sans-serif" }}>
      <div style={{ maxWidth: 820, margin: "0 auto" }}>
        <h1 style={{ fontSize: 22, margin: 0 }}>Игровой клуб</h1>
        <p style={{ color: "#8b93a5", fontSize: 13, margin: "4px 0 14px" }}>5 ПК (100 ₽/ч) · 1 PS5 (70 ₽/ч) · 10:00 — 02:00</p>

        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          {(["book", "list", "admin"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                flex: 1, padding: 10, borderRadius: 10, border: "1px solid #252933", cursor: "pointer",
                background: tab === t ? "#3b82f6" : "#161920", color: "#fff", fontWeight: 600,
              }}
            >
              {t === "book" ? "Бронь" : t === "list" ? "Все брони" : "Админ"}
            </button>
          ))}
        </div>

        <div style={{ background: "#161920", border: "1px solid #252933", borderRadius: 14, padding: 14, marginBottom: 12 }}>
          <label style={{ fontSize: 12, color: "#8b93a5" }}>Дата</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ width: "100%", padding: 10, marginTop: 6, borderRadius: 10, border: "1px solid #252933", background: "#0f1115", color: "#fff" }} />
        </div>

        {tab === "book" && (
          <div style={{ background: "#161920", border: "1px solid #252933", borderRadius: 14, padding: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 12 }}>
              {STATIONS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStationId(s.id)}
                  style={{
                    padding: 12, borderRadius: 10, cursor: "pointer", color: "#fff",
                    background: stationId === s.id ? "rgba(59,130,246,0.2)" : "#1c202a",
                    border: `1px solid ${stationId === s.id ? "#3b82f6" : "#252933"}`,
                  }}
                >
                  <div style={{ fontWeight: 700 }}>{s.title}</div>
                  <div style={{ fontSize: 12, color: "#8b93a5" }}>{s.price} ₽/ч</div>
                </button>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div>
                <label style={{ fontSize: 12, color: "#8b93a5" }}>Старт</label>
                <select value={startHour} onChange={(e) => setStartHour(Number(e.target.value))} style={{ width: "100%", padding: 10, marginTop: 4, borderRadius: 10, border: "1px solid #252933", background: "#0f1115", color: "#fff" }}>
                  {Array.from({ length: 16 }, (_, i) => i + 10).map((h) => <option key={h} value={h}>{fmtHour(h)}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, color: "#8b93a5" }}>Часов</label>
                <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} style={{ width: "100%", padding: 10, marginTop: 4, borderRadius: 10, border: "1px solid #252933", background: "#0f1115", color: "#fff" }}>
                  {[1, 2, 3, 4, 5].map((d) => <option key={d} value={d}>{d} ч</option>)}
                </select>
              </div>
            </div>

            <input placeholder="Ваше имя" value={name} onChange={(e) => setName(e.target.value)} style={{ width: "100%", padding: 10, marginTop: 10, borderRadius: 10, border: "1px solid #252933", background: "#0f1115", color: "#fff" }} />
            <input placeholder="Телефон (необязательно)" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ width: "100%", padding: 10, marginTop: 8, borderRadius: 10, border: "1px solid #252933", background: "#0f1115", color: "#fff" }} />

            <button onClick={() => submitBooking("client")} style={{ width: "100%", padding: 12, marginTop: 12, borderRadius: 10, border: 0, background: "#3b82f6", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
              Отправить заявку · {totalPrice} ₽
            </button>
            {msg && <div style={{ marginTop: 10, fontSize: 13, color: "#93c5fd" }}>{msg}</div>}
          </div>
        )}

        {tab === "list" && (
          <div style={{ background: "#161920", border: "1px solid #252933", borderRadius: 14, padding: 16 }}>
            {bookings.filter((b) => b.status !== "cancelled").length === 0 ? (
              <div style={{ color: "#8b93a5", fontSize: 14 }}>На эту дату активных броней нет.</div>
            ) : (
              bookings.filter((b) => b.status !== "cancelled").map((b) => {
                const st = badge(b.status);
                return (
                  <div key={b.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 12, borderRadius: 10, background: "#1c202a", marginBottom: 8 }}>
                    <div>
                      <b>{b.station_title}</b> · {fmtHour(b.start_hour)}–{fmtHour(b.start_hour + b.duration)}
                      <div style={{ fontSize: 12, color: "#8b93a5" }}>{b.customer_name} · {b.total_price} ₽</div>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: st.color }}>{st.text}</span>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === "admin" && (
          <div style={{ display: "grid", gap: 12 }}>
            <div style={{ background: "#161920", border: "1px solid #252933", borderRadius: 14, padding: 16 }}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>Посадить гостя без брони</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <select value={adminStation} onChange={(e) => setAdminStation(e.target.value)} style={{ padding: 10, borderRadius: 10, border: "1px solid #252933", background: "#0f1115", color: "#fff" }}>
                  {STATIONS.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
                </select>
                <input placeholder="Имя гостя" value={adminName} onChange={(e) => setAdminName(e.target.value)} style={{ padding: 10, borderRadius: 10, border: "1px solid #252933", background: "#0f1115", color: "#fff" }} />
                <select value={adminHour} onChange={(e) => setAdminHour(Number(e.target.value))} style={{ padding: 10, borderRadius: 10, border: "1px solid #252933", background: "#0f1115", color: "#fff" }}>
                  {Array.from({ length: 16 }, (_, i) => i + 10).map((h) => <option key={h} value={h}>{fmtHour(h)}</option>)}
                </select>
                <select value={adminDuration} onChange={(e) => setAdminDuration(Number(e.target.value))} style={{ padding: 10, borderRadius: 10, border: "1px solid #252933", background: "#0f1115", color: "#fff" }}>
                  {[1, 2, 3, 4, 5].map((d) => <option key={d} value={d}>{d} ч</option>)}
                </select>
              </div>
              <button onClick={() => submitBooking("admin")} style={{ width: "100%", padding: 11, marginTop: 10, borderRadius: 10, border: 0, background: "#22c55e", color: "#0b120e", fontWeight: 700, cursor: "pointer" }}>
                Добавить и подтвердить
              </button>
              {adminMsg && <div style={{ marginTop: 8, fontSize: 13, color: "#86efac" }}>{adminMsg}</div>}
            </div>

            <div style={{ background: "#161920", border: "1px solid #252933", borderRadius: 14, padding: 16 }}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>Все заявки</div>
              {bookings.length === 0 ? (
                <div style={{ color: "#8b93a5", fontSize: 14 }}>Заявок пока нет.</div>
              ) : (
                bookings.map((b) => {
                  const st = badge(b.status);
                  return (
                    <div key={b.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", padding: 12, borderRadius: 10, background: "#1c202a", marginBottom: 8 }}>
                      <div>
                        <b>{b.station_title}</b> · {fmtHour(b.start_hour)}–{fmtHour(b.start_hour + b.duration)}
                        <div style={{ fontSize: 12, color: "#8b93a5" }}>{b.customer_name} · {b.total_price} ₽</div>
                      </div>
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: st.color }}>{st.text}</span>
                        {b.status === "pending" && (
                          <button onClick={() => setBookingStatus(b.id, "confirmed")} style={{ padding: "6px 10px", borderRadius: 8, border: 0, background: "#22c55e", color: "#0b120e", fontWeight: 700, cursor: "pointer" }}>Ок</button>
                        )}
                        {b.status !== "cancelled" && (
                          <button onClick={() => setBookingStatus(b.id, "cancelled")} style={{ padding: "6px 10px", borderRadius: 8, border: 0, background: "#ef4444", color: "#fff", fontWeight: 700, cursor: "pointer" }}>Отмена</button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
