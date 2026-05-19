'use client';

import React, { useEffect, useRef, useState } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

// ── ECG shape ──────────────────────────────────────────────────────────────
function ecgY(phase: number): number {
  if (phase < 0.05) return 0;
  if (phase < 0.15) return 0.18 * Math.sin(((phase - 0.05) / 0.10) * Math.PI);
  if (phase < 0.22) return 0;
  if (phase < 0.25) return -0.12 * Math.sin(((phase - 0.22) / 0.03) * Math.PI);
  if (phase < 0.27) return (phase - 0.25) / 0.02;
  if (phase < 0.30) return 1 - (phase - 0.27) / 0.03;
  if (phase < 0.33) return -0.22 * Math.sin(((phase - 0.30) / 0.03) * Math.PI);
  if (phase < 0.42) return 0;
  if (phase < 0.62) return 0.28 * Math.sin(((phase - 0.42) / 0.20) * Math.PI);
  return 0;
}

function ECGBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let offset = 0;
    let animId: number;

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = 'rgba(0,255,136,0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }
      const period = 220;
      const amplitude = 38;
      const numRows = Math.ceil(canvas.height / 110) + 1;
      for (let row = 0; row < numRows; row++) {
        const centerY = 55 + row * 110;
        const opacity = 0.05 + (row % 3) * 0.015;
        const phaseShift = (row * 0.37) * period;
        ctx.beginPath();
        ctx.strokeStyle = `rgba(0,255,136,${opacity})`;
        ctx.lineWidth = 1.2;
        ctx.shadowColor = '#00ff88';
        ctx.shadowBlur = 6;
        for (let px = 0; px < canvas.width; px++) {
          const phase = ((px + offset + phaseShift) % period) / period;
          const y = centerY - ecgY(phase) * amplitude;
          if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
        }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      offset = (offset + 1.2) % period;
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none" />;
}

function friendlyError(msg: string): string {
  if (msg.includes('Credenciales') || msg.includes('credentials') || msg.includes('CredentialsSignin'))
    return 'Email o contraseña incorrectos.';
  if (msg.includes('correo') || msg.includes('registered') || msg.includes('409'))
    return 'Este correo ya está registrado.';
  return msg || 'Ha ocurrido un error. Inténtalo de nuevo.';
}

