import { useState } from 'react';
import { roles, workContexts } from '@/data/roles';
import type { RoleId, WorkContext } from '@/types/clinical';

interface Props {
  onStart: (roleId: RoleId, workContext: WorkContext) => void;
  initialRole?: RoleId;
  initialContext?: WorkContext;
}

export default function ProfileSelection({ onStart, initialRole = 'medico', initialContext = 'urgencias_hosp' }: Props) {
  const [selectedRole, setSelectedRole] = useState<RoleId>(initialRole);
  const [selectedContext, setSelectedContext] = useState<WorkContext>(initialContext);

  const role = roles.find(r => r.id === selectedRole);
  const compatibleContexts = workContexts.filter(c => c.allowedRoles.includes(selectedRole));

  // If current context not compatible with new role, pick first compatible
  const handleRoleChange = (roleId: RoleId) => {
    setSelectedRole(roleId);
    const compatible = workContexts.filter(c => c.allowedRoles.includes(roleId));
    if (!compatible.find(c => c.id === selectedContext)) {
      setSelectedContext(compatible[0]?.id ?? 'urgencias_hosp');
    }
  };

  return (
    <div className="min-h-screen bg-[#060b14] flex items-center justify-center p-6"
         style={{ fontFamily: '"JetBrains Mono", monospace' }}>
      {/* Background grid */}
      <div className="absolute inset-0 opacity-5"
           style={{ backgroundImage: 'linear-gradient(#00ff88 1px, transparent 1px), linear-gradient(90deg, #00ff88 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      <div className="relative z-10 w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="text-6xl mb-3">🏥</div>
          <h1 className="text-4xl font-bold text-white tracking-widest mb-1">CLINICAL SIMULATOR</h1>
          <p className="text-[#00ff88] text-sm tracking-[0.3em] uppercase">Selección de perfil profesional</p>
          <div className="mt-3 h-px bg-gradient-to-r from-transparent via-[#00ff88] to-transparent opacity-40" />
        </div>

        {/* Role selection */}
        <div className="mb-8">
          <h2 className="text-xs text-[#00ff88] tracking-[0.25em] uppercase mb-4 flex items-center gap-2">
            <span className="h-px flex-1 bg-[#00ff88] opacity-30" />
            Perfil Profesional
            <span className="h-px flex-1 bg-[#00ff88] opacity-30" />
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {roles.map(r => (
              <button
                key={r.id}
                onClick={() => handleRoleChange(r.id as RoleId)}
                className={`
                  relative p-4 rounded-xl border-2 text-left transition-all duration-200
                  ${selectedRole === r.id
                    ? 'border-current shadow-lg bg-white/5 scale-[1.02]'
                    : 'border-white/10 hover:border-white/30 hover:bg-white/3'
                  }
                `}
                style={{ borderColor: selectedRole === r.id ? r.color : undefined, color: r.color }}
              >
                {selectedRole === r.id && (
                  <div className="absolute top-2 right-2 w-2 h-2 rounded-full animate-pulse"
                       style={{ backgroundColor: r.color }} />
                )}
                <div className="text-3xl mb-2">{r.emoji}</div>
                <div className="text-sm font-bold text-white mb-1">{r.name}</div>
                <div className="text-[10px] opacity-60 leading-tight">{r.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Context selection */}
        <div className="mb-8">
          <h2 className="text-xs text-[#00ff88] tracking-[0.25em] uppercase mb-4 flex items-center gap-2">
            <span className="h-px flex-1 bg-[#00ff88] opacity-30" />
            Área de Trabajo
            <span className="h-px flex-1 bg-[#00ff88] opacity-30" />
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {compatibleContexts.map(ctx => (
              <button
                key={ctx.id}
                onClick={() => setSelectedContext(ctx.id)}
                className={`
                  relative p-4 rounded-xl border-2 text-left transition-all duration-200
                  ${selectedContext === ctx.id
                    ? 'border-current shadow-lg bg-white/5 scale-[1.02]'
                    : 'border-white/10 hover:border-white/30 hover:bg-white/3'
                  }
                `}
                style={{ borderColor: selectedContext === ctx.id ? ctx.color : undefined, color: ctx.color }}
              >
                {selectedContext === ctx.id && (
                  <div className="absolute top-2 right-2 w-2 h-2 rounded-full animate-pulse"
                       style={{ backgroundColor: ctx.color }} />
                )}
                <div className="text-2xl mb-2">{ctx.emoji}</div>
                <div className="text-sm font-bold text-white mb-1">{ctx.name}</div>
                <div className="text-[10px] opacity-60 leading-tight">{ctx.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Summary + Start */}
        <div className="flex items-center gap-6 p-5 rounded-2xl border border-white/10 bg-white/3 backdrop-blur">
          <div className="text-4xl">{role?.emoji}</div>
          <div className="flex-1">
            <div className="text-white font-bold text-lg">{role?.name}</div>
            <div className="text-white/50 text-xs mt-0.5">
              {workContexts.find(c => c.id === selectedContext)?.name}
            </div>
          </div>
          <button
            onClick={() => onStart(selectedRole, selectedContext)}
            className="px-8 py-3 rounded-xl font-bold text-sm tracking-widest uppercase text-black transition-all duration-200 hover:scale-105 hover:shadow-xl active:scale-95"
            style={{
              backgroundColor: role?.color ?? '#00ff88',
              boxShadow: `0 0 24px ${role?.color ?? '#00ff88'}55`,
            }}
          >
            Iniciar Simulación ▶
          </button>
        </div>
      </div>
    </div>
  );
}
