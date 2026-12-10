import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { usePageTitle } from "../hooks/usePageTitle";
import { useDarkMode } from "../hooks/useDarkMode";
import {
  VerbWordmark,
  PosterLoopCurves,
  CodeBubble,
  BracesBubble,
  TypographyTile,
  PeriwinkleSplash,
} from "../components/CartoonElements";

export default function Register() {
  usePageTitle('Create account');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isDark, setIsDark] = useDarkMode();
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(name, email, password);
      toast.success('Welcome to Verb!');
      navigate('/projects');
    } catch (err) {
      const msg = err.response?.data?.message
        || (typeof err.response?.data === 'string' && err.response.data.trim())
        || (err.response?.status ? `Registration failed (HTTP ${err.response.status})` : 'Registration failed (network error)');
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3EFE0] dark:bg-[#0B0B0D] text-[var(--text)] flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Top minimal actions */}
      <div className="fixed top-4 left-6 right-6 flex items-center justify-between z-20">
        <Link to="/" className="hover:opacity-80 transition-opacity">
          <VerbWordmark />
        </Link>
        <button
          onClick={() => setIsDark(prev => !prev)}
          className="w-9 h-9 rounded-full border-[1.5px] border-black/15 dark:border-white/20 bg-[var(--surface)] flex items-center justify-center text-xs hover:border-[#5B5CE6] transition-colors"
          aria-label="Toggle theme"
        >
          {isDark ? '☀️' : '🌙'}
        </button>
      </div>

      {/* Main Poster Register Card */}
      <div className="relative w-full max-w-md z-10">
        <div className="hidden sm:block absolute -left-14 top-10 z-20 -rotate-6">
          <TypographyTile />
        </div>
        <div className="hidden sm:block absolute -right-14 -top-6 z-20 rotate-6">
          <CodeBubble label="{}" className="scale-90" />
        </div>
        <div className="hidden sm:block absolute -right-12 bottom-6 z-20">
          <PeriwinkleSplash size={64} />
        </div>
        <div className="hidden sm:block absolute -left-12 bottom-10 z-20">
          <BracesBubble label="</>" className="scale-75" />
        </div>

        <div className="poster-card bg-[#121213] text-white rounded-3xl p-7 sm:p-8 relative overflow-hidden">
          <PosterLoopCurves className="absolute inset-0 w-full h-full" />

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full border border-white/80" />
                <span className="w-2.5 h-2.5 rounded-full border border-white/80" />
                <span className="w-2.5 h-2.5 rounded-full border border-white/80" />
              </div>
              <span className="px-3 py-0.5 rounded-full border border-[#F49AC1] text-[#F49AC1] font-mono text-[10px] font-bold uppercase">
                Free Tier
              </span>
            </div>

            <div className="mb-6">
              <span className="inline-block px-3 py-0.5 rounded-full bg-[#E2F474] text-[#121213] text-[10px] font-mono font-bold uppercase tracking-wider mb-3">
                Join Verb Studio
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Create your account
              </h1>
              <p className="text-xs text-zinc-400 mt-1.5">
                Already have an account?{' '}
                <Link to="/login" className="text-[#5B5CE6] font-semibold hover:underline">
                  Sign in
                </Link>
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  placeholder="Ada Lovelace"
                  className="w-full px-4 py-2.5 text-sm bg-[#1A1A1F] border-[1.5px] border-white/20 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#5B5CE6] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Email address</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  placeholder="you@company.com"
                  className="w-full px-4 py-2.5 text-sm bg-[#1A1A1F] border-[1.5px] border-white/20 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#5B5CE6] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 text-sm bg-[#1A1A1F] border-[1.5px] border-white/20 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#5B5CE6] transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#5B5CE6] hover:bg-[#4B4CD4] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider rounded-full transition-colors flex items-center justify-center gap-2 mt-2"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  'Create Account →'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
