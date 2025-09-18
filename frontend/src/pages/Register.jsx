import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/api";
import { storeToken } from "../utils/auth";

// Register page — dark/light ready

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirm: "",
    accept: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const onChange = (e) => {
    const { name, type, value, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const strength = useMemo(() => {
    const p = form.password || "";
    let score = 0;
    if (p.length >= 6) score++;
    if (p.length >= 10) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score; // 0..5
  }, [form.password]);

  const strengthLabel = ["Too weak", "Weak", "Okay", "Good", "Strong", "Very strong"][strength] || "";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.accept) {
      setError("Please accept terms to continue.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: form.name,
        username: form.username || form.name,
        email: form.email,
        password: form.password,
        password_confirmation: form.confirm,
        passwordConfirm: form.confirm,
      };

      const res = await api.post("/register", payload, {
        headers: { "Content-Type": "application/json", Accept: "application/json" },
      });

      const token =
        res.data?.token ||
        res.data?.access_token ||
        res.data?.jwt ||
        res.data?.key ||
        (res.headers?.authorization?.startsWith("Bearer ")
          ? res.headers.authorization.split(" ")[1]
          : undefined);

  if (token) storeToken(token);
  navigate("/");
    } catch (err) {
      const data = err?.response?.data;
      const fieldErrors =
        (data && typeof data === "object" && (data.message || data.detail)) ||
        (data?.errors && Object.values(data.errors).flat().join(" "));
      setError(fieldErrors || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
  <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-white text-gray-900 dark:bg-black dark:text-gray-100 px-2 xs:px-4">
      {/* Animated background blobs (theme aware) */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-red-500/30 dark:bg-red-700/30 blur-3xl animate-float-slow" />
        <div className="absolute top-1/2 -right-24 h-96 w-96 rounded-full bg-fuchsia-500/25 dark:bg-fuchsia-600/25 blur-3xl animate-float" />
        <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-indigo-500/20 dark:bg-indigo-700/18 blur-3xl animate-float-delay" />
        <div className="absolute inset-0 bg-[radial-gradient(1200px_600px_at_50%_-10%,rgba(0,0,0,0.04),transparent)] dark:bg-[radial-gradient(1200px_600px_at_50%_-10%,rgba(255,255,255,0.02),transparent)]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <div className="relative rounded-2xl border border-gray-200/8 dark:border-white/10 bg-gray-50/60 dark:bg-black/60 backdrop-blur-xl shadow-2xl p-4 xs:p-6 sm:p-8">
          {/* Branding */}
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="mb-8 text-center">
            <div className="mx-auto mb-3 h-12 w-12 grid place-items-center rounded-xl bg-transparent shadow-lg">
              <img src="/logo.png" alt="Logo" className="h-12 w-12 object-contain" />
            </div>
            <h1 className="text-2xl xs:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">Create account</h1>
            <p className="mt-1 text-xs xs:text-sm text-gray-600 dark:text-gray-300">Join RedPill and start your movie journey.</p>
          </motion.div>

          {/* Error banner */}
          <AnimatePresence initial={false}>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mb-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-red-700"
                role="alert"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 mt-0.5" aria-hidden>
                  <path fill="currentColor" d="M11 7h2v6h-2zm0 8h2v2h-2z" />
                </svg>
                <p className="text-sm">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 xs:space-y-5">
            {/* Name */}
            <div className="space-y-1">
              <label htmlFor="name" className="block text-sm text-gray-700 dark:text-gray-300">Name</label>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={onChange}
                required
                placeholder="Enter your full name"
                className="w-full rounded-lg border border-gray-200/10 bg-white/5 dark:bg-black/50 px-3 xs:px-4 py-3 text-gray-900 dark:text-gray-100 outline-none focus:border-red-500/60 focus:bg-white/10 dark:focus:bg-black/40 text-sm xs:text-base"
                autoComplete="name"
              />
            </div>

            {/* Username */}
            <div className="space-y-1">
              <label htmlFor="username" className="block text-sm text-gray-700 dark:text-gray-300">Username (optional)</label>
              <input
                id="username"
                name="username"
                type="text"
                value={form.username}
                onChange={onChange}
                placeholder="Choose a username"
                className="w-full rounded-lg border border-gray-200/10 bg-white/5 dark:bg-black/50 px-3 xs:px-4 py-3 text-gray-900 dark:text-gray-100 outline-none focus:border-red-500/60 focus:bg-white/10 dark:focus:bg-black/40 text-sm xs:text-base"
                autoComplete="nickname"
              />
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label htmlFor="email" className="block text-sm text-gray-700 dark:text-gray-300">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={onChange}
                required
                placeholder="you@example.com"
                className="w-full rounded-lg border border-gray-200/10 bg-white/5 dark:bg-black/50 px-3 xs:px-4 py-3 text-gray-900 dark:text-gray-100 outline-none focus:border-red-500/60 focus:bg-white/10 dark:focus:bg-black/40 text-sm xs:text-base"
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label htmlFor="password" className="block text-sm text-gray-700 dark:text-gray-300">Password</label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={onChange}
                  required
                  placeholder="Create a password"
                  className="w-full rounded-lg border border-gray-200/10 bg-white/5 dark:bg-black/50 px-3 xs:px-4 py-3 pr-11 text-gray-900 dark:text-gray-100 outline-none focus:border-red-500/60 focus:bg-white/10 dark:focus:bg-black/40 text-sm xs:text-base"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-100"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
                      <path fill="currentColor" d="M12 6a9.77 9.77 0 0 1 9 6 9.77 9.77 0 0 1-9 6 9.77 9.77 0 0 1-9-6 9.77 9.77 0 0 1 9-6m0 2a4 4 0 1 0 4 4a4 4 0 0 0-4-4m0 10a11.77 11.77 0 0 0 10.5-6A11.77 11.77 0 0 0 12 6A11.77 11.77 0 0 0 1.5 12A11.77 11.77 0 0 0 12 18Z"/>
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
                      <path fill="currentColor" d="M2 5.27L3.28 4L20 20.72L18.73 22l-3.05-3.05A11.6 11.6 0 0 1 12 19C6.73 19 2.35 15.64 1 12c.47-1.19 1.32-2.5 2.45-3.71L2 5.27M12 6a11.6 11.6 0 0 1 6.09 1.76L15.5 10.35A4 4 0 0 0 9.65 6.5L8.11 4.96A11.3 11.3 0 0 1 12 6m0 4a2 2 0 0 1 2 2c0 .42-.13.81-.35 1.13l-2.78-2.78c.32-.22.71-.35 1.13-.35M12 17c1.27 0 2.45-.25 3.53-.69l-1.63-1.63c-.56.21-1.16.32-1.8.32a4 4 0 0 1-4-4c0-.64.11-1.24.32-1.8L5.8 7.47A11.84 11.84 0 0 0 1 12c1.35 3.64 5.73 7 11 7Z"/>
                    </svg>
                  )}
                </button>
              </div>

              {/* Strength meter */}
              <div className="mt-2">
                <div className="h-2 w-full rounded-full bg-gray-200/10 dark:bg-white/10 overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-red-500 via-amber-400 to-emerald-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${(strength / 5) * 100}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400">
                  <span>{strengthLabel}</span>
                  <span>Use 10+ chars, numbers & symbols</span>
                </div>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-1">
              <label htmlFor="confirm" className="block text-sm text-gray-700 dark:text-gray-300">Confirm Password</label>
              <div className="relative">
                <input
                  id="confirm"
                  name="confirm"
                  type={showConfirm ? "text" : "password"}
                  value={form.confirm}
                  onChange={onChange}
                  required
                  placeholder="Re-type your password"
                  className="w-full rounded-lg border border-gray-200/10 bg-white/5 dark:bg-black/50 px-3 xs:px-4 py-3 pr-11 text-gray-900 dark:text-gray-100 outline-none focus:border-red-500/60 focus:bg-white/10 dark:focus:bg-black/40 text-sm xs:text-base"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-100"
                  aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                >
                  {showConfirm ? (
                    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
                      <path fill="currentColor" d="M12 6a9.77 9.77 0 0 1 9 6 9.77 9.77 0 0 1-9 6 9.77 9.77 0 0 1-9-6 9.77 9.77 0 0 1 9-6m0 2a4 4 0 1 0 4 4a4 4 0 0 0-4-4m0 10a11.77 11.77 0 0 0 10.5-6A11.77 11.77 0 0 0 12 6A11.77 11.77 0 0 0 1.5 12A11.77 11.77 0 0 0 12 18Z"/>
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
                      <path fill="currentColor" d="M2 5.27L3.28 4L20 20.72L18.73 22l-3.05-3.05A11.6 11.6 0 0 1 12 19C6.73 19 2.35 15.64 1 12c.47-1.19 1.32-2.5 2.45-3.71L2 5.27M12 6a11.6 11.6 0 0 1 6.09 1.76L15.5 10.35A4 4 0 0 0 9.65 6.5L8.11 4.96A11.3 11.3 0 0 1 12 6m0 4a2 2 0 0 1 2 2c0 .42-.13.81-.35 1.13l-2.78-2.78c.32-.22.71-.35 1.13-.35M12 17c1.27 0 2.45-.25 3.53-.69l-1.63-1.63c-.56.21-1.16.32-1.8.32a4 4 0 0 1-4-4c0-.64.11-1.24.32-1.8L5.8 7.47A11.84 11.84 0 0 0 1 12c1.35 3.64 5.73 7 11 7Z"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Terms */}
            <label className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                name="accept"
                checked={form.accept}
                onChange={onChange}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 bg-white/50 text-red-500 focus:ring-red-400 dark:border-gray-600"
              />
              <span>
                I agree to the <button type="button" className="text-red-600 dark:text-red-300 hover:underline">Terms</button> and <button type="button" className="text-red-600 dark:text-red-300 hover:underline">Privacy Policy</button>.
              </span>
            </label>

            {/* Submit */}
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.01 }}
              whileTap={{ scale: loading ? 1 : 0.99 }}
              className="group relative w-full overflow-hidden rounded-lg bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700 py-3 font-semibold text-white shadow-lg focus:outline-none focus:ring-2 focus:ring-red-400 disabled:opacity-70"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {loading && (
                  <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" aria-hidden>
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" opacity="0.25" />
                    <path d="M4 12a8 8 0 0 1 8-8" stroke="currentColor" strokeWidth="4" fill="none" />
                  </svg>
                )}
                {loading ? "Creating…" : "Register"}
              </span>
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-white/0 via-white/20 to-white/0 transition-transform duration-700 group-hover:translate-x-0" />
            </motion.button>

            {/* Secondary action */}
            <div className="text-xs xs:text-sm text-center text-gray-600 dark:text-gray-300">
              Already have an account?{" "}
              <button type="button" onClick={() => navigate("/login")} className="text-red-600 dark:text-red-300 hover:underline">
                Login
              </button>
            </div>
          </form>
        </div>

  <p className="mt-6 text-center text-xs text-gray-500 dark:text-gray-400 px-2">By creating an account you agree to our Terms & Privacy Policy.</p>
      </motion.div>

      {/* Local styles for background float animations */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) translateX(0); }
          50% { transform: translateY(-10px) translateX(6px); }
        }
        .animate-float { animation: float 9s ease-in-out infinite; }
        .animate-float-slow { animation: float 14s ease-in-out infinite; }
        .animate-float-delay { animation: float 11s ease-in-out infinite 1s; }
      `}</style>
    </div>
  );
}