export default function LoginPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [tab, setTab]         = useState<'login' | 'register'>('login');
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [name, setName]       = useState('');
  const [organization, setOrg] = useState('');
  const [error, setError]     = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPw, setShowPw]   = useState(false);

  useEffect(() => {
    if (status === 'authenticated' && session) router.replace('/panel');
  }, [status, session, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (tab === 'register') {
      if (!name.trim())         return setError('Introduce tu nombre completo.');
      if (!organization.trim()) return setError('Introduce el nombre de tu empresa u organización.');
      if (password !== confirmPw) return setError('Las contraseñas no coinciden.');
      if (password.length < 6)  return setError('La contraseña debe tener al menos 6 caracteres.');
    }
    setSubmitting(true);
    try {
      if (tab === 'register') {
        const res = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: name.trim(), email, password, organization: organization.trim() }),
        });
        const data = await res.json();
        if (!res.ok) { setError(friendlyError(data.error ?? '')); setSubmitting(false); return; }
      }
      const result = await signIn('credentials', { email, password, redirect: false });
      if (result?.error) { setError(friendlyError(result.error)); }
      else { router.replace('/panel'); }
    } catch {
      setError('Error de red. Comprueba tu conexión.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    'w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-[#00ff88]/60 focus:bg-black/50 transition-all';

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#030508', fontFamily: '"JetBrains Mono", monospace' }}>
        <div className="w-5 h-5 border-2 border-[#00ff88]/30 border-t-[#00ff88] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
         style={{ background: '#030508', fontFamily: '"JetBrains Mono", monospace' }}>
      <ECGBackground />
      <div className="absolute w-[600px] h-[600px] rounded-full pointer-events-none"
           style={{ background: 'radial-gradient(circle, rgba(0,255,136,0.05) 0%, transparent 70%)',
                    top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />

      <div className="relative z-10 w-full max-w-md mx-4 rounded-2xl overflow-hidden"
           style={{ background: 'rgba(6,11,20,0.85)', backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(0,255,136,0.15)',
                    boxShadow: '0 0 60px rgba(0,255,136,0.08), 0 32px 64px rgba(0,0,0,0.5)' }}>

        {/* Header */}
        <div className="px-8 pt-8 pb-6 text-center border-b border-white/5">
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="text-4xl">🏥</span>
            <div className="text-left">
              <div className="text-xl font-bold tracking-[0.25em] text-white leading-tight"
                   style={{ textShadow: '0 0 20px rgba(0,255,136,0.4)' }}>CLINICAL SIM</div>
              <div className="text-[10px] tracking-[0.35em] text-[#00ff88] leading-tight">SIMULACIÓN CLÍNICA AVANZADA</div>
            </div>
          </div>
          <p className="text-white/30 text-xs">Plataforma de formación para equipos sanitarios</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/5">
          {(['login', 'register'] as const).map(t => (
            <button key={t} onClick={() => { setTab(t); setError(''); }}
              className={`flex-1 py-3 text-xs font-bold tracking-widest uppercase transition-all border-b-2 ${
                tab === t ? 'border-[#00ff88] text-[#00ff88]' : 'border-transparent text-white/30 hover:text-white/60'}`}>
              {t === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-8 py-6 space-y-3">
          {tab === 'register' && (
            <>
              <div>
                <label className="text-[10px] text-white/40 tracking-widest uppercase block mb-1">Nombre completo</label>
                <input type="text" required value={name} onChange={e => setName(e.target.value)}
                  placeholder="Dr. María López" className={inputCls} autoComplete="name" />
              </div>
              <div>
                <label className="text-[10px] text-white/40 tracking-widest uppercase block mb-1">Empresa / Organización</label>
                <input type="text" required value={organization} onChange={e => setOrg(e.target.value)}
                  placeholder="Hospital Universitario XYZ" className={inputCls} autoComplete="organization" />
              </div>
            </>
          )}
          <div>
            <label className="text-[10px] text-white/40 tracking-widest uppercase block mb-1">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              placeholder="instructor@hospital.es" className={inputCls} autoComplete="email" />
          </div>
          <div>
            <label className="text-[10px] text-white/40 tracking-widest uppercase block mb-1">Contraseña</label>
            <div className="relative">
              <input type={showPw ? 'text' : 'password'} required value={password}
                onChange={e => setPassword(e.target.value)} placeholder="••••••••"
                className={inputCls + ' pr-10'}
                autoComplete={tab === 'login' ? 'current-password' : 'new-password'} />
              <button type="button" tabIndex={-1} onClick={() => setShowPw(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 text-sm transition-all">
                {showPw ? '🙈' : '👁'}
              </button>
            </div>
          </div>
          {tab === 'register' && (
            <div>
              <label className="text-[10px] text-white/40 tracking-widest uppercase block mb-1">Confirmar contraseña</label>
              <input type={showPw ? 'text' : 'password'} required value={confirmPw}
                onChange={e => setConfirmPw(e.target.value)} placeholder="••••••••"
                className={inputCls} autoComplete="new-password" />
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 bg-red-950/40 border border-red-800/60 rounded-lg px-3 py-2.5">
              <span className="text-red-400 text-sm shrink-0">⚠</span>
              <span className="text-red-300 text-xs leading-snug">{error}</span>
            </div>
          )}

          <button type="submit" disabled={submitting}
            className="w-full py-3 rounded-xl font-bold text-sm tracking-widest uppercase transition-all mt-2"
            style={{ background: submitting ? 'rgba(0,255,136,0.15)' : 'rgba(0,255,136,0.9)',
                     color: submitting ? 'rgba(0,255,136,0.5)' : '#030508',
                     boxShadow: submitting ? 'none' : '0 0 24px rgba(0,255,136,0.35)' }}>
            {submitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-[#00ff88]/40 border-t-[#00ff88] rounded-full animate-spin" />
                Procesando...
              </span>
            ) : (tab === 'login' ? '→ Acceder' : '→ Crear cuenta')}
          </button>
        </form>

        <div className="px-8 pb-6 text-center">
          <div className="text-[10px] text-white/15 tracking-widest">CLINICAL SIM v2.0 · Uso exclusivo profesional</div>
        </div>
      </div>
    </div>
  );
}
