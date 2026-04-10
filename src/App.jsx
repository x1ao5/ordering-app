import { useState, useEffect, useRef } from "react";

// ─── Firebase Config ───────────────────────────────────────────
const DB_URL = "https://order-d39a6-default-rtdb.asia-southeast1.firebasedatabase.app";

const firebasePost = async (data) => {
  const res = await fetch(`${DB_URL}/orders.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, createdAt: Date.now(), status: "pending" }),
  });
  return res.json();
};

const firebaseGet = async () => {
  const res = await fetch(`${DB_URL}/orders.json`);
  const data = await res.json();
  if (!data) return [];
  return Object.entries(data)
    .map(([id, val]) => ({ id, ...val }))
    .sort((a, b) => b.createdAt - a.createdAt);
};

const firebasePatch = async (id, update) => {
  await fetch(`${DB_URL}/orders/${id}.json`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(update),
  });
};

const firebaseDelete = async (id) => {
  await fetch(`${DB_URL}/orders/${id}.json`, { method: "DELETE" });
};

// ─── Menu Data ─────────────────────────────────────────────────
const MENU = {
  "炒飯": [
    { id: 101, name: "牛肉蛋炒飯", price: 90, emoji: "🥩" },
    { id: 102, name: "羊肉蛋炒飯", price: 90, emoji: "🍖" },
    { id: 103, name: "蝦仁蛋炒飯", price: 90, emoji: "🦐" },
    { id: 104, name: "鮪魚蛋炒飯", price: 90, emoji: "🐟" },
    { id: 105, name: "肉絲蛋炒飯", price: 80, emoji: "🥩" },
    { id: 106, name: "火腿蛋炒飯", price: 80, emoji: "🍳" },
    { id: 107, name: "培根蛋炒飯", price: 80, emoji: "🥓" },
    { id: 108, name: "燻雞蛋炒飯", price: 80, emoji: "🍗" },
    { id: 109, name: "香腸蛋炒飯", price: 80, emoji: "🌭" },
    { id: 110, name: "什錦蛋炒飯", price: 80, emoji: "🍚" },
  ],
  "炒麵": [
    { id: 201, name: "牛肉炒麵", price: 90, emoji: "🥩" },
    { id: 202, name: "羊肉炒麵", price: 90, emoji: "🍖" },
    { id: 203, name: "蝦仁炒麵", price: 90, emoji: "🦐" },
    { id: 204, name: "肉絲炒麵", price: 80, emoji: "🥩" },
    { id: 205, name: "火腿炒麵", price: 80, emoji: "🍳" },
    { id: 206, name: "培根炒麵", price: 80, emoji: "🥓" },
    { id: 207, name: "燻雞炒麵", price: 80, emoji: "🍗" },
    { id: 208, name: "香腸炒麵", price: 80, emoji: "🌭" },
    { id: 209, name: "什錦炒麵", price: 80, emoji: "🍜" },
  ],
  "燴飯": [
    { id: 301, name: "蔥爆牛肉燴飯", price: 90, emoji: "🥩" },
    { id: 302, name: "蔥爆羊肉燴飯", price: 90, emoji: "🍖" },
    { id: 303, name: "蔥爆豬肉燴飯", price: 80, emoji: "🥓" },
    { id: 304, name: "沙茶牛肉燴飯", price: 90, emoji: "🥩" },
    { id: 305, name: "沙茶羊肉燴飯", price: 90, emoji: "🍖" },
    { id: 306, name: "沙茶豬肉燴飯", price: 80, emoji: "🐷" },
    { id: 307, name: "蝦仁燴飯", price: 90, emoji: "🦐" },
    { id: 308, name: "什錦燴飯", price: 80, emoji: "🍚" },
  ],
  "湯品": [
    { id: 401, name: "蛋花湯", price: 30, emoji: "🥚" },
    { id: 402, name: "貢丸湯", price: 30, emoji: "🍢" },
    { id: 403, name: "魚丸湯", price: 30, emoji: "🐟" },
    { id: 404, name: "蚵仔湯", price: 50, emoji: "🦪" },
    { id: 405, name: "魚皮湯", price: 50, emoji: "🐠" },
    { id: 406, name: "蛤仔湯", price: 50, emoji: "🐚" },
  ],
  "熱炒": [
    { id: 501, name: "蔥爆牛肉", price: 130, emoji: "🥩" },
    { id: 502, name: "蔥爆羊肉", price: 130, emoji: "🍖" },
    { id: 503, name: "蔥爆豬肉", price: 110, emoji: "🐷" },
    { id: 504, name: "沙茶牛肉", price: 130, emoji: "🥩" },
    { id: 505, name: "沙茶羊肉", price: 130, emoji: "🍖" },
    { id: 506, name: "沙茶豬肉", price: 110, emoji: "🐷" },
  ],
  "其他": [
    { id: 601, name: "什錦湯飯", price: 80, emoji: "🍲" },
    { id: 602, name: "什錦湯麵", price: 80, emoji: "🍜" },
    { id: 603, name: "蛋炒飯", price: 60, emoji: "🍳" },
    { id: 604, name: "香腸一條", price: 30, emoji: "🌭" },
  ],
};

const CAT_COLORS = {
  "炒飯": "#27AE60", "炒麵": "#2C3E8C", "燴飯": "#C0186C",
  "湯品": "#5D4037", "熱炒": "#E67E22", "其他": "#8E44AD",
};

const STATUS_LABEL = { pending: "待處理", cooking: "製作中", done: "完成" };
const STATUS_COLOR = { pending: "#E65C00", cooking: "#2C3E8C", done: "#27AE60" };

const BASE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700;900&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{background:#FFF8F0;}
  ::-webkit-scrollbar{display:none;}
`;

// ═══════════════════════════════════════════════════════════════
// ADMIN DASHBOARD
// ═══════════════════════════════════════════════════════════════
function AdminDashboard({ onExit }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const prevCountRef = useRef(0);
  const audioRef = useRef(null);

  const fetchOrders = async () => {
    const data = await firebaseGet();
    if (data.length > prevCountRef.current && prevCountRef.current > 0) {
      // New order arrived — play beep
      try { new Audio("data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAA...").play(); } catch(e) {}
      // Visual flash via document title
      document.title = "🔔 新訂單！";
      setTimeout(() => { document.title = "後台管理"; }, 3000);
    }
    prevCountRef.current = data.length;
    setOrders(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000); // poll every 5s
    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (id, status) => {
    await firebasePatch(id, { status });
    setOrders(o => o.map(ord => ord.id === id ? { ...ord, status } : ord));
  };

  const deleteOrder = async (id) => {
    await firebaseDelete(id);
    setOrders(o => o.filter(ord => ord.id !== id));
  };

  const filtered = filter === "all" ? orders : orders.filter(o => o.status === filter);
  const pendingCount = orders.filter(o => o.status === "pending").length;
  const cookingCount = orders.filter(o => o.status === "cooking").length;

  const fmt = (ts) => {
    const d = new Date(ts);
    return `${d.getHours().toString().padStart(2,"0")}:${d.getMinutes().toString().padStart(2,"0")}`;
  };

  return (
    <div style={{ fontFamily: "'Noto Sans TC',sans-serif", background: "#0F1117", minHeight: "100vh", color: "white" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{display:none;}
        .admin-top{background:#1A1D27;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #2A2D3A;position:sticky;top:0;z-index:100;}
        .admin-title{font-size:18px;font-weight:900;color:white;}
        .admin-sub{font-size:11px;color:#666;margin-top:2px;}
        .exit-btn{background:#2A2D3A;border:none;color:#AAA;border-radius:10px;padding:8px 14px;cursor:pointer;font-size:13px;font-weight:700;}
        .exit-btn:hover{background:#333;color:white;}
        .stats{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;padding:16px;}
        .stat-card{background:#1A1D27;border-radius:14px;padding:14px;text-align:center;}
        .stat-num{font-size:28px;font-weight:900;}
        .stat-lbl{font-size:11px;color:#666;margin-top:4px;}
        .filter-bar{display:flex;gap:8px;padding:0 16px 12px;overflow-x:auto;}
        .fb{border:none;border-radius:20px;padding:8px 18px;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap;background:#1A1D27;color:#666;transition:all .2s;}
        .fb.on{color:white;}
        .order-card{background:#1A1D27;border-radius:16px;margin:0 14px 12px;padding:16px;border-left:4px solid #333;}
        .order-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;}
        .table-badge{background:#E65C00;color:white;border-radius:10px;padding:4px 12px;font-size:15px;font-weight:900;}
        .time-lbl{font-size:12px;color:#555;}
        .status-badge{border-radius:20px;padding:4px 12px;font-size:12px;font-weight:700;border:none;cursor:pointer;}
        .item-row{display:flex;justify-content:space-between;font-size:14px;color:#CCC;padding:3px 0;}
        .action-row{display:flex;gap:8px;margin-top:12px;}
        .act-btn{flex:1;border:none;border-radius:10px;padding:10px;font-size:13px;font-weight:700;cursor:pointer;transition:all .2s;}
        .act-btn:hover{opacity:.85;}
        .refresh-indicator{text-align:center;font-size:11px;color:#333;padding:8px;}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        .live-dot{display:inline-block;width:8px;height:8px;background:#27AE60;border-radius:50%;margin-right:6px;animation:pulse 2s infinite;}
        .empty-state{text-align:center;padding:60px 20px;color:#333;}
      `}</style>

      {/* Top Bar */}
      <div className="admin-top">
        <div>
          <div className="admin-title">🍳 後台管理</div>
          <div className="admin-sub"><span className="live-dot"/>每5秒自動更新</div>
        </div>
        <button className="exit-btn" onClick={onExit}>← 離開</button>
      </div>

      {/* Stats */}
      <div className="stats">
        <div className="stat-card">
          <div className="stat-num" style={{ color: "#E65C00" }}>{pendingCount}</div>
          <div className="stat-lbl">待處理</div>
        </div>
        <div className="stat-card">
          <div className="stat-num" style={{ color: "#2C3E8C" }}>{cookingCount}</div>
          <div className="stat-lbl">製作中</div>
        </div>
        <div className="stat-card">
          <div className="stat-num" style={{ color: "#27AE60" }}>{orders.filter(o=>o.status==="done").length}</div>
          <div className="stat-lbl">今日完成</div>
        </div>
      </div>

      {/* Filter */}
      <div className="filter-bar">
        {[["all","全部"], ["pending","待處理"], ["cooking","製作中"], ["done","完成"]].map(([val, lbl]) => (
          <button key={val} className={`fb${filter===val?" on":""}`}
            style={filter===val ? { background: val==="all"?"#444":STATUS_COLOR[val]||"#444" } : {}}
            onClick={() => setFilter(val)}>{lbl} {val!=="all"?`(${orders.filter(o=>o.status===val).length})`:""}</button>
        ))}
      </div>

      {/* Orders */}
      {loading ? (
        <div className="empty-state">載入中...</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 48 }}>📭</div>
          <div style={{ marginTop: 12 }}>目前沒有訂單</div>
        </div>
      ) : filtered.map(order => (
        <div key={order.id} className="order-card" style={{ borderLeftColor: STATUS_COLOR[order.status] || "#333" }}>
          <div className="order-header">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span className="table-badge">桌 {order.tableNo}</span>
              <span className="time-lbl">{fmt(order.createdAt)}</span>
            </div>
            <span className="status-badge" style={{ background: STATUS_COLOR[order.status]+"33", color: STATUS_COLOR[order.status] }}>
              {STATUS_LABEL[order.status]}
            </span>
          </div>

          {order.items && order.items.map((item, i) => (
            <div key={i} className="item-row">
              <span>{item.emoji} {item.name} × {item.qty}</span>
              <span style={{ color: "#E65C00" }}>${item.price * item.qty}</span>
            </div>
          ))}

          <div style={{ borderTop: "1px solid #2A2D3A", marginTop: 8, paddingTop: 8, display: "flex", justifyContent: "space-between", fontWeight: 900 }}>
            <span style={{ color: "#666" }}>合計</span>
            <span style={{ color: "#E65C00" }}>${order.total}</span>
          </div>

          {order.note && (
            <div style={{ marginTop: 8, fontSize: 13, color: "#888", background: "#2A2D3A", borderRadius: 8, padding: "6px 10px" }}>
              📝 {order.note}
            </div>
          )}

          <div className="action-row">
            {order.status === "pending" && (
              <button className="act-btn" style={{ background: "#2C3E8C" }}
                onClick={() => updateStatus(order.id, "cooking")}>👨‍🍳 開始製作</button>
            )}
            {order.status === "cooking" && (
              <button className="act-btn" style={{ background: "#27AE60" }}
                onClick={() => updateStatus(order.id, "done")}>✅ 完成出餐</button>
            )}
            {order.status === "done" && (
              <button className="act-btn" style={{ background: "#333", color: "#AAA" }}
                onClick={() => deleteOrder(order.id)}>🗑 清除</button>
            )}
            {order.status !== "done" && (
              <button className="act-btn" style={{ background: "#2A2D3A", color: "#888", maxWidth: 60 }}
                onClick={() => deleteOrder(order.id)}>✕</button>
            )}
          </div>
        </div>
      ))}
      <div className="refresh-indicator">● 自動更新中</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// CUSTOMER APP
// ═══════════════════════════════════════════════════════════════
export default function App() {
  const [mode, setMode] = useState("customer"); // customer | admin
  const [adminPass, setAdminPass] = useState("");
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [screen, setScreen] = useState("welcome");
  const [tableNo, setTableNo] = useState("");
  const [cart, setCart] = useState({});
  const [activeCategory, setActiveCategory] = useState("炒飯");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const addItem = (item) =>
    setCart((c) => ({ ...c, [item.id]: { ...item, qty: (c[item.id]?.qty || 0) + 1 } }));
  const removeItem = (id) =>
    setCart((c) => {
      const n = { ...c };
      if (n[id]?.qty > 1) n[id] = { ...n[id], qty: n[id].qty - 1 };
      else delete n[id];
      return n;
    });

  const cartItems = Object.values(cart);
  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);

  const submitOrder = async () => {
    setSubmitting(true);
    try {
      const result = await firebasePost({
        tableNo,
        items: cartItems.map(i => ({ name: i.name, emoji: i.emoji, price: i.price, qty: i.qty })),
        total: cartTotal,
        note: note.trim(),
      });
      setOrderId(result.name);
      setScreen("confirm");
    } catch (e) {
      alert("送出失敗，請重試");
    }
    setSubmitting(false);
  };

  if (mode === "admin") return <AdminDashboard onExit={() => setMode("customer")} />;

  const wrap = { fontFamily: "'Noto Sans TC',sans-serif", background: "#FFF8F0", minHeight: "100vh", maxWidth: 430, margin: "0 auto", position: "relative" };

  // ── WELCOME ──
  if (screen === "welcome") return (
    <div style={wrap}>
      <style>{BASE_CSS + `
        .hero{background:linear-gradient(155deg,#E65C00 0%,#F9A825 100%);padding:50px 24px 40px;text-align:center;position:relative;}
        .hero-icon{font-size:72px;margin-bottom:12px;filter:drop-shadow(0 4px 14px rgba(0,0,0,.25));}
        .hero-title{font-size:30px;font-weight:900;color:white;letter-spacing:3px;text-shadow:0 2px 8px rgba(0,0,0,.2);}
        .hero-badge{display:inline-block;background:rgba(0,0,0,.18);border-radius:20px;padding:5px 16px;margin-top:8px;font-size:12px;color:rgba(255,255,255,.9);}
        .admin-corner{position:absolute;top:14px;right:14px;background:rgba(0,0,0,.25);border:none;border-radius:10px;padding:6px 12px;font-size:11px;color:rgba(255,255,255,.7);cursor:pointer;}
        .w-body{padding:28px 22px 44px;}
        .dine-card{background:linear-gradient(135deg,#E65C00,#F9A825);border:none;border-radius:18px;padding:22px 20px;width:100%;display:flex;align-items:center;gap:14px;cursor:pointer;box-shadow:0 6px 22px rgba(230,92,0,.38);transition:transform .15s;}
        .dine-card:hover{transform:translateY(-2px);}
        .dine-main{font-size:21px;font-weight:900;color:white;text-align:left;}
        .dine-en{font-size:12px;color:rgba(255,255,255,.75);margin-top:3px;}
        .lbl{font-size:15px;font-weight:700;color:#444;margin-top:26px;}
        .lbl-en{font-size:12px;color:#AAA;margin-top:2px;}
        .t-input{width:100%;border:2.5px solid #E8DDD0;border-radius:14px;padding:16px;font-size:32px;font-weight:900;color:#1A1A1A;background:white;outline:none;text-align:center;letter-spacing:8px;margin-top:10px;transition:border-color .2s,box-shadow .2s;}
        .t-input:focus{border-color:#E65C00;box-shadow:0 0 0 4px rgba(230,92,0,.12);}
        .go-btn{width:100%;background:#1A1A1A;color:white;border:none;border-radius:14px;padding:19px;font-size:18px;font-weight:900;cursor:pointer;margin-top:14px;letter-spacing:2px;transition:background .2s,transform .15s;}
        .go-btn:hover:not(:disabled){background:#333;transform:translateY(-1px);}
        .go-btn:disabled{background:#CCC;cursor:not-allowed;}
        .phone{text-align:center;margin-top:22px;font-size:13px;color:#AAA;}
        .phone span{color:#E65C00;font-weight:700;}
        .modal-bg{position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;z-index:999;padding:20px;}
        .modal{background:white;border-radius:20px;padding:28px;width:100%;max-width:360px;}
        .modal-title{font-size:18px;font-weight:900;margin-bottom:16px;text-align:center;}
        .p-input{width:100%;border:2px solid #E8DDD0;border-radius:12px;padding:14px;font-size:18px;text-align:center;outline:none;letter-spacing:4px;}
        .p-input:focus{border-color:#1A1A1A;}
        .modal-btns{display:flex;gap:10px;margin-top:14px;}
        .mb{flex:1;border:none;border-radius:12px;padding:14px;font-size:15px;font-weight:700;cursor:pointer;}
      `}</style>

      <div className="hero">
        <button className="admin-corner" onClick={() => setShowAdminLogin(true)}>⚙ 後台</button>
        <div className="hero-icon">🍳</div>
        <div className="hero-title">炒飯炒麵專賣店</div>
        <div style={{ fontSize: 13, color: "rgba(255,255,255,.8)", marginTop: 8 }}>歡迎光臨 · Welcome</div>
        <div className="hero-badge">⏰ 10:30–14:00 ／ 16:30–21:00 &nbsp;｜&nbsp; 週日公休</div>
      </div>

      <div className="w-body">
        <button className="dine-card">
          <span style={{ fontSize: 36 }}>🔔</span>
          <div>
            <div className="dine-main">內用點餐</div>
            <div className="dine-en">Dine-in Order</div>
          </div>
        </button>
        <div className="lbl">請輸入桌號</div>
        <div className="lbl-en">Please key in table number</div>
        <input className="t-input" placeholder="—" value={tableNo}
          onChange={(e) => setTableNo(e.target.value.replace(/\D/, ""))} maxLength={2} inputMode="numeric" />
        <button className="go-btn" disabled={!tableNo.trim()} onClick={() => setScreen("menu")}>
          開始點餐 · START ORDER
        </button>
        <div className="phone">訂購專線 <span>(08) 737-9489</span>（無外送）</div>
      </div>

      {showAdminLogin && (
        <div className="modal-bg" onClick={() => setShowAdminLogin(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">🔐 後台登入</div>
            <input className="p-input" type="password" placeholder="輸入密碼"
              value={adminPass} onChange={e => setAdminPass(e.target.value)}
              onKeyDown={e => { if(e.key==="Enter" && adminPass==="1234") { setMode("admin"); setShowAdminLogin(false); }}} />
            <div style={{ fontSize: 11, color: "#AAA", textAlign: "center", marginTop: 6 }}>預設密碼：1234</div>
            <div className="modal-btns">
              <button className="mb" style={{ background: "#F0F0F0", color: "#666" }} onClick={() => setShowAdminLogin(false)}>取消</button>
              <button className="mb" style={{ background: "#1A1A1A", color: "white" }}
                onClick={() => { if (adminPass === "1234") { setMode("admin"); setShowAdminLogin(false); } else alert("密碼錯誤"); }}>
                進入後台
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // ── CONFIRM ──
  if (screen === "confirm") return (
    <div style={{ ...wrap, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <style>{BASE_CSS + `
        .ok-ring{width:110px;height:110px;background:linear-gradient(135deg,#E65C00,#F9A825);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:54px;margin-bottom:18px;animation:pop .5s cubic-bezier(.175,.885,.32,1.275);}
        @keyframes pop{from{transform:scale(0) rotate(-20deg);opacity:0}to{transform:scale(1) rotate(0);opacity:1}}
        .rcpt{background:white;border-radius:20px;padding:20px;width:100%;margin-top:18px;box-shadow:0 4px 20px rgba(0,0,0,.08);}
        .rcpt-row{display:flex;justify-content:space-between;font-size:14px;color:#444;padding:5px 0;}
        .home-btn{width:100%;background:#1A1A1A;color:white;border:none;border-radius:14px;padding:18px;font-size:17px;font-weight:900;cursor:pointer;margin-top:18px;}
      `}</style>
      <div className="ok-ring">✓</div>
      <div style={{ fontSize: 26, fontWeight: 900 }}>訂單已送出！</div>
      <div style={{ fontSize: 13, color: "#AAA", marginTop: 4 }}>Order Placed Successfully</div>
      <div className="rcpt">
        <div style={{ fontSize: 13, color: "#E65C00", fontWeight: 700, marginBottom: 10 }}>桌號 Table · {tableNo}</div>
        {cartItems.map(i => (
          <div key={i.id} className="rcpt-row"><span>{i.emoji} {i.name} × {i.qty}</span><span>${i.price * i.qty}</span></div>
        ))}
        {note && <div style={{ fontSize: 13, color: "#888", marginTop: 8, borderTop: "1px dashed #EEE", paddingTop: 8 }}>📝 {note}</div>}
        <div style={{ borderTop: "1px dashed #EEE", marginTop: 10, paddingTop: 10, display: "flex", justifyContent: "space-between", fontSize: 22, fontWeight: 900 }}>
          <span>合計</span><span style={{ color: "#E65C00" }}>${cartTotal}</span>
        </div>
      </div>
      <div style={{ fontSize: 13, color: "#AAA", marginTop: 14, textAlign: "center" }}>廚房已收到您的訂單，請稍候 🍳</div>
      <button className="home-btn" onClick={() => { setCart({}); setTableNo(""); setNote(""); setScreen("welcome"); }}>
        返回首頁
      </button>
    </div>
  );

  // ── MENU / CART ──
  return (
    <div style={wrap}>
      <style>{BASE_CSS + `
        .top{background:white;padding:14px 20px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #F0E8DA;position:sticky;top:0;z-index:100;box-shadow:0 2px 10px rgba(0,0,0,.05);}
        .bk{background:none;border:none;font-size:22px;cursor:pointer;width:36px;}
        .t-ttl{font-size:16px;font-weight:900;text-align:center;}
        .t-sub{font-size:11px;color:#AAA;text-align:center;margin-top:1px;}
        .cats{display:flex;gap:8px;padding:12px 14px;overflow-x:auto;background:white;border-bottom:1px solid #F0E8DA;}
        .cp{border:none;border-radius:20px;padding:8px 16px;font-size:13px;font-weight:900;cursor:pointer;white-space:nowrap;color:white;opacity:.42;transition:all .2s;}
        .cp.on{opacity:1;transform:scale(1.06);box-shadow:0 4px 14px rgba(0,0,0,.22);}
        .items{padding:12px 14px 120px;}
        .ic{background:white;border-radius:14px;padding:13px 14px;display:flex;align-items:center;gap:12px;margin-bottom:8px;box-shadow:0 1px 8px rgba(0,0,0,.06);transition:transform .15s;}
        .ic:hover{transform:translateY(-1px);}
        .ie{font-size:28px;width:48px;height:48px;display:flex;align-items:center;justify-content:center;background:#FFF2E6;border-radius:12px;flex-shrink:0;}
        .in{font-size:15px;font-weight:900;}
        .ip{font-size:14px;font-weight:700;color:#E65C00;margin-top:3px;}
        .qc{display:flex;align-items:center;gap:8px;margin-left:auto;flex-shrink:0;}
        .qb{width:32px;height:32px;border-radius:50%;border:2.5px solid #E65C00;background:none;font-size:20px;cursor:pointer;color:#E65C00;display:flex;align-items:center;justify-content:center;transition:all .15s;font-weight:700;}
        .qb.p{background:#E65C00;color:white;}
        .qb:hover{transform:scale(1.12);}
        .qn{font-size:16px;font-weight:900;min-width:20px;text-align:center;}
        .cfloat{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);width:calc(100% - 32px);max-width:400px;background:#1A1A1A;border-radius:18px;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;box-shadow:0 8px 30px rgba(0,0,0,.28);cursor:pointer;z-index:200;transition:transform .2s;}
        .cfloat:hover{transform:translateX(-50%) translateY(-2px);}
        .bdg{background:#E65C00;color:white;border-radius:20px;padding:4px 12px;font-weight:900;font-size:14px;}
        .crow{display:flex;align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid #F0E8DA;}
        .pbtn{width:100%;background:linear-gradient(135deg,#E65C00,#F9A825);color:white;border:none;border-radius:14px;padding:18px;font-size:18px;font-weight:900;cursor:pointer;margin-top:18px;transition:all .2s;box-shadow:0 6px 20px rgba(230,92,0,.35);}
        .pbtn:hover:not(:disabled){transform:translateY(-2px);}
        .pbtn:disabled{background:#CCC;box-shadow:none;cursor:not-allowed;}
        .note-input{width:100%;border:2px solid #E8DDD0;border-radius:12px;padding:12px 14px;font-size:14px;outline:none;resize:none;font-family:inherit;margin-top:10px;}
        .note-input:focus{border-color:#E65C00;}
      `}</style>

      <div className="top">
        <button className="bk" onClick={() => setScreen(screen === "cart" ? "menu" : "welcome")}>←</button>
        <div>
          <div className="t-ttl">{screen === "cart" ? "購物車 · Cart" : "炒飯炒麵專賣店"}</div>
          <div className="t-sub">桌號 Table · {tableNo}</div>
        </div>
        <div style={{ width: 36 }} />
      </div>

      {screen === "menu" && (
        <>
          <div className="cats">
            {Object.keys(MENU).map(cat => (
              <button key={cat} className={`cp${activeCategory === cat ? " on" : ""}`}
                style={{ background: CAT_COLORS[cat] }} onClick={() => setActiveCategory(cat)}>{cat}</button>
            ))}
          </div>
          <div className="items">
            {(MENU[activeCategory] || []).map(item => {
              const qty = cart[item.id]?.qty || 0;
              return (
                <div key={item.id} className="ic">
                  <div className="ie">{item.emoji}</div>
                  <div><div className="in">{item.name}</div><div className="ip">$ {item.price}</div></div>
                  <div className="qc">
                    {qty > 0 && <><button className="qb" onClick={() => removeItem(item.id)}>−</button><span className="qn">{qty}</span></>}
                    <button className="qb p" onClick={() => addItem(item)}>+</button>
                  </div>
                </div>
              );
            })}
          </div>
          {cartCount > 0 && (
            <div className="cfloat" onClick={() => setScreen("cart")}>
              <span className="bdg">{cartCount} 項</span>
              <span style={{ color: "white", fontWeight: 700, fontSize: 15 }}>查看購物車</span>
              <span style={{ color: "#F9A825", fontWeight: 900, fontSize: 18 }}>$ {cartTotal}</span>
            </div>
          )}
        </>
      )}

      {screen === "cart" && (
        <div style={{ padding: "16px 20px 120px" }}>
          {cartItems.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 0", color: "#AAA" }}>
              <div style={{ fontSize: 52 }}>🛒</div>
              <div style={{ marginTop: 12, fontWeight: 700, fontSize: 16 }}>購物車是空的</div>
            </div>
          ) : (
            <>
              {cartItems.map(item => (
                <div key={item.id} className="crow">
                  <div style={{ fontSize: 28 }}>{item.emoji}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 900, fontSize: 15 }}>{item.name}</div>
                    <div style={{ fontSize: 13, color: "#E65C00", fontWeight: 700, marginTop: 2 }}>
                      ${item.price} × {item.qty} = <span style={{ color: "#1A1A1A" }}>${item.price * item.qty}</span>
                    </div>
                  </div>
                  <div className="qc">
                    <button className="qb" onClick={() => removeItem(item.id)}>−</button>
                    <span className="qn">{item.qty}</span>
                    <button className="qb p" onClick={() => addItem(item)}>+</button>
                  </div>
                </div>
              ))}

              <div style={{ marginTop: 16 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#444" }}>備註（過敏、不加辣等）</div>
                <textarea className="note-input" rows={2} placeholder="例：不加蔥、牛肉全熟..."
                  value={note} onChange={e => setNote(e.target.value)} />
              </div>

              <div style={{ background: "white", borderRadius: 16, padding: "16px 18px", marginTop: 16, boxShadow: "0 2px 12px rgba(0,0,0,.06)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#999", marginBottom: 8 }}>
                  <span>共 {cartCount} 項</span><span>桌號 {tableNo}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, fontWeight: 900 }}>
                  <span>合計 Total</span><span style={{ color: "#E65C00" }}>$ {cartTotal}</span>
                </div>
              </div>

              <button className="pbtn" disabled={submitting} onClick={submitOrder}>
                {submitting ? "送出中..." : "送出訂單 · Place Order 🍳"}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
