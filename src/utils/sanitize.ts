import type {
  ChecklistItem,
  Equipment,
  GedDocument,
  MaintenanceItem,
  RiskItem,
  TrainingRecord,
} from '../types/domain';
import { getDocStatus, getMaintBadge, getRiskMeta, CHECKLIST_STATUS_LABELS } from './compliance';

const MAX_PROMPT_LENGTH = 1000;
const MIN_PROMPT_LENGTH = 2;

export function sanitizePlainText(raw: string, maxLength = 300): string {
  return String(raw || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export interface SanitizedPromptResult {
  ok: boolean;
  value: string;
  error?: string;
}

export function sanitizePromptInput(raw: string): SanitizedPromptResult {
  const cleaned = sanitizePlainText(raw, MAX_PROMPT_LENGTH);
  if (cleaned.length < MIN_PROMPT_LENGTH) {
    return {
      ok: false,
      value: '',
      error: 'Digite uma pergunta válida com pelo menos 2 caracteres.',
    };
  }
  return { ok: true, value: cleaned };
}

export function buildScopedAiContext(data: {
  equipment: Equipment[];
  maintenances: MaintenanceItem[];
  documents: GedDocument[];
  trainings: TrainingRecord[];
  risks: RiskItem[];
  checklist: ChecklistItem[];
}) {
  return {
    equipment: data.equipment.slice(0, 40).map((e) => ({
      nome: sanitizePlainText(e.name, 120),
      categoria: sanitizePlainText(e.category, 80),
      local: sanitizePlainText(e.location, 80),
      status: sanitizePlainText(e.status, 40),
      anvisa: sanitizePlainText(e.anvisa, 40),
    })),
    maintenances: data.maintenances.slice(0, 40).map((m) => {
      const eq = data.equipment.find((e) => e.id === m.equipmentId);
      const badge = getMaintBadge(m.nextDueDate, m.completedAt);
      return {
        titulo: sanitizePlainText(m.title, 120),
        tipo: sanitizePlainText(m.type, 40),
        equipamento: eq ? sanitizePlainText(eq.name, 80) : '',
        vencimento: sanitizePlainText(m.nextDueDate, 20),
        situacao: sanitizePlainText(badge.text, 40),
      };
    }),
    documents: data.documents.slice(0, 40).map((d) => ({
      titulo: sanitizePlainText(d.title, 120),
      categoria: sanitizePlainText(d.category, 60),
      validade: sanitizePlainText(d.expiresAt, 20),
      situacao: sanitizePlainText(getDocStatus(d.expiresAt).label, 40),
    })),
    trainings: data.trainings.slice(0, 40).map((t) => ({
      titulo: sanitizePlainText(t.title, 120),
      participante: sanitizePlainText(t.participant, 80),
      data: sanitizePlainText(t.date, 20),
      presenca: t.attended ? 'Presente' : 'Pendente',
    })),
    risks: data.risks.slice(0, 40).map((r) => {
      const meta = getRiskMeta(r.prob, r.imp);
      return {
        titulo: sanitizePlainText(r.title, 120),
        nivel: meta.level,
        pontuacao: meta.score,
        acao: sanitizePlainText(r.action, 140),
      };
    }),
    checklist: data.checklist.slice(0, 40).map((c) => ({
      titulo: sanitizePlainText(c.title, 120),
      norma: sanitizePlainText(`${c.reg} ${c.ref}`, 60),
      status: CHECKLIST_STATUS_LABELS[c.status],
    })),
  };
}
