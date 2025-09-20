import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/api";
import { storeToken } from "../utils/auth";

export default function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ login: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await api.post("/login", formData);
  storeToken(response.data.token);
  navigate("/");
    } catch (err) {
      if (err?.response?.data) {
        setError(err.response.data.message || "Login failed");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
  <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-white text-gray-900 dark:bg-black dark:text-gray-100 px-2 xs:px-4">
      {/* Animated background blobs (adapt to theme) */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-red-500/30 dark:bg-red-700/30 blur-3xl animate-float-slow" />
        <div className="absolute top-1/2 -right-24 h-96 w-96 rounded-full bg-fuchsia-500/25 dark:bg-fuchsia-600/25 blur-3xl animate-float" />
        <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-indigo-500/20 dark:bg-indigo-700/18 blur-3xl animate-float-delay" />
        <div className="absolute inset-0 bg-[radial-gradient(1200px_600px_at_50%_-10%,rgba(0,0,0,0.04),transparent)] dark:bg-[radial-gradient(1200px_600px_at_50%_-10%,rgba(255,255,255,0.02),transparent)]" />
      </div>

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <div className="relative rounded-2xl border border-gray-200/8 dark:border-white/10 bg-gray-50/60 dark:bg-black/60 backdrop-blur-xl shadow-2xl p-4 xs:p-6 sm:p-8">
          {/* Branding */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="mb-8 text-center"
          >
            <div className="mx-auto mb-3 h-12 w-12 grid place-items-center rounded-xl bg-transparent shadow-lg">
              <img src="/logo.png" alt="Logo" className="h-12 w-12 object-contain" />
            </div>
            <h1 className="text-2xl xs:text-3xl font-extrabold tracking-tight">RedPill</h1>
            <p className="mt-1 text-xs xs:text-sm text-gray-600 dark:text-gray-300">Sign in to explore the world of movies 🎬</p>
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
            {/* login */}
            <div className="relative">
              <input
                id="login"
                name="login"
                type="text"
                value={formData.login}
                onChange={handleChange}
                required
                className="peer w-full rounded-lg border border-gray-200/10 bg-white/5 dark:bg-black/50 px-3 xs:px-4 py-3 text-gray-900 dark:text-gray-100 placeholder-transparent outline-none transition focus:border-red-500/60 focus:bg-white/10 dark:focus:bg-black/40 text-sm xs:text-base"
                placeholder="Email or Username"
                autoComplete="username"
              />
              <label
                htmlFor="login"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 bg-transparent px-1 text-gray-500 dark:text-gray-400 transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-base peer-focus:-top-2 peer-focus:text-xs peer-focus:text-red-500 peer-[:not(:placeholder-shown)]:-top-2 peer-[:not(:placeholder-shown)]:text-xs"
              >
                Email or Username
              </label>
            </div>

            {/* password */}
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={handleChange}
                required
                className="peer w-full rounded-lg border border-gray-200/10 bg-white/5 dark:bg-black/50 px-3 xs:px-4 py-3 pr-11 text-gray-900 dark:text-gray-100 placeholder-transparent outline-none transition focus:border-red-500/60 focus:bg-white/10 dark:focus:bg-black/40 text-sm xs:text-base"
                placeholder="Password"
                autoComplete="current-password"
              />
              <label
                htmlFor="password"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 bg-transparent px-1 text-gray-500 dark:text-gray-400 transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-base peer-focus:-top-2 peer-focus:text-xs peer-focus:text-red-500 peer-[:not(:placeholder-shown)]:-top-2 peer-[:not(:placeholder-shown)]:text-xs"
              >
                Password
              </label>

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

            {/* submit */}
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.01 }}
              whileTap={{ scale: loading ? 1 : 0.99 }}
              className="group relative w-full overflow-hidden rounded-lg bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700 py-3 font-semibold text-white shadow-lg focus:outline-none focus:ring-2 focus:ring-red-400 disabled:opacity-70 text-sm xs:text-base"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {loading && (
                  <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" aria-hidden>
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" opacity="0.25" />
                    <path d="M4 12a8 8 0 0 1 8-8" stroke="currentColor" strokeWidth="4" fill="none" />
                  </svg>
                )}
                {loading ? "Signing in..." : "Login"}
              </span>
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-white/0 via-white/20 to-white/0 transition-transform duration-700 group-hover:translate-x-0" />
            </motion.button>

            {/* secondary actions */}
            <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
              <button type="button" className="hover:underline" onClick={() => navigate("/forgot-password") }>
                Forgot password?
              </button>
              <button type="button" className="text-red-600 hover:underline" onClick={() => navigate("/register")}> 
                Create account
              </button>
            </div>
          </form>
        </div>

        {/* Fine print */}
        <p className="mt-6 text-center text-xs text-gray-500 dark:text-gray-400 px-2">
          By signing in you agree to our Terms & Privacy Policy.
        </p>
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
