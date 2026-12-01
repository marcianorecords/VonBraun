export type TabKey =
  | 'dashboard'
  | 'clientes'
  | 'equipamentos'
  | 'manutencoes'
  | 'documentos'
  | 'checklist'
  | 'treinamentos'
  | 'riscos'
  | 'fiscalizacao'
  | 'assistente'
  | 'governanca'
  | 'planos';

export type PlanCode = 'BASIC' | 'PRO' | 'ENTERPRISE';

export type ChecklistStatus =
  | 'COMPLIANT'
  | 'PARTIAL'
  | 'NON_COMPLIANT'
  | 'NOT_APPLICABLE';

export interface ClientEstablishment {
  id: string;
  tradeName: string;
  cnpj: string;
  address: string;
  plan: PlanCode;
  gateway: 'STRIPE' | 'ASAAS';
  subStatus: 'ACTIVE' | 'PENDING';
}

export interface EquipmentHistoryEntry {
  date: string;
  text: string;
}

export interface Equipment {
  id: string;
  clientId: string;
  name: string;
  category: string;
  location: string;
  anvisa: string;
  status: 'Ativo' | 'Em manutenção' | 'Inativo';
  history: EquipmentHistoryEntry[];
}

export interface MaintenanceItem {
  id: string;
  clientId: string;
  equipmentId: string;
  type: 'Preventiva' | 'Corretiva' | 'Calibração';
  title: string;
  nextDueDate: string;
  completedAt?: string;
}

export interface GedDocument {
  id: string;
  clientId: string;
  category:
    | 'Certificados e Calibrações'
    | 'Manuais e POPs'
    | 'Planos e Normas'
    | 'Laudos e Registros';
  title: string;
  expiresAt: string;
  fileRef: string;
}

export interface ChecklistItem {
  id: string;
  clientId: string;
  reg: string;
  ref: string;
  title: string;
  status: ChecklistStatus;
  evidences: string[];
}

export interface TrainingRecord {
  id: string;
  clientId: string;
  title: string;
  topic: string;
  date: string;
  instructor: string;
  participant: string;
  attended: boolean;
}

export interface RiskItem {
  id: string;
  clientId: string;
  title: string;
  prob: number;
  imp: number;
  action: string;
}

export interface OccurrenceRecord {
  id: string;
  clientId: string;
  category: 'Ocorrência interna' | 'Queixa técnica' | 'Evento adverso';
  desc: string;
  action: string;
  createdAt?: string;
}

export interface OrgNode {
  id: string;
  clientId: string;
  role: string;
  sector: string;
  resp: string;
}

export interface AnnualEvaluation {
  id: string;
  clientId: string;
  year: number;
  evaluator: string;
  findings: string;
  actionPlan: string;
}

export interface OfflineQueueItem {
  id: number;
  label: string;
  timestamp: string;
}

export interface AiInteraction {
  q: string;
  answer: string;
  timestamp: string;
}

export interface AppDataset {
  clients: ClientEstablishment[];
  equipment: Equipment[];
  maintenances: MaintenanceItem[];
  documents: GedDocument[];
  checklist: ChecklistItem[];
  trainings: TrainingRecord[];
  risks: RiskItem[];
  occurrences: OccurrenceRecord[];
  orgNodes: OrgNode[];
  evaluations: AnnualEvaluation[];
}
