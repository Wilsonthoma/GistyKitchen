import { useEffect, useRef, useState } from "react";
import { authApi } from "../../api/client";
import ThemeToggle from "./ThemeToggle";
import logo from "../../assets/Gisty-Kitchen-Logo-Adaptive.svg";
import loginVideo from "../../assets/vedio3.mp4";

const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;
const OTP_LENGTH = 6;
const OTP_RESEND_COOLDOWN_S = 30;

function formatCountdown(seconds) {
  const safe = Math.max(0, Number(seconds) || 0);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return m > 0 ? `${m}m ${String(s).padStart(2, "0")}s` : `${s}s`;
}

export default function LoginView({ onLoginSuccess }) {
  const [phase, setPhase] = useState("credentials"); // "credentials" | "otp"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Lockout state
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(0);
  const [lockoutLeft, setLockoutLeft] = useState(0);

  // OTP state
  const [sessionToken, setSessionToken] = useState("");
  const [maskedContact, setMaskedContact] = useState("");
  const [otpDigits, setOtpDigits] = useState(Array(OTP_LENGTH).fill(""));
  const [otpLoading, setOtpLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const usernameRef = useRef(null);
  const otpRefs = useRef([]);

  // Lockout countdown
  useEffect(() => {
    if (!lockoutUntil) return undefined;
    const tick = () => {
      const left = Math.max(0, Math.ceil((lockoutUntil - Date.now()) / 1000));
      setLockoutLeft(left);
      if (left <= 0) {
        setLockoutUntil(0);
        setFailedAttempts(0);
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [lockoutUntil]);

  // Resend cooldown
  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setTimeout(
      () => setResendCooldown((s) => Math.max(0, s - 1)),
      1000
    );
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  // Autofocus
  useEffect(() => {
    if (phase === "credentials" && !lockoutUntil) {
      const t = setTimeout(() => usernameRef.current?.focus(), 100);
      return () => clearTimeout(t);
    }
    if (phase === "otp") {
      const t = setTimeout(() => otpRefs.current[0]?.focus(), 100);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [phase, lockoutUntil]);

  // Prevent page scroll on mount
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const locked = lockoutLeft > 0;
  const otpValue = otpDigits.join("");
  const otpComplete = otpValue.length === OTP_LENGTH;

  function detectCaps(e) {
    if (typeof e.getModifierState === "function") {
      setCapsLock(e.getModifierState("CapsLock"));
    }
  }

  function handleFailure(message) {
    const next = failedAttempts + 1;
    setFailedAttempts(next);
    setError(message);
    if (next >= MAX_ATTEMPTS) {
      setLockoutUntil(Date.now() + LOCKOUT_MS);
      setError("Too many failed attempts. Login is locked for 15 minutes.");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading || locked) return;
    setLoading(true);
    setError("");

    try {
      const res = await authApi.login(username.trim(), password);
      if (!res?.requires_otp) {
        setFailedAttempts(0);
        onLoginSuccess(res?.user ?? res);
        return;
      }
      setSessionToken(res.session_token || "");
      setMaskedContact(res.masked_contact || "your registered email");
      setOtpDigits(Array(OTP_LENGTH).fill(""));
      setPhase("otp");
      setResendCooldown(OTP_RESEND_COOLDOWN_S);
      setFailedAttempts(0);
    } catch (err) {
      if (err?.status === 429) {
        const retry =
          Number(err?.data?.retry_after) ||
          Number(String(err?.data?.detail || "").match(/\d+/)?.[0]) ||
          60;
        setLockoutUntil(Date.now() + retry * 1000);
        setError(
          `Too many attempts. Please wait ${formatCountdown(retry)} before retrying.`
        );
      } else if (err?.status === 401 || err?.status === 403) {
        handleFailure("Invalid username or password.");
      } else {
        handleFailure(err?.message || "Sign in failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e) {
    e?.preventDefault?.();
    if (otpLoading || !otpComplete) return;
    setOtpLoading(true);
    setError("");
    try {
      const res = await authApi.verifyOtp(sessionToken, otpValue);
      onLoginSuccess(res?.user ?? res);
    } catch (err) {
      if (err?.status === 429) {
        const retry = Number(err?.data?.retry_after) || 30;
        setResendCooldown(retry);
        setError(
          `Too many verification attempts. Try again in ${formatCountdown(retry)}.`
        );
      } else if (err?.status === 401 || err?.status === 403) {
        setError("That code is incorrect or has expired. Try again.");
        setOtpDigits(Array(OTP_LENGTH).fill(""));
        otpRefs.current[0]?.focus();
      } else {
        setError(err?.message || "Verification failed. Please try again.");
      }
    } finally {
      setOtpLoading(false);
    }
  }

  async function handleResendOtp() {
    if (resending || resendCooldown > 0) return;
    setResending(true);
    setError("");
    try {
      await authApi.resendOtp(sessionToken);
      setResendCooldown(OTP_RESEND_COOLDOWN_S);
      setOtpDigits(Array(OTP_LENGTH).fill(""));
      otpRefs.current[0]?.focus();
    } catch (err) {
      if (err?.status === 429) {
        const retry = Number(err?.data?.retry_after) || 30;
        setResendCooldown(retry);
      } else {
        setError(err?.message || "Could not resend the code. Please try again.");
      }
    } finally {
      setResending(false);
    }
  }

  function handleBackToCredentials() {
    setPhase("credentials");
    setSessionToken("");
    setOtpDigits(Array(OTP_LENGTH).fill(""));
    setError("");
    setResendCooldown(0);
  }

  function handleOtpChange(idx, raw) {
    const char = String(raw || "").replace(/\D/g, "").slice(-1);
    const next = [...otpDigits];
    next[idx] = char;
    setOtpDigits(next);
    if (char && idx < OTP_LENGTH - 1) {
      otpRefs.current[idx + 1]?.focus();
    }
    if (char && idx === OTP_LENGTH - 1 && next.every((d) => d)) {
      setTimeout(() => handleVerifyOtp(), 50);
    }
  }

  function handleOtpKeyDown(idx, e) {
    if (e.key === "Backspace" && !otpDigits[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
      const next = [...otpDigits];
      next[idx - 1] = "";
      setOtpDigits(next);
    } else if (e.key === "ArrowLeft" && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    } else if (e.key === "ArrowRight" && idx < OTP_LENGTH - 1) {
      otpRefs.current[idx + 1]?.focus();
    }
  }

  function handleOtpPaste(e) {
    const pasted = String(e.clipboardData?.getData("text") || "")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);
    if (!pasted) return;
    e.preventDefault();
    const next = Array(OTP_LENGTH).fill("");
    for (let i = 0; i < pasted.length; i += 1) next[i] = pasted[i];
    setOtpDigits(next);
    const target = Math.min(pasted.length, OTP_LENGTH - 1);
    otpRefs.current[target]?.focus();
    if (pasted.length === OTP_LENGTH) {
      setTimeout(() => handleVerifyOtp(), 50);
    }
  }

  return (
    <div className="gk-login-screen">
      {/* Full screen background video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="gk-login-bg-video"
        src={loginVideo}
      />
      
      <div className="gk-login-overlay" aria-hidden="true" />

      {/* Theme toggle without any extra layout wrapper */}
      <div className="gk-login-topbar">
        <ThemeToggle />
      </div>

      {/* Main Card */}
      <div className="gk-login-card-wrap">
        <form
          onSubmit={phase === "otp" ? handleVerifyOtp : handleSubmit}
          className="gk-login-card"
          aria-labelledby="gk-login-title"
        >
          <div className="gk-login-logo-row">
            <img src={logo} alt="GistyKitchen logo" className="gk-login-logo" />
          </div>

          <h1 id="gk-login-title" className="sr-only">
            {phase === "otp" ? "Verify code" : "Sign in"}
          </h1>

          {phase === "otp" && (
            <p className="gk-login-otp-hint" role="status" aria-live="polite">
              Code sent to {maskedContact}
            </p>
          )}

          {error && (
            <div role="alert" aria-live="assertive" className="gk-login-error">
              {error}
            </div>
          )}

          {phase === "credentials" ? (
            <>
              <label className="gk-login-label">
                <span className="gk-login-label-text">Username</span>
                <input
                  ref={usernameRef}
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyUp={detectCaps}
                  onKeyDown={detectCaps}
                  required
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  disabled={locked || loading}
                  className="gk-login-input"
                />
              </label>

              <label className="gk-login-label">
                <span className="gk-login-label-text">Password</span>
                <div className="gk-login-password-wrap">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyUp={detectCaps}
                    onKeyDown={detectCaps}
                    required
                    autoComplete="current-password"
                    disabled={locked || loading}
                    className="gk-login-input gk-login-password-input"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="gk-login-eye"
                  >
                    {showPassword ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="h-4 w-4"
                      >
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="h-4 w-4"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </label>

              {capsLock && (
                <div className="gk-login-warning" role="status">
                  Caps Lock is on.
                </div>
              )}

              <button
                type="submit"
                disabled={loading || locked}
                className="gk-btn gk-btn-red gk-login-submit"
              >
                {locked
                  ? `Locked · ${formatCountdown(lockoutLeft)}`
                  : loading
                  ? "Signing in…"
                  : "Sign In"}
              </button>
            </>
          ) : (
            <>
              <div className="gk-otp-row" onPaste={handleOtpPaste}>
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => (otpRefs.current[idx] = el)}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    aria-label={`Digit ${idx + 1} of ${OTP_LENGTH}`}
                    className="gk-otp-input"
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={otpLoading || !otpComplete}
                className="gk-btn gk-btn-red gk-login-submit"
              >
                {otpLoading ? "Verifying…" : "Verify & Sign In"}
              </button>

              <div className="gk-login-row">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resending || resendCooldown > 0}
                  className="gk-login-link"
                >
                  {resendCooldown > 0
                    ? `Resend in ${formatCountdown(resendCooldown)}`
                    : resending
                    ? "Sending…"
                    : "Resend code"}
                </button>
                <button
                  type="button"
                  onClick={handleBackToCredentials}
                  className="gk-login-link gk-login-link-muted"
                >
                  ← Back
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}