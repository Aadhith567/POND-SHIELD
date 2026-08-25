import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, Loader2, Waves } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('admin@pondshield.demo');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleDemo() {
    setError('');
    setLoading(true);
    try {
      await demoLogin();
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Could not start demo session');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-paper">
      {/* Left: brand panel */}
      <div className="hidden lg:flex flex-col justify-between bg-teal-950 text-teal-50 p-12 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 30%, white 1px, transparent 1px), radial-gradient(circle at 70% 70%, white 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="relative flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-teal-600 text-white">
            <ShieldCheck size={22} />
          </div>
          <div>
            <p className="font-display text-xl font-semibold">POND-SHIELD</p>
            <p className="text-xs uppercase tracking-wider text-teal-300">Smart Water Body Protection</p>
          </div>
        </div>

        <div className="relative max-w-md">
          <h1 className="font-display text-4xl font-semibold leading-tight">
            AI + IoT monitoring for India&apos;s ponds.
          </h1>
          <p className="mt-4 text-teal-200/90 leading-relaxed">
            Continuous sensing, AI-camera vision and a correlation engine that turns
            pollution events into evidence-backed alerts, incidents and tracked
            corrective action.
          </p>
          <div className="mt-8 flex items-center gap-6 text-sm text-teal-200/80">
            <div>
              <p className="font-display text-2xl font-semibold text-white">SENSE</p>
              <p className="text-xs">→ WATCH → CORRELATE</p>
            </div>
            <Waves size={20} className="text-teal-400" />
            <div>
              <p className="font-display text-2xl font-semibold text-white">ALERT</p>
              <p className="text-xs">→ ACT → VERIFY → RECORD</p>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-teal-300/60">
          Prototype for demonstration purposes. Hardware and AI-camera detections shown are simulated unless connected.
        </p>
      </div>

      {/* Right: form */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-teal-600 text-white">
              <ShieldCheck size={18} />
            </div>
            <p className="font-display font-semibold text-ink">POND-SHIELD</p>
          </div>

          <h2 className="font-display text-2xl font-semibold text-ink">Authority Sign In</h2>
          <p className="mt-1 text-sm text-ink-faint">Access the pond monitoring dashboard.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1.5">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-lg border border-line bg-surface pl-9 pr-3 py-2.5 text-sm text-ink outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600"
                  placeholder="you@authority.gov.in"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-lg border border-line bg-surface pl-9 pr-3 py-2.5 text-sm text-ink outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <p className="text-sm text-crimson-600 bg-crimson-100 rounded-lg px-3 py-2">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 text-white font-medium py-2.5 text-sm hover:bg-teal-800 transition-colors disabled:opacity-60"
            >
              {loading && <Loader2 size={15} className="animate-spin" />}
              Login
            </button>

            <div className="relative py-1 text-center">
              <span className="text-[11px] uppercase tracking-wider text-ink-faint bg-paper px-2 relative z-10">or</span>
              <div className="absolute inset-x-0 top-1/2 border-t border-line" />
            </div>

            <button
              type="button"
              onClick={handleDemo}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-teal-600 text-teal-700 font-medium py-2.5 text-sm hover:bg-teal-50 transition-colors disabled:opacity-60"
            >
              Demo Login
            </button>
          </form>

          <p className="mt-6 text-xs text-ink-faint leading-relaxed">
            Demo credentials: <span className="data-mono">admin@pondshield.demo</span> / <span className="data-mono">admin123</span>.
            Demo Login skips authentication entirely for quick evaluation.
          </p>
        </div>
      </div>
    </div>
  );
}
