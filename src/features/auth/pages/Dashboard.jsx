import { useState, useEffect, useCallback } from "react";

// ─── CONFIG ──────────────────────────────────────────────────────────────────
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY || "";

function authHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// ─── API CALLS ────────────────────────────────────────────────────────────────
async function fetchMe() {
  const res = await fetch(`${API_BASE}/api/auth/me`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Unauthorized");
  const json = await res.json();
  return json.data;
}

// Stub — wire to your backend when ready
// POST /api/payment/create-order → { orderId, amount, currency }
async function createOrder(amount) {
  // const res = await fetch(`${API_BASE}/api/payment/create-order`, {
  //   method: "POST",
  //   headers: authHeaders(),
  //   body: JSON.stringify({ amount }),
  // });
  // const json = await res.json();
  // return json; // { orderId, amount, currency }
  return { orderId: "order_STUB", amount, currency: "INR" }; // remove when backend is ready
}

// Stub — wire to your backend when ready
// POST /api/payment/verify → { success: true }
async function verifyPayment(payload) {
  // const res = await fetch(`${API_BASE}/api/payment/verify`, {
  //   method: "POST",
  //   headers: authHeaders(),
  //   body: JSON.stringify(payload),
  // });
  // return res.json();
  console.log("Verify payload (stub):", payload);
  return { success: true };
}

// ─── RAZORPAY PAYMENT FLOW ────────────────────────────────────────────────────
function openRazorpay({ user, fee, onSuccess, onFailure }) {
  if (!window.Razorpay) {
    alert("Razorpay SDK not loaded. Add the script tag to index.html.");
    return;
  }
  createOrder(fee * 100).then(({ orderId, amount, currency }) => {
    const options = {
      key: RAZORPAY_KEY,
      amount,
      currency,
      name: "TechShastra 2026",
      description: `Registration — ${user.regId || user._id}`,
      order_id: orderId,
      handler: async (response) => {
        const result = await verifyPayment(response);
        if (result.success) onSuccess(response);
        else onFailure("Verification failed");
      },
      prefill: {
        name: user.fullName,
        email: user.email,
        contact: user.contactNumber,
      },
      theme: { color: "#c9a84c" },
      modal: { ondismiss: () => onFailure("cancelled") },
    };
    new window.Razorpay(options).open();
  });
}

// ─── STYLES ──────────────────────────────────────────────────────────────────
const S = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=DM+Sans:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --void:    #03040a;
    --deep:    #070910;
    --panel:   #0c0e18;
    --rim:     #161927;
    --muted:   #2a2f45;
    --text:    #d4d8f0;
    --soft:    #7a82a8;
    --gold:    #c9a84c;
    --gold2:   #e8c96a;
    --blue:    #4a7fd4;
    --violet:  #7055d4;
    --green:   #3ec97e;
    --red:     #e05555;
    --font-display: 'Cinzel', serif;
    --font-body:    'DM Sans', sans-serif;
  }

  html, body, #root { height: 100%; background: var(--void); }

  /* ── LAYOUT ── */
  .db { display: flex; height: 100vh; overflow: hidden; font-family: var(--font-body); color: var(--text); background: var(--void); position: relative; }

  /* ── STARFIELD ── */
  .db-bg { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; }
  .db-bg-grad {
    position: absolute; inset: 0;
    background:
      radial-gradient(ellipse 60% 50% at 20% 10%, rgba(74,127,212,.08) 0%, transparent 60%),
      radial-gradient(ellipse 50% 40% at 80% 80%, rgba(112,85,212,.07) 0%, transparent 55%),
      radial-gradient(ellipse 40% 30% at 60% 30%, rgba(201,168,76,.04) 0%, transparent 50%);
  }
  .db-star { position: absolute; border-radius: 50%; background: #fff; animation: twinkle var(--dur, 4s) ease-in-out infinite; }
  @keyframes twinkle { 0%,100%{opacity:var(--lo,.05)} 50%{opacity:var(--hi,.4)} }

  /* ── SIDEBAR ── */
  .db-sidebar {
    width: 220px; flex-shrink: 0;
    background: linear-gradient(180deg, rgba(12,14,24,.98) 0%, rgba(7,9,16,.98) 100%);
    border-right: 1px solid var(--rim);
    display: flex; flex-direction: column;
    padding: 2rem 0 1.5rem;
    position: relative; z-index: 10;
  }
  .db-sidebar::after {
    content: ''; position: absolute; top: 0; right: -1px; width: 1px; height: 100%;
    background: linear-gradient(180deg, transparent, var(--gold) 40%, var(--violet) 70%, transparent);
    opacity: .25;
  }

  .db-logo { padding: 0 1.5rem 2.5rem; }
  .db-logo-mark {
    font-family: var(--font-display);
    font-size: .65rem; letter-spacing: .25em; text-transform: uppercase;
    color: var(--gold); opacity: .7; margin-bottom: .4rem;
  }
  .db-logo-name {
    font-family: var(--font-display);
    font-size: 1.15rem; font-weight: 700; letter-spacing: .05em;
    color: var(--text); line-height: 1.1;
  }
  .db-logo-year { color: var(--gold); font-size: .75rem; opacity: .8; }

  .db-nav { flex: 1; display: flex; flex-direction: column; gap: .25rem; padding: 0 .75rem; }
  .db-nav-btn {
    display: flex; align-items: center; gap: .75rem;
    padding: .7rem 1rem; border-radius: 8px;
    border: none; background: none; cursor: pointer;
    color: var(--soft); font-family: var(--font-body); font-size: .875rem;
    transition: all .2s; text-align: left; position: relative;
  }
  .db-nav-btn:hover { color: var(--text); background: rgba(255,255,255,.04); }
  .db-nav-btn.active {
    color: var(--text);
    background: linear-gradient(90deg, rgba(201,168,76,.12), rgba(201,168,76,.04));
    border-left: 2px solid var(--gold);
  }
  .db-nav-icon { font-size: 1rem; width: 18px; text-align: center; }

  .db-sidebar-footer { padding: 1rem .75rem 0; border-top: 1px solid var(--rim); margin: 0 .75rem; }
  .db-signout {
    display: flex; align-items: center; gap: .6rem;
    width: 100%; padding: .65rem 1rem; border-radius: 8px;
    border: 1px solid var(--rim); background: none; cursor: pointer;
    color: var(--soft); font-family: var(--font-body); font-size: .8rem;
    transition: all .2s; margin-top: 1rem;
  }
  .db-signout:hover { color: var(--red); border-color: rgba(224,85,85,.3); background: rgba(224,85,85,.05); }

  /* ── MAIN ── */
  .db-main { flex: 1; display: flex; flex-direction: column; overflow: hidden; position: relative; z-index: 1; }

  .db-topbar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 1.75rem 2.5rem 1.25rem;
    border-bottom: 1px solid var(--rim);
    background: rgba(7,9,16,.6); backdrop-filter: blur(12px);
    flex-shrink: 0;
  }
  .db-topbar-title {
    font-family: var(--font-display);
    font-size: 1.4rem; font-weight: 600; letter-spacing: .04em; color: var(--text);
  }
  .db-topbar-sub { color: var(--soft); font-size: .8rem; margin-top: .2rem; }

  .db-badge {
    display: flex; align-items: center; gap: .5rem;
    padding: .45rem 1rem; border-radius: 20px;
    font-size: .78rem; font-weight: 500; letter-spacing: .04em;
    cursor: pointer; transition: all .2s; border: 1px solid;
  }
  .db-badge.paid { color: var(--green); border-color: rgba(62,201,126,.25); background: rgba(62,201,126,.08); cursor: default; }
  .db-badge.unpaid { color: var(--gold); border-color: rgba(201,168,76,.3); background: rgba(201,168,76,.07); }
  .db-badge.unpaid:hover { background: rgba(201,168,76,.14); }
  .db-badge-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; animation: pulse 2s ease-in-out infinite; }
  @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(.7)} }

  /* ── SCROLL AREA ── */
  .db-scroll { flex: 1; overflow-y: auto; padding: 2rem 2.5rem 3rem; }
  .db-scroll::-webkit-scrollbar { width: 4px; }
  .db-scroll::-webkit-scrollbar-track { background: transparent; }
  .db-scroll::-webkit-scrollbar-thumb { background: var(--rim); border-radius: 2px; }

  /* ── STAT STRIP ── */
  .db-stats { display: grid; grid-template-columns: repeat(4,1fr); gap: 1rem; margin-bottom: 1.75rem; }
  @media(max-width:900px){ .db-stats { grid-template-columns: repeat(2,1fr); } }

  .db-stat {
    background: var(--panel); border: 1px solid var(--rim);
    border-radius: 12px; padding: 1.1rem 1.25rem;
    position: relative; overflow: hidden;
    animation: fadeUp .4s ease both;
  }
  .db-stat::before {
    content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
    background: linear-gradient(90deg, transparent, var(--accent, var(--gold)), transparent);
    opacity: .6;
  }
  .db-stat-label { font-size: .7rem; letter-spacing: .1em; text-transform: uppercase; color: var(--soft); }
  .db-stat-value { font-family: var(--font-display); font-size: 1.1rem; color: var(--text); margin-top: .3rem; display: block; }
  .db-stat-icon { position: absolute; right: 1rem; top: 50%; transform: translateY(-50%); font-size: 1.4rem; opacity: .15; }

  /* ── CARDS ── */
  .db-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
  @media(max-width:900px){ .db-grid { grid-template-columns: 1fr; } }

  .db-card {
    background: var(--panel); border: 1px solid var(--rim);
    border-radius: 14px; padding: 1.5rem;
    animation: fadeUp .4s ease both;
  }

  .db-card-title {
    font-family: var(--font-display);
    font-size: .7rem; letter-spacing: .15em; text-transform: uppercase;
    color: var(--soft); margin-bottom: 1.25rem;
    display: flex; align-items: center; gap: .5rem;
  }
  .db-card-title::after { content: ''; flex: 1; height: 1px; background: var(--rim); }

  /* ── AVATAR ── */
  .db-avatar-row { display: flex; align-items: center; gap: 1.25rem; margin-bottom: 1.25rem; }
  .db-avatar {
    width: 52px; height: 52px; border-radius: 50%;
    background: linear-gradient(135deg, var(--gold) 0%, var(--violet) 100%);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-display); font-size: 1.1rem; color: #fff; flex-shrink: 0;
    box-shadow: 0 0 0 1px rgba(201,168,76,.3), 0 0 20px rgba(201,168,76,.15);
  }
  .db-ident-name { font-family: var(--font-display); font-size: 1rem; color: var(--text); }
  .db-ident-email { font-size: .78rem; color: var(--soft); margin-top: .15rem; }
  .db-nsu-pill {
    display: inline-block; margin-top: .35rem;
    padding: .15rem .55rem; border-radius: 20px; font-size: .65rem; letter-spacing: .08em;
    background: rgba(201,168,76,.1); border: 1px solid rgba(201,168,76,.25); color: var(--gold);
  }

  /* ── INFO ROWS ── */
  .db-divider { height: 1px; background: var(--rim); margin: 1rem 0; }
  .db-info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: .6rem .5rem; }
  .db-info-row { display: flex; flex-direction: column; gap: .1rem; }
  .db-info-label { font-size: .65rem; letter-spacing: .08em; text-transform: uppercase; color: var(--soft); }
  .db-info-val { font-size: .85rem; color: var(--text); }

  /* ── PAYMENT CARD ── */
  .db-pay-status {
    display: flex; align-items: center; gap: 1rem;
    padding: 1rem 1.25rem; border-radius: 10px; margin-bottom: 1rem;
    border: 1px solid;
  }
  .db-pay-status.paid { background: rgba(62,201,126,.06); border-color: rgba(62,201,126,.2); }
  .db-pay-status.unpaid { background: rgba(201,168,76,.06); border-color: rgba(201,168,76,.2); }
  .db-pay-orb { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
  .paid .db-pay-orb { background: var(--green); box-shadow: 0 0 8px var(--green); }
  .unpaid .db-pay-orb { background: var(--gold); box-shadow: 0 0 8px var(--gold); animation: pulse 2s ease-in-out infinite; }
  .db-pay-state { font-size: .9rem; color: var(--text); }
  .db-pay-amount { font-size: .75rem; color: var(--soft); margin-top: .1rem; }

  .db-pay-btn {
    width: 100%; padding: .8rem;
    border-radius: 8px; border: 1px solid rgba(201,168,76,.4);
    background: linear-gradient(135deg, rgba(201,168,76,.15), rgba(201,168,76,.06));
    color: var(--gold); font-family: var(--font-body); font-size: .875rem; font-weight: 500;
    cursor: pointer; transition: all .2s; letter-spacing: .04em;
  }
  .db-pay-btn:hover:not(:disabled) { background: linear-gradient(135deg,rgba(201,168,76,.25),rgba(201,168,76,.1)); border-color: rgba(201,168,76,.6); }
  .db-pay-btn:disabled { opacity: .5; cursor: not-allowed; }

  .db-fee-table { display: flex; flex-direction: column; gap: .5rem; margin-top: .75rem; }
  .db-fee-row {
    display: flex; justify-content: space-between; align-items: center;
    padding: .55rem .75rem; border-radius: 7px;
    background: rgba(255,255,255,.02); border: 1px solid var(--rim);
    font-size: .82rem;
  }
  .db-fee-row span:last-child { color: var(--gold); font-family: var(--font-display); font-size: .8rem; }
  .db-confirmed-note { font-size: .8rem; color: var(--green); margin-top: .75rem; text-align: center; }

  /* ── EVENTS ── */
  .db-events-col { display: flex; flex-direction: column; gap: 1.25rem; }
  .db-event-item {
    display: flex; align-items: center; gap: .75rem;
    padding: .75rem 1rem; border-radius: 8px;
    background: rgba(255,255,255,.02); border: 1px solid var(--rim);
    font-size: .875rem;
  }
  .db-event-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
  .solo .db-event-dot { background: var(--blue); box-shadow: 0 0 6px var(--blue); }
  .team .db-event-dot { background: var(--violet); box-shadow: 0 0 6px var(--violet); }
  .db-event-name { flex: 1; }
  .db-event-tag {
    font-size: .65rem; letter-spacing: .07em; padding: .2rem .5rem; border-radius: 4px;
    border: 1px solid; text-transform: uppercase;
  }
  .solo .db-event-tag { color: var(--blue); border-color: rgba(74,127,212,.3); background: rgba(74,127,212,.08); }
  .team .db-event-tag { color: var(--violet); border-color: rgba(112,85,212,.3); background: rgba(112,85,212,.08); }

  .db-team-card {
    background: rgba(255,255,255,.02); border: 1px solid var(--rim);
    border-radius: 10px; overflow: hidden; margin-bottom: .75rem;
  }
  .db-team-card-head {
    display: flex; align-items: center; justify-content: space-between;
    padding: .8rem 1rem; border-bottom: 1px solid var(--rim);
  }
  .db-team-card-name { font-size: .875rem; color: var(--text); }
  .db-tm-btn {
    font-size: .72rem; padding: .3rem .7rem; border-radius: 5px;
    border: 1px solid var(--rim); background: none;
    color: var(--soft); cursor: pointer; font-family: var(--font-body);
    transition: all .2s;
  }
  .db-tm-btn:hover { color: var(--text); border-color: var(--muted); }
  .db-chips { display: flex; flex-wrap: wrap; gap: .5rem; padding: .75rem 1rem; }
  .db-chip {
    display: flex; align-items: center; gap: .4rem;
    padding: .25rem .65rem; border-radius: 20px;
    font-size: .75rem; background: rgba(255,255,255,.04); border: 1px solid var(--rim);
  }
  .db-chip-av {
    width: 18px; height: 18px; border-radius: 50%;
    background: linear-gradient(135deg,var(--blue),var(--violet));
    display: flex; align-items: center; justify-content: center;
    font-size: .6rem; color: #fff; font-weight: 600;
  }
  .db-empty { color: var(--soft); font-size: .8rem; font-style: italic; }

  /* ── MODAL ── */
  .db-overlay {
    position: fixed; inset: 0; z-index: 100;
    background: rgba(3,4,10,.85); backdrop-filter: blur(8px);
    display: flex; align-items: center; justify-content: center;
    animation: fadeIn .2s ease;
  }
  .db-modal {
    background: var(--panel); border: 1px solid var(--rim);
    border-radius: 16px; padding: 2rem; width: 100%; max-width: 400px;
    position: relative; animation: slideUp .25s ease;
    box-shadow: 0 40px 80px rgba(0,0,0,.6);
  }
  .db-modal-close {
    position: absolute; top: 1rem; right: 1rem;
    background: none; border: none; color: var(--soft); cursor: pointer;
    font-size: 1rem; padding: .25rem; transition: color .2s;
  }
  .db-modal-close:hover { color: var(--text); }
  .db-modal-title { font-family: var(--font-display); font-size: 1.1rem; color: var(--text); margin-bottom: .3rem; }
  .db-modal-sub { font-size: .8rem; color: var(--soft); margin-bottom: 1.5rem; }

  .db-modal-fee-box {
    display: flex; justify-content: space-between; align-items: center;
    padding: 1rem 1.25rem; border-radius: 10px;
    background: rgba(201,168,76,.06); border: 1px solid rgba(201,168,76,.2);
    margin-bottom: 1rem;
  }
  .db-modal-fee-label { font-size: .8rem; color: var(--soft); }
  .db-modal-fee-amount { font-family: var(--font-display); font-size: 1.3rem; color: var(--gold); }

  .db-notes { list-style: none; margin-bottom: 1.5rem; display: flex; flex-direction: column; gap: .4rem; }
  .db-notes li { font-size: .78rem; color: var(--soft); display: flex; gap: .5rem; }
  .db-notes li::before { content: '—'; color: var(--muted); }

  .db-modal-secure { text-align: center; font-size: .72rem; color: var(--soft); margin-top: .75rem; }

  /* teammate modal */
  .db-tm-list { display: flex; flex-direction: column; gap: .5rem; margin-bottom: 1rem; min-height: 40px; }
  .db-tm-chip {
    display: flex; align-items: center; gap: .6rem;
    padding: .5rem .75rem; border-radius: 8px;
    background: rgba(255,255,255,.03); border: 1px solid var(--rim);
  }
  .db-tm-chip-av {
    width: 24px; height: 24px; border-radius: 50%;
    background: linear-gradient(135deg,var(--blue),var(--violet));
    display: flex; align-items: center; justify-content: center;
    font-size: .68rem; color: #fff; font-weight: 600; flex-shrink: 0;
  }
  .db-tm-chip-name { flex: 1; font-size: .85rem; }
  .db-tm-remove { background: none; border: none; color: var(--soft); cursor: pointer; font-size: .8rem; transition: color .2s; }
  .db-tm-remove:hover { color: var(--red); }
  .db-tm-add-row { display: flex; gap: .5rem; margin-bottom: 1rem; }
  .db-tm-input {
    flex: 1; padding: .6rem .85rem; border-radius: 7px;
    background: rgba(255,255,255,.04); border: 1px solid var(--rim);
    color: var(--text); font-family: var(--font-body); font-size: .85rem;
    outline: none; transition: border-color .2s;
  }
  .db-tm-input:focus { border-color: var(--muted); }
  .db-tm-add-btn {
    padding: .6rem 1rem; border-radius: 7px;
    border: 1px solid var(--muted); background: rgba(255,255,255,.04);
    color: var(--text); font-family: var(--font-body); font-size: .85rem;
    cursor: pointer; transition: all .2s;
  }
  .db-tm-add-btn:hover { background: rgba(255,255,255,.08); }

  /* ── LOADING / ERROR ── */
  .db-loader {
    position: fixed; inset: 0; background: var(--void);
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem;
    z-index: 200;
  }
  .db-loader-ring {
    width: 44px; height: 44px; border-radius: 50%;
    border: 2px solid var(--rim); border-top-color: var(--gold);
    animation: spin .8s linear infinite;
  }
  .db-loader-text { font-family: var(--font-display); font-size: .75rem; letter-spacing: .15em; color: var(--soft); }
  @keyframes spin { to { transform: rotate(360deg); } }

  .db-error-screen {
    position: fixed; inset: 0; background: var(--void);
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem;
    z-index: 200;
  }
  .db-error-title { font-family: var(--font-display); font-size: 1rem; color: var(--red); }
  .db-error-sub { font-size: .8rem; color: var(--soft); }
  .db-error-btn {
    padding: .6rem 1.4rem; border-radius: 8px;
    border: 1px solid rgba(224,85,85,.3); background: rgba(224,85,85,.07);
    color: var(--red); font-family: var(--font-body); cursor: pointer; transition: all .2s;
  }
  .db-error-btn:hover { background: rgba(224,85,85,.13); }

  /* ── ANIMATIONS ── */
  @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  @keyframes fadeIn { from{opacity:0} to{opacity:1} }
  @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
`;

// ─── STARFIELD ────────────────────────────────────────────────────────────────
const STARS = Array.from({ length: 120 }, (_, i) => ({
  id: i,
  size: Math.random() * 1.8 + 0.4,
  x: Math.random() * 100,
  y: Math.random() * 100,
  dur: (Math.random() * 5 + 3).toFixed(1) + "s",
  lo: (Math.random() * 0.05 + 0.02).toFixed(2),
  hi: (Math.random() * 0.35 + 0.1).toFixed(2),
  delay: (Math.random() * 6).toFixed(1) + "s",
}));

function Bg() {
  return (
    <div className="db-bg">
      <div className="db-bg-grad" />
      {STARS.map((s) => (
        <div
          key={s.id}
          className="db-star"
          style={{
            width: s.size, height: s.size,
            left: `${s.x}%`, top: `${s.y}%`,
            "--dur": s.dur, "--lo": s.lo, "--hi": s.hi,
            animationDelay: s.delay,
          }}
        />
      ))}
    </div>
  );
}

// ─── PAYMENT MODAL ────────────────────────────────────────────────────────────
function PaymentModal({ user, onClose, onPaid }) {
  const fee = user.isNSU ? 250 : 500;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  function handlePay() {
    setBusy(true);
    setErr("");
    openRazorpay({
      user, fee,
      onSuccess: (resp) => { setBusy(false); onPaid(resp); },
      onFailure: (msg) => { setBusy(false); if (msg !== "cancelled") setErr(msg); },
    });
  }

  return (
    <div className="db-overlay" onClick={onClose}>
      <div className="db-modal" onClick={(e) => e.stopPropagation()}>
        <button className="db-modal-close" onClick={onClose}>✕</button>
        <p className="db-modal-title">Complete Payment</p>
        <p className="db-modal-sub">TechShastra 2026 — Registration Fee</p>

        <div className="db-modal-fee-box">
          <span className="db-modal-fee-label">{user.isNSU ? "NSU Student" : "External Participant"}</span>
          <span className="db-modal-fee-amount">₹{fee}</span>
        </div>

        <ul className="db-notes">
          <li>Non-refundable after payment</li>
          <li>Valid for all registered events</li>
          <li>Save your payment receipt</li>
        </ul>

        {err && <p style={{ color: "var(--red)", fontSize: ".8rem", marginBottom: ".75rem" }}>{err}</p>}

        <button className="db-pay-btn" onClick={handlePay} disabled={busy}>
          {busy ? "Opening Razorpay…" : `Pay ₹${fee} via Razorpay`}
        </button>
        <p className="db-modal-secure">🔒 Secured by Razorpay</p>
      </div>
    </div>
  );
}

// ─── TEAMMATE MODAL ───────────────────────────────────────────────────────────
function TeammateModal({ event, onClose, onSave }) {
  const [list, setList] = useState([...event.teammates]);
  const [input, setInput] = useState("");

  function add() {
    const v = input.trim();
    if (!v || list.includes(v)) return;
    setList((l) => [...l, v]);
    setInput("");
  }

  return (
    <div className="db-overlay" onClick={onClose}>
      <div className="db-modal" onClick={(e) => e.stopPropagation()}>
        <button className="db-modal-close" onClick={onClose}>✕</button>
        <p className="db-modal-title">Manage Teammates</p>
        <p className="db-modal-sub">{event.name}</p>

        <div className="db-tm-list">
          {list.length === 0 && <span className="db-empty">No teammates yet</span>}
          {list.map((t) => (
            <div key={t} className="db-tm-chip">
              <div className="db-tm-chip-av">{t[0].toUpperCase()}</div>
              <span className="db-tm-chip-name">{t}</span>
              <button className="db-tm-remove" onClick={() => setList((l) => l.filter((x) => x !== t))}>✕</button>
            </div>
          ))}
        </div>

        <div className="db-tm-add-row">
          <input
            className="db-tm-input"
            placeholder="Full name…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <button className="db-tm-add-btn" onClick={add}>Add</button>
        </div>

        <button className="db-pay-btn" onClick={() => onSave(list)}>Save Teammates</button>
      </div>
    </div>
  );
}

// ─── STAT ─────────────────────────────────────────────────────────────────────
function Stat({ label, value, accent, icon, delay }) {
  return (
    <div className="db-stat" style={{ "--accent": accent, animationDelay: delay }}>
      <span className="db-stat-label">{label}</span>
      <span className="db-stat-value">{value}</span>
      <span className="db-stat-icon">{icon}</span>
    </div>
  );
}

// ─── INFO ROW ─────────────────────────────────────────────────────────────────
function IR({ label, value }) {
  return (
    <div className="db-info-row">
      <span className="db-info-label">{label}</span>
      <span className="db-info-val">{value || "—"}</span>
    </div>
  );
}

// ─── NAV ITEMS ────────────────────────────────────────────────────────────────
const NAV = [
  { id: "profile", icon: "◎", label: "Profile" },
  { id: "events",  icon: "⬡", label: "Events"  },
];

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
export default function Dashboard({ onLogout }) {
  const [user, setUser]           = useState(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState("");
  const [tab, setTab]             = useState("profile");
  const [payModal, setPayModal]   = useState(false);
  const [tmModal, setTmModal]     = useState(null);

  // ── FETCH USER ──────────────────────────────────────────────────────────────
  const loadUser = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchMe();
      setUser(data);
    } catch (e) {
      setError(e.message || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUser(); }, [loadUser]);

  // ── HANDLERS ────────────────────────────────────────────────────────────────
  function handlePaid(response) {
    console.log("Payment success:", response);
    setUser((u) => ({ ...u, hasPaid: true }));
    setPayModal(false);
  }

  function handleSaveTeammates(eventId, teammates) {
    setUser((u) => ({
      ...u,
      teamEvents: (u.teamEvents || []).map((e) =>
        e.id === eventId ? { ...e, teammates } : e
      ),
    }));
    setTmModal(null);
  }

  function handleLogout() {
    localStorage.removeItem("token");
    onLogout?.();
  }

  // ── LOADING / ERROR SCREENS ─────────────────────────────────────────────────
  if (loading) return (
    <>
      <style>{S}</style>
      <div className="db-loader">
        <div className="db-loader-ring" />
        <p className="db-loader-text">Initialising</p>
      </div>
    </>
  );

  if (error) return (
    <>
      <style>{S}</style>
      <div className="db-error-screen">
        <p className="db-error-title">Connection failed</p>
        <p className="db-error-sub">{error}</p>
        <button className="db-error-btn" onClick={loadUser}>Retry</button>
      </div>
    </>
  );

  const soloEvents  = user.soloEvents  || [];
  const teamEvents  = user.teamEvents  || [];
  const fee         = user.isNSU ? 250 : 500;

  return (
    <>
      <style>{S}</style>
      <Bg />

      {payModal && (
        <PaymentModal user={user} onClose={() => setPayModal(false)} onPaid={handlePaid} />
      )}
      {tmModal && (
        <TeammateModal
          event={tmModal}
          onClose={() => setTmModal(null)}
          onSave={(tm) => handleSaveTeammates(tmModal.id, tm)}
        />
      )}

      <div className="db">
        {/* ── SIDEBAR ── */}
        <aside className="db-sidebar">
          <div className="db-logo">
            <p className="db-logo-mark">Tech Event</p>
            <p className="db-logo-name">TechShastra<br /><span className="db-logo-year">2026</span></p>
          </div>

          <nav className="db-nav">
            {NAV.map((n) => (
              <button
                key={n.id}
                className={`db-nav-btn${tab === n.id ? " active" : ""}`}
                onClick={() => setTab(n.id)}
              >
                <span className="db-nav-icon">{n.icon}</span>
                {n.label}
              </button>
            ))}
          </nav>

          <div className="db-sidebar-footer">
            <button className="db-signout" onClick={handleLogout}>
              <span>⏻</span> Sign Out
            </button>
          </div>
        </aside>

        {/* ── MAIN ── */}
        <main className="db-main">
          {/* topbar */}
          <header className="db-topbar">
            <div>
              <h1 className="db-topbar-title">
                {tab === "profile" ? "Mission Control" : "Event Hub"}
              </h1>
              <p className="db-topbar-sub">
                {tab === "profile" ? "Your registration overview" : "Solo & team event management"}
              </p>
            </div>
            <div
              className={`db-badge ${user.hasPaid ? "paid" : "unpaid"}`}
              onClick={() => !user.hasPaid && setPayModal(true)}
              title={user.hasPaid ? "Payment complete" : "Click to pay"}
            >
              <span className="db-badge-dot" />
              {user.hasPaid ? "Fee Paid" : "Pay Fee"}
            </div>
          </header>

          <div className="db-scroll">
            {/* stats */}
            <div className="db-stats">
              <Stat label="Registration ID" value={user.regId || user._id?.slice(-6).toUpperCase() || "—"} accent="var(--gold)"   icon="◈" delay="0s"     />
              <Stat label="Solo Events"     value={soloEvents.length}                                        accent="var(--blue)"   icon="◎" delay=".06s"   />
              <Stat label="Team Events"     value={teamEvents.length}                                        accent="var(--violet)" icon="⬡" delay=".12s"   />
              <Stat label="Payment"         value={user.hasPaid ? "Confirmed" : "Pending"}                  accent={user.hasPaid ? "var(--green)" : "var(--red)"} icon={user.hasPaid ? "✓" : "○"} delay=".18s" />
            </div>

            {/* ── PROFILE TAB ── */}
            {tab === "profile" && (
              <div className="db-grid">
                {/* personal info */}
                <div className="db-card" style={{ animationDelay: ".1s" }}>
                  <p className="db-card-title">Participant</p>
                  <div className="db-avatar-row">
                    <div className="db-avatar">
                      {user.fullName?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="db-ident-name">{user.fullName}</p>
                      <p className="db-ident-email">{user.email}</p>
                      {user.isNSU && <span className="db-nsu-pill">NSU Student</span>}
                    </div>
                  </div>
                  <div className="db-divider" />
                  <div className="db-info-grid">
                    <IR label="Contact"    value={user.contactNumber} />
                    <IR label="WhatsApp"   value={user.whatsappNumber} />
                    <IR label="Gender"     value={user.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : null} />
                    <IR label="Program"    value={user.program} />
                    <IR label="Department" value={user.department} />
                    <IR label="College"    value={user.college} />
                    <IR label="University" value={user.university} />
                    {user.additionalInfo && <IR label="Notes" value={user.additionalInfo} />}
                  </div>
                </div>

                {/* payment */}
                <div className="db-card" style={{ animationDelay: ".16s" }}>
                  <p className="db-card-title">Registration Fee</p>

                  <div className={`db-pay-status ${user.hasPaid ? "paid" : "unpaid"}`}>
                    <div className="db-pay-orb" />
                    <div>
                      <p className="db-pay-state">{user.hasPaid ? "Payment Confirmed" : "Payment Pending"}</p>
                      <p className="db-pay-amount">₹{fee} — {user.isNSU ? "NSU Rate" : "External Rate"}</p>
                    </div>
                  </div>

                  {!user.hasPaid && (
                    <button className="db-pay-btn" style={{ marginBottom: "1rem" }} onClick={() => setPayModal(true)}>
                      Complete Payment
                    </button>
                  )}
                  {user.hasPaid && (
                    <p className="db-confirmed-note">✓ Your spot is confirmed. See you at TechShastra!</p>
                  )}

                  <div className="db-divider" style={{ margin: "1.25rem 0" }} />
                  <p className="db-card-title">Fee Structure</p>
                  <div className="db-fee-table">
                    {[["NSU — Solo","₹250"],["NSU — Team","₹250"],["External — Solo","₹500"],["External — Team","₹500"]].map(([l,v]) => (
                      <div key={l} className="db-fee-row"><span>{l}</span><span>{v}</span></div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── EVENTS TAB ── */}
            {tab === "events" && (
              <div className="db-grid">
                {/* solo */}
                <div className="db-card" style={{ animationDelay: ".08s" }}>
                  <p className="db-card-title">Solo Events</p>
                  {soloEvents.length === 0
                    ? <p className="db-empty">No solo events registered</p>
                    : soloEvents.map((ev, i) => (
                        <div key={i} className="db-event-item solo" style={{ marginBottom: ".5rem" }}>
                          <div className="db-event-dot" />
                          <span className="db-event-name">{ev}</span>
                          <span className="db-event-tag">Solo</span>
                        </div>
                      ))
                  }
                </div>

                {/* team */}
                <div className="db-card" style={{ animationDelay: ".14s" }}>
                  <p className="db-card-title">Team Events</p>
                  {teamEvents.length === 0
                    ? <p className="db-empty">No team events registered</p>
                    : teamEvents.map((ev) => (
                        <div key={ev.id} className="db-team-card">
                          <div className="db-team-card-head">
                            <div className="db-event-item team" style={{ border: "none", padding: 0, background: "none" }}>
                              <div className="db-event-dot" />
                              <span className="db-team-card-name">{ev.name}</span>
                              <span className="db-event-tag">Team</span>
                            </div>
                            <button className="db-tm-btn" onClick={() => setTmModal(ev)}>✎ Manage</button>
                          </div>
                          <div className="db-chips">
                            {ev.teammates?.length === 0
                              ? <span className="db-empty">No teammates added</span>
                              : ev.teammates?.map((t) => (
                                  <span key={t} className="db-chip">
                                    <span className="db-chip-av">{t[0].toUpperCase()}</span>
                                    {t}
                                  </span>
                                ))
                            }
                          </div>
                        </div>
                      ))
                  }
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
}
