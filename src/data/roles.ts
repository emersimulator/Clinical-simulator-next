import type { Role, WorkContext } from '@/types/clinical';

export const roles: Role[] = [
  {
    id: 'tes',
    name: 'Técnico de Emergencias',
    emoji: '🚑',
    description: 'SVB · Ambulancia Básica · Primer Respondedor',
    color: '#00ff88',
    interventionCategories: ['Vía Aérea', 'Cardiovascular', 'Fluidoterapia', 'Antídotos', 'Hemostasia', 'Trauma'],
  },
  {
    id: 'mfr',
    name: 'MFR / Primer Interviniente',
    emoji: '🔥',
    description: 'Bombero · Policía · Cruz Roja · Primer Respondedor',
    color: '#ff4444',
    interventionCategories: ['Vía Aérea', 'Cardiovascular', 'Hemostasia', 'Trauma'],
  },
  {
    id: 'enfermero',
    name: 'Enfermero/a Urgencias',
    emoji: '🏥',
    description: 'Urgencias Hospitalarias · SVA · UCI',
    color: '#00bfff',
    interventionCategories: ['Vía Aérea', 'Cardiovascular', 'Fluidoterapia', 'Antídotos', 'Hemostasia', 'Trauma', 'Respiratorio', 'Neurológico', 'Endocrinológico'],
  },
  {
    id: 'medico',
    name: 'Médico de Urgencias',
    emoji: '⚕️',
    description: 'Urgencias Hospitalarias · UCI · Medicina Intensiva',
    color: '#ffd700',
    interventionCategories: ['Vía Aérea', 'Cardiovascular', 'Fluidoterapia', 'Antídotos', 'Hemostasia', 'Trauma', 'Respiratorio', 'Neurológico', 'Endocrinológico', 'Infección', 'Diagnóstico'],
  },
  {
    id: 'usva',
    name: 'Médico USVA / UVI Móvil',
    emoji: '🚁',
    description: 'SVA Extrahospitalario · UVI Móvil · Helicóptero Medicalizado',
    color: '#ff8c00',
    interventionCategories: ['Vía Aérea', 'Cardiovascular', 'Fluidoterapia', 'Antídotos', 'Hemostasia', 'Trauma', 'Respiratorio', 'Neurológico', 'Endocrinológico', 'Infección'],
  },
  {
    id: 'pediatria',
    name: 'Pediatría de Urgencias',
    emoji: '👶',
    description: 'Urgencias Pediátricas · Neonatología',
    color: '#ff6b9d',
    interventionCategories: ['Vía Aérea', 'Cardiovascular', 'Fluidoterapia', 'Antídotos', 'Hemostasia', 'Respiratorio', 'Neurológico', 'Endocrinológico'],
  },
];

export interface WorkContextDef {
  id: WorkContext;
  name: string;
  emoji: string;
  description: string;
  color: string;
  allowedRoles: string[];
}

export const workContexts: WorkContextDef[] = [
  {
    id: 'svb',
    name: 'Ambulancia SVB',
    emoji: '🚑',
    description: 'Soporte Vital Básico · Recursos limitados',
    color: '#00ff88',
    allowedRoles: ['tes', 'mfr'],
  },
  {
    id: 'sva',
    name: 'USVA / UVI Móvil',
    emoji: '🚒',
    description: 'Soporte Vital Avanzado Extrahospitalario',
    color: '#ff8c00',
    allowedRoles: ['tes', 'enfermero', 'medico', 'usva'],
  },
  {
    id: 'helico',
    name: 'Helicóptero Medicalizado',
    emoji: '🚁',
    description: 'SVA Aerotransportado · Recursos críticos',
    color: '#ffd700',
    allowedRoles: ['enfermero', 'medico', 'usva'],
  },
  {
    id: 'urgencias_hosp',
    name: 'Urgencias Hospitalarias',
    emoji: '🏥',
    description: 'Sala de Urgencias · Todos los recursos',
    color: '#00bfff',
    allowedRoles: ['enfermero', 'medico', 'usva', 'pediatria'],
  },
  {
    id: 'uci',
    name: 'UCI / REA',
    emoji: '⚕️',
    description: 'Unidad de Cuidados Intensivos · Máximos recursos',
    color: '#9b59b6',
    allowedRoles: ['enfermero', 'medico', 'usva'],
  },
  {
    id: 'ped_urgencias',
    name: 'Urgencias Pediátricas',
    emoji: '👶',
    description: 'Urgencias Pediátricas · Recursos pediátricos',
    color: '#ff6b9d',
    allowedRoles: ['enfermero', 'medico', 'pediatria'],
  },
];

export const getRoleById = (id: string) => roles.find(r => r.id === id);
export const getWorkContextById = (id: string) => workContexts.find(c => c.id === id);
