import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/api";

export default function ForgotPassword() {
  const [step, setStep] = useState("email"); // email -> otp -> reset
  const [email, setEmail] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [serverOtp, setServerOtp] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const [pw, setPw] = useState("");
    const navigate = useNavigate();
  const [confirm, setConfirm] = useState("");
  const [updating, setUpdating] = useState(false);

  const strength = useMemo(() => {
    const p = pw || "";
    let score = 0;
    if (p.length >= 6) score++;
    if (p.length >= 10) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  }, [pw]);

  const strengthLabel = ["Too weak","Weak","Okay","Good","Strong","Very strong"][strength] || "";

  const sendOtp = async () => {
    setError("");
    setInfo("");
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email.");
      return;
    }
    setSending(true);
    try {
      // Send OTP using Laravel API
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (data?.ok) {
        setServerOtp(data.otp ?? null); // dev only; remove in prod
        setInfo(`OTP sent to ${data.email || email}`);
        setStep("otp");
      } else {
        setError(data?.message || "Failed to send OTP.");
      }
    } catch (e) {
      setError("Network error while sending OTP.");
    } finally {
      setSending(false);
    }
  };

  const verifyOtp = () => {
    setError("");
    if (!otpInput || otpInput.length < 4) {
      setError("Enter the OTP sent to your email.");
      return;
    }
    // Client-side compare (dev). In prod, verify on server.
    if (serverOtp && String(otpInput).trim() !== String(serverOtp)) {
      setError("Invalid OTP.");
      return;
    }
    setStep("reset");
  };

  const updatePassword = async () => {
    setError("");
    setInfo("");

    if (pw.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (pw !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setUpdating(true);
    try {
      const payload = { email, password: pw, password_confirmation: confirm, otp: otpInput };
      const res = await api.post("/password/reset-with-email", payload, {
        headers: { "Content-Type": "application/json", Accept: "application/json" },
      });
      if (res.data?.ok) {
          // If backend returned a token, store it for authenticated routes
          try {
            const token = res.data.token;
            const userId = res.data.userId;
            if (token) {
              const { storeToken, storeUserId } = await import('../utils/auth');
              storeToken(token);
              if (userId) storeUserId(userId);
            }
          } catch (err) {
            // ignore storage errors
          }

          navigate("/dashboard", { state: { success: "Password changed successfully. You are now logged in." } });
      } else {
        setError(res.data?.message || "Failed to update password.");
      }
    } catch (e) {
      const msg = e?.response?.data?.message || "Failed to update password.";
      setError(msg);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-white text-gray-900 dark:bg-black dark:text-gray-100">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-red-500/30 dark:bg-red-700/30 blur-3xl animate-float-slow" />
        <div className="absolute top-1/2 -right-24 h-96 w-96 rounded-full bg-fuchsia-500/25 dark:bg-fuchsia-600/25 blur-3xl animate-float" />
        <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-indigo-500/20 dark:bg-indigo-700/18 blur-3xl animate-float-delay" />
        <div className="absolute inset-0 bg-[radial-gradient(1200px_600px_at_50%_-10%,rgba(0,0,0,0.04),transparent)] dark:bg-[radial-gradient(1200px_600px_at_50%_-10%,rgba(255,255,255,0.02),transparent)]" />
      </div>

      <motion.div initial={{ opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.5, ease: "easeOut" }} className="w-full max-w-md">
        <div className="relative rounded-2xl border border-gray-200/8 dark:border-white/10 bg-gray-50/60 dark:bg-black/60 backdrop-blur-xl shadow-2xl p-8">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="mb-8 text-center">
            <h1 className="text-2xl font-extrabold tracking-tight">Forgot Password</h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">Reset your password using the OTP sent to your email.</p>
          </motion.div>

          <AnimatePresence initial={false}>
            {error && (
              <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-red-700" role="alert">
                {error}
              </motion.div>
            )}
            {info && (
              <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-emerald-700" role="status">
                {info}
              </motion.div>
            )}
          </AnimatePresence>

          {step === "email" && (
            <div className="space-y-5">
              <div className="space-y-1">
                <label htmlFor="email" className="block text-sm">Email</label>
                <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-lg border border-gray-200/10 bg-white/5 dark:bg-black/50 px-4 py-3 text-gray-900 dark:text-gray-100 outline-none focus:border-red-500/60 focus:bg-white/10 dark:focus:bg-black/40" />
              </div>
              <button onClick={sendOtp} disabled={sending} className="w-full rounded-lg bg-red-600 hover:bg-red-700 py-3 font-semibold text-white disabled:opacity-70">{sending ? "Sending..." : "Send Mail"}</button>
            </div>
          )}

          {step === "otp" && (
            <div className="space-y-5">
              <div className="space-y-1">
                <label htmlFor="otp" className="block text-sm">Enter your OTP here</label>
                <input id="otp" type="text" value={otpInput} onChange={(e) => setOtpInput(e.target.value)} placeholder="6-digit code" className="w-full rounded-lg border border-gray-200/10 bg-white/5 dark:bg-black/50 px-4 py-3 text-gray-900 dark:text-gray-100 outline-none focus:border-red-500/60 focus:bg-white/10 dark:focus:bg-black/40" />
              </div>
              <button onClick={verifyOtp} className="w-full rounded-lg bg-red-600 hover:bg-red-700 py-3 font-semibold text-white">Verify OTP</button>
            </div>
          )}

          {step === "reset" && (
            <div className="space-y-5">
              <div className="space-y-1">
                <label htmlFor="pw" className="block text-sm">New Password</label>
                <input id="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Create a password" className="w-full rounded-lg border border-gray-200/10 bg-white/5 dark:bg-black/50 px-4 py-3 text-gray-900 dark:text-gray-100 outline-none focus:border-red-500/60 focus:bg-white/10 dark:focus:bg-black/40" />
                <div className="mt-2">
                  <div className="h-2 w-full rounded-full bg-gray-200/10 dark:bg-white/10 overflow-hidden">
                    <motion.div className="h-full bg-gradient-to-r from-red-500 via-amber-400 to-emerald-400" initial={{ width: 0 }} animate={{ width: `${(strength / 5) * 100}%` }} transition={{ duration: 0.5 }} />
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400">
                    <span>{strengthLabel}</span>
                    <span>Use 10+ chars, numbers & symbols</span>
                  </div>
                </div>
              </div>
              <div className="space-y-1">
                <label htmlFor="confirm" className="block text-sm">Confirm Password</label>
                <input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Re-type your password" className="w-full rounded-lg border border-gray-200/10 bg-white/5 dark:bg-black/50 px-4 py-3 text-gray-900 dark:text-gray-100 outline-none focus:border-red-500/60 focus:bg-white/10 dark:focus:bg-black/40" />
              </div>
              <button onClick={updatePassword} disabled={updating} className="w-full rounded-lg bg-red-600 hover:bg-red-700 py-3 font-semibold text-white disabled:opacity-70">{updating ? "Updating..." : "Update Password"}</button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
