export type EcgRhythm =
  | 'normal'
  | 'tachycardia'
  | 'bradycardia'
  | 'vf'
  | 'pea'
  | 'asystole'
  | 'afib'
  | 'stemi_ant'
  | 'stemi_inf'
  | 'stemi_lat'
  | 'svt'
  | 'block3rd'
  | 'flutter'
  | 'vt'
  | 'lbbb'
  | 'rbbb'
  | 'idio'
  | 'nsr_paced'
  | 'wpw'
  | 'torsades';

export type LeadView = 'rhythm' | 'four' | 'twelve';

export type PatientStateKey = 'stable' | 'deteriorating' | 'critical' | 'improving';

export type RoleId = 'tes' | 'enfermero' | 'medico' | 'usva' | 'pediatria' | 'mfr';

export type WorkContext = 'svb' | 'sva' | 'urgencias_hosp' | 'uci' | 'ped_urgencias' | 'helico';

export interface Role {
  id: RoleId;
  name: string;
  emoji: string;
  description: string;
  color: string;
  interventionCategories: string[];
}

export interface PatientVitals {
  hr: number;
  bpSystolic: number;
  bpDiastolic: number;
  spo2: number;
  rr: number;
  temp: number;
  gcs: number;
  etco2: number;
  glucose: number;
  ecgRhythm: EcgRhythm;
}

export interface InterventionEffect {
  conditionId?: string;
  state?: PatientStateKey;
  vitalDeltas?: Partial<Omit<PatientVitals, 'ecgRhythm'>>;
  newRhythm?: EcgRhythm;
  newState?: PatientStateKey;
  probability?: number;
  message?: string;
}

export interface Intervention {
  id: string;
  name: string;
  shortName: string;
  category: string;
  emoji: string;
  roles: RoleId[];
  effects: InterventionEffect[];
  correctFor?: string[];
  incorrectFor?: string[];
  contraindications?: string;
}

export interface ClinicalCondition {
  id: string;
  name: string;
  category: string;
  emoji: string;
  description: string;
  vitals: Record<PatientStateKey, PatientVitals>;
  symptoms: string[];
  alarms: Record<PatientStateKey, string[]>;
  color: string;
  protocol?: string[];
  criticalActions?: string[];
  defaultPatient?: Partial<PatientInfo>;
}

export interface PatientInfo {
  name: string;
  age: number;
  weight: number;
  gender: 'M' | 'F';
  allergies: string;
}

export interface SimulatorEvent {
  id: string;
  timestamp: number;
  type: 'condition' | 'state' | 'intervention' | 'vital' | 'effect' | 'complication';
  description: string;
  interventionId?: string;
  isCorrect?: boolean;
}

export interface DebriefData {
  patientInfo: PatientInfo;
  conditionId: string;
  roleId: RoleId;
  duration: number;
  events: SimulatorEvent[];
  finalState: PatientStateKey;
}

export interface SimulatorState {
  patientInfo: PatientInfo;
  conditionId: string | null;
  roleId: RoleId;
  workContext: WorkContext;
  patientState: PatientStateKey;
  currentVitals: PatientVitals;
  targetVitals: PatientVitals;
  events: SimulatorEvent[];
  isRunning: boolean;
  startTime: number | null;
  alarms: string[];
  leadView: LeadView;
  cprActive: boolean;
  cprStartTime: number | null;
}

export type BroadcastMessage =
  | { type: 'STATE_UPDATE'; payload: SimulatorState }
  | { type: 'DEBRIEF'; payload: DebriefData }
  | { type: 'TABLET_ACTION'; interventionId: string; actorName?: string }
  | { type: 'PING' }
  | { type: 'PONG' };
