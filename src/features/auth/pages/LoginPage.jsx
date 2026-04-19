import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/login.css";

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

// ─── STARFIELD ────────────────────────────────────────────────────────────────
function Starfield() {
  const stars = Array.from({ length: 110 }, (_, i) => ({
    id: i,
    size: Math.random() * 2.4 + 0.4,
    x: Math.random() * 100,
    y: Math.random() * 100,
    dur: (Math.random() * 4 + 2).toFixed(1) + "s",
    minOp: (Math.random() * 0.15 + 0.04).toFixed(2),
    maxOp: (Math.random() * 0.55 + 0.25).toFixed(2),
    delay: (Math.random() * 6).toFixed(1) + "s",
  }));

  return (
    <div className="lg-starfield">
      <div className="lg-nebula lg-nebula-1" />
      <div className="lg-nebula lg-nebula-2" />
      <div className="lg-nebula lg-nebula-3" />

      <div className="lg-orbit-tr">
        <div className="lg-ring lg-ring-1" />
        <div className="lg-ring lg-ring-2" />
        <div className="lg-ring lg-ring-3" />
        <div className="lg-planet-main">
          <div className="lg-planet-band" />
          <div className="lg-planet-shine" />
        </div>
      </div>

      <div className="lg-orbit-bl">
        <div className="lg-ring lg-ring-1" />
        <div className="lg-planet-sm">
          <div className="lg-planet-shine" />
        </div>
      </div>

      <div className="lg-orbit-ml">
        <div className="lg-ring lg-ring-1" />
        <div className="lg-planet-xs" />
      </div>

      {stars.map((s) => (
        <div
          key={s.id}
          className="lg-star"
          style={{
            width: s.size,
            height: s.size,
            left: `${s.x}%`,
            top: `${s.y}%`,
            "--dur": s.dur,
            "--min-op": s.minOp,
            "--max-op": s.maxOp,
            animationDelay: s.delay,
          }}
        />
      ))}
    </div>
  );
}

// ─── SHOOTING STARS ───────────────────────────────────────────────────────────
function ShootingStars() {
  return (
    <div className="lg-shooting-stars" aria-hidden="true">
      {[...Array(4)].map((_, i) => (
        <div key={i} className={`lg-shoot lg-shoot-${i + 1}`} />
      ))}
    </div>
  );
}

// ─── ERROR BANNER ─────────────────────────────────────────────────────────────
function ErrorBanner({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div
      style={{
        background: "rgba(255,80,80,0.15)",
        border: "1px solid rgba(255,80,80,0.4)",
        borderRadius: "8px",
        padding: "0.75rem 1rem",
        marginBottom: "1rem",
        color: "#ff6b6b",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontSize: "0.9rem",
      }}
    >
      <span>⚠ {message}</span>
      <button
        onClick={onDismiss}
        style={{
          background: "none",
          border: "none",
          color: "inherit",
          cursor: "pointer",
          fontSize: "1.1rem",
        }}
      >
        ✕
      </button>
    </div>
  );
}

// ─── SUCCESS STATE ────────────────────────────────────────────────────────────
function SuccessState({ name }) {
  return (
    <div className="lg-success">
      <div className="lg-success-orbit">
        <div className="lg-success-ring" />
        <div className="lg-success-planet">✓</div>
      </div>
      <p className="lg-success-title">Welcome back, {name}</p>
      <p className="lg-success-sub">Identity confirmed. Redirecting…</p>
      <div className="lg-success-bar">
        <div className="lg-success-fill" />
      </div>
    </div>
  );
}

