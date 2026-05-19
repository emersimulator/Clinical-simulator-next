import ECGWaveform from './ECGWaveform';
import type { EcgRhythm, LeadView } from '@/types/clinical';

interface Props {
  rhythm: EcgRhythm;
  hr: number;
  leadView: LeadView;
  color?: string;
}

// Lead layout for 4-lead view: I, II, III, aVF + rhythm strip
const FOUR_LEADS = ['I', 'II', 'III', 'aVF'] as const;

// Standard 12-lead layout: 4 columns × 3 rows
const TWELVE_LEADS = [
  ['I',   'aVR', 'V1', 'V4'],
  ['II',  'aVL', 'V2', 'V5'],
  ['III', 'aVF', 'V3', 'V6'],
] as const;

export default function MultiLeadECG({ rhythm, hr, leadView, color = '#00ff88' }: Props) {
  if (leadView === 'rhythm') {
    return (
      <div className="w-full h-full">
        <ECGWaveform rhythm={rhythm} hr={hr} color={color} width={1200} height={200} lead="II" />
      </div>
    );
  }

  if (leadView === 'four') {
    return (
      <div className="w-full h-full flex flex-col gap-1">
        {/* 2×2 grid of leads */}
        <div className="grid grid-cols-2 gap-1 flex-1">
          {FOUR_LEADS.map(lead => (
            <div key={lead} className="relative bg-[#060b14] rounded border border-[#1a2a1a]">
              <span className="absolute top-1 left-2 text-[10px] font-mono font-bold z-10" style={{ color }}>
                {lead}
              </span>
              <ECGWaveform rhythm={rhythm} hr={hr} color={color} width={600} height={90} lead={lead} />
            </div>
          ))}
        </div>
        {/* Rhythm strip */}
        <div className="relative bg-[#060b14] rounded border border-[#1a2a1a]" style={{ height: 60 }}>
          <span className="absolute top-1 left-2 text-[10px] font-mono font-bold z-10" style={{ color }}>
            II — TIRA DE RITMO
          </span>
          <ECGWaveform rhythm={rhythm} hr={hr} color={color} width={1200} height={60} lead="II" />
        </div>
      </div>
    );
  }

  // 12-lead view
  return (
    <div className="w-full h-full flex flex-col gap-0.5">
      {/* 3 rows × 4 columns */}
      {TWELVE_LEADS.map((row, ri) => (
        <div key={ri} className="grid grid-cols-4 gap-0.5 flex-1">
          {row.map(lead => (
            <div key={lead} className="relative bg-[#060b14] rounded border border-[#1a2a1a]">
              <span className="absolute top-0.5 left-1.5 text-[9px] font-mono font-bold z-10" style={{ color }}>
                {lead}
              </span>
              <ECGWaveform rhythm={rhythm} hr={hr} color={color} width={300} height={70} lead={lead} />
            </div>
          ))}
        </div>
      ))}
      {/* Rhythm strip */}
      <div className="relative bg-[#060b14] rounded border border-[#1a2a1a]" style={{ height: 52 }}>
        <span className="absolute top-0.5 left-1.5 text-[9px] font-mono font-bold z-10" style={{ color }}>
          II — TIRA DE RITMO
        </span>
        <ECGWaveform rhythm={rhythm} hr={hr} color={color} width={1200} height={52} lead="II" />
      </div>
    </div>
  );
}