// ─── MAIN LOGIN COMPONENT ─────────────────────────────────────────────────────
export default function LoginPage({ onLogin }) {
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [apiError, setApiError] = useState("");
  const [form, setForm] = useState({ email: "", password: "", remember: false });
  const [forgotEmail, setForgotEmail] = useState("");
  const [errors, setErrors] = useState({});

  function onChange(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
    setApiError("");
  }

  function validate() {
    const errs = {};
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
      errs.email = "Enter a valid email";
    if (form.password.length < 6)
      errs.password = "Password must be at least 6 characters";
    return errs;
  }

  // ─── LOGIN ─────────────────────────────────────────────────────────────────
  async function handleLogin() {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setApiError("");

    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
        }),
      });

      const json = await res.json();
      console.log("LOGIN RESPONSE:", json);

      if (!res.ok) throw new Error(json.message || `Server error ${res.status}`);

      if (json.token) {
        localStorage.setItem("token", json.token);
      }

      setSuccess(true);
      if (onLogin) onLogin(json);
      setTimeout(() => navigate("/dashboard"), 1800);

    } catch (err) {
      setApiError(
        err.message === "Failed to fetch"
          ? "Cannot reach the server. Make sure the backend is running on " + API_URL
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  // ─── FORGOT PASSWORD ───────────────────────────────────────────────────────
  async function handleForgot() {
    if (!forgotEmail.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setErrors({ forgotEmail: "Enter a valid email" });
      return;
    }
    setLoading(true);
    // TODO: hook up real endpoint when ready
    // await fetch(`${API_URL}/api/auth/forgot-password`, { method: "POST", ... })
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setForgotSent(true);
  }

  return (
    <>
      <Starfield />
      <ShootingStars />

      <div className="lg-wrapper">
        <div className="lg-card">
          <div className="lg-card-halo" />

          {/* ── Header ── */}
          <div className="lg-header">
            <div className="lg-icon">
              <div className="lg-icon-ring" />
              <div className="lg-icon-ring lg-icon-ring-2" />
              <div className="lg-icon-core" />
            </div>
            <h1 className="lg-title">
              {mode === "forgot" ? "Recover Access" : "Login"}
            </h1>
            <p className="lg-subtitle">
              {mode === "forgot"
                ? "We'll beam a reset link to your coordinates"
                : "TECHSHASTRA 2026"}
            </p>
          </div>

          {/* ── Divider ── */}
          <div className="lg-divider">
            <span className="lg-divider-line" />
            <span className="lg-divider-dot" />
            <span className="lg-divider-line" />
          </div>

          {/* ── Forms ── */}
          {success ? (
            <SuccessState name={form.email.split("@")[0]} />
          ) : mode === "login" ? (
            <LoginForm
              form={form}
              errors={errors}
              showPass={showPass}
              loading={loading}
              apiError={apiError}
              onChange={onChange}
              onDismissError={() => setApiError("")}
              onTogglePass={() => setShowPass((v) => !v)}
              onSubmit={handleLogin}
              onForgot={() => { setMode("forgot"); setErrors({}); setApiError(""); }}
            />
          ) : (
            <ForgotForm
              email={forgotEmail}
              setEmail={setForgotEmail}
              error={errors.forgotEmail}
              loading={loading}
              sent={forgotSent}
              onSubmit={handleForgot}
              onBack={() => { setMode("login"); setErrors({}); setForgotSent(false); }}
            />
          )}
        </div>

        {/* ── Register link ── */}
        {mode === "login" && !success && (
          <p className="lg-register-link">
            New to Techshastra?{" "}
            <a href="/register" className="lg-link">Register Here →</a>
          </p>
        )}
      </div>
    </>
  );
}

// ─── LOGIN FORM ───────────────────────────────────────────────────────────────
function LoginForm({
  form, errors, showPass, loading, apiError,
  onChange, onDismissError, onTogglePass, onSubmit, onForgot,
}) {
  return (
    <div className="lg-form-body">
      <ErrorBanner message={apiError} onDismiss={onDismissError} />

      {/* Email */}
      <div className="lg-field">
        <label className="lg-label">Email Address</label>
        <div className="lg-input-wrap">
          <span className="lg-input-icon">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="4" width="20" height="16" rx="2"/>
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
            </svg>
          </span>
          <input
            className={`lg-input ${errors.email ? "lg-input-err" : ""}`}
            type="email"
            placeholder="    you@cosmos.edu"
            value={form.email}
            onChange={(e) => onChange("email", e.target.value)}
            autoComplete="email"
          />
        </div>
        {errors.email && <span className="lg-error">⚠ {errors.email}</span>}
      </div>

      {/* Password */}
      <div className="lg-field">
        <div className="lg-label-row">
          <label className="lg-label">Password</label>
          <button className="lg-forgot-btn" type="button" onClick={onForgot}>
            Forgot password?
          </button>
        </div>
        <div className="lg-input-wrap">
          <span className="lg-input-icon">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
          </span>
          <input
            className={`lg-input lg-input-pass ${errors.password ? "lg-input-err" : ""}`}
            type={showPass ? "text" : "password"}
            placeholder="••••••••••"
            value={form.password}
            onChange={(e) => onChange("password", e.target.value)}
            autoComplete="current-password"
            onKeyDown={(e) => e.key === "Enter" && onSubmit()}
          />
          <button className="lg-eye-btn" type="button" onClick={onTogglePass} tabIndex={-1}>
            {showPass ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            )}
          </button>
        </div>
        {errors.password && <span className="lg-error">⚠ {errors.password}</span>}
      </div>

      {/* Remember me */}
      <label className="lg-remember">
        <input
          type="checkbox"
          checked={form.remember}
          onChange={(e) => onChange("remember", e.target.checked)}
        />
        <span className="lg-checkbox-custom" />
        <span className="lg-remember-text">Keep me signed in</span>
      </label>

      {/* Submit */}
      <button
        className="lg-btn-primary"
        type="button"
        onClick={onSubmit}
        disabled={loading}
      >
        {loading ? (
          <>
            <span className="lg-spinner" />
            Authenticating…
          </>
        ) : (
          <>
            <span>Submit</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </>
        )}
      </button>

      <div className="lg-or">
        <span className="lg-or-line" />
        <span className="lg-or-line" />
      </div>
    </div>
  );
}

// ─── FORGOT FORM ──────────────────────────────────────────────────────────────
function ForgotForm({ email, setEmail, error, loading, sent, onSubmit, onBack }) {
  return (
    <div className="lg-form-body">
      {sent ? (
        <div className="lg-sent-state">
          <div className="lg-sent-icon">✦</div>
          <p className="lg-sent-title">Transmission Sent</p>
          <p className="lg-sent-desc">
            A reset link has been beamed to<br />
            <strong>{email}</strong>
          </p>
          <button className="lg-btn-ghost" type="button" onClick={onBack}>
            ← Return to login
          </button>
        </div>
      ) : (
        <>
          <div className="lg-field">
            <label className="lg-label">Your Email Address</label>
            <div className="lg-input-wrap">
              <span className="lg-input-icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="4" width="20" height="16" rx="2"/>
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                </svg>
              </span>
              <input
                className={`lg-input ${error ? "lg-input-err" : ""}`}
                type="email"
                placeholder="  you@cosmos.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            {error && <span className="lg-error">⚠ {error}</span>}
          </div>

          <button
            className="lg-btn-primary"
            type="button"
            onClick={onSubmit}
            disabled={loading}
          >
            {loading ? (
              <><span className="lg-spinner" /> Sending…</>
            ) : (
              "Send Reset Link ✦"
            )}
          </button>

          <button className="lg-btn-ghost" type="button" onClick={onBack}>
            ← Back to login
          </button>
        </>
      )}
    </div>
  );
}
