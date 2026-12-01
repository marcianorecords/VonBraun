import type {
  ChecklistItem,
  ChecklistStatus,
  Equipment,
  GedDocument,
  MaintenanceItem,
  RiskItem,
  TrainingRecord,
} from '../types/domain';

export function daysUntil(dateStr: string): number | null {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T12:00:00`).getTime();
  if (Number.isNaN(target)) return null;
  const diff = (target - Date.now()) / (1000 * 60 * 60 * 24);
  return Math.ceil(diff);
}

export type DocStatusCode = 'NO_EXPIRY' | 'EXPIRED' | 'EXPIRING_SOON' | 'VALID';

export interface DocStatusMeta {
  code: DocStatusCode;
  label: string;
  textClass: string;
  dotClass: string;
}

export function getDocStatus(expiresAt: string): DocStatusMeta {
  if (!expiresAt) {
    return {
      code: 'NO_EXPIRY',
      label: 'Sem validade',
      textClass: 'text-slate-600 dark:text-slate-400',
      dotClass: 'bg-slate-400',
    };
  }
  const d = daysUntil(expiresAt);
  if (d === null) {
    return {
      code: 'NO_EXPIRY',
      label: 'Sem validade',
      textClass: 'text-slate-600 dark:text-slate-400',
      dotClass: 'bg-slate-400',
    };
  }
  if (d < 0) {
    return {
      code: 'EXPIRED',
      label: `Vencido há ${Math.abs(d)}d`,
      textClass: 'text-red-700 dark:text-red-400',
      dotClass: 'bg-red-600',
    };
  }
  if (d <= 30) {
    return {
      code: 'EXPIRING_SOON',
      label: d === 0 ? 'Vence hoje' : `Vence em ${d}d`,
      textClass: 'text-amber-700 dark:text-amber-400',
      dotClass: 'bg-amber-600',
    };
  }
  return {
    code: 'VALID',
    label: `Válido (${d}d)`,
    textClass: 'text-emerald-700 dark:text-emerald-400',
    dotClass: 'bg-emerald-600',
  };
}

export interface MaintStatusMeta {
  text: string;
  overdue: boolean;
  urgent: boolean;
  textClass: string;
}

export function getMaintBadge(
  nextDueDate: string,
  completedAt?: string
): MaintStatusMeta {
  if (completedAt) {
    return {
      text: `Concluída em ${completedAt}`,
      overdue: false,
      urgent: false,
      textClass: 'text-emerald-700 dark:text-emerald-400',
    };
  }
  const d = daysUntil(nextDueDate);
  if (d === null) {
    return {
      text: 'Sem data',
      overdue: false,
      urgent: false,
      textClass: 'text-slate-600 dark:text-slate-400',
    };
  }
  if (d < 0) {
    return {
      text: `Atrasada (${Math.abs(d)}d)`,
      overdue: true,
      urgent: true,
      textClass: 'text-red-700 dark:text-red-400',
    };
  }
  if (d === 0) {
    return {
      text: 'Vence hoje',
      overdue: false,
      urgent: true,
      textClass: 'text-red-700 dark:text-red-400',
    };
  }
  if (d <= 7) {
    return {
      text: `Em ${d}d`,
      overdue: false,
      urgent: true,
      textClass: 'text-amber-700 dark:text-amber-400',
    };
  }
  if (d <= 30) {
    return {
      text: `Em ${d}d`,
      overdue: false,
      urgent: false,
      textClass: 'text-amber-700 dark:text-amber-400',
    };
  }
  return {
    text: `Em ${d}d`,
    overdue: false,
    urgent: false,
    textClass: 'text-emerald-700 dark:text-emerald-400',
  };
}

export interface RiskMeta {
  score: number;
  level: 'Crítico' | 'Alto' | 'Médio' | 'Baixo';
  textClass: string;
}

export function getRiskMeta(prob: number, imp: number): RiskMeta {
  const score = Number(prob) * Number(imp);
  if (score >= 16) {
    return { score, level: 'Crítico', textClass: 'text-red-700 dark:text-red-400' };
  }
  if (score >= 9) {
    return { score, level: 'Alto', textClass: 'text-orange-700 dark:text-orange-400' };
  }
  if (score >= 4) {
    return { score, level: 'Médio', textClass: 'text-amber-700 dark:text-amber-400' };
  }
  return { score, level: 'Baixo', textClass: 'text-emerald-700 dark:text-emerald-400' };
}

export const CHECKLIST_STATUS_LABELS: Record<ChecklistStatus, string> = {
  COMPLIANT: 'Atendido',
  PARTIAL: 'Parcialmente atendido',
  NON_COMPLIANT: 'Não atendido',
  NOT_APPLICABLE: 'Não aplicável',
};

export function answerClinicQuery(
  query: string,
  context: {
    equipment: Equipment[];
    maintenances: MaintenanceItem[];
    documents: GedDocument[];
    trainings: TrainingRecord[];
    risks: RiskItem[];
    checklist: ChecklistItem[];
  }
): string {
  const ql = query.toLowerCase();

  if (
    ql.includes('manuten') &&
    (ql.includes('atrasad') || ql.includes('vencid') || ql.includes('penden'))
  ) {
    const items = context.maintenances.filter(
      (m) => getMaintBadge(m.nextDueDate, m.completedAt).overdue
    );
    if (items.length > 0) {
      return items
        .map((m) => {
          const eq = context.equipment.find((e) => e.id === m.equipmentId);
          return `• ${m.title}${eq ? ` (${eq.name})` : ''} — ${getMaintBadge(m.nextDueDate, m.completedAt).text}`;
        })
        .join('\n');
    }
    return 'Nenhuma manutenção atrasada encontrada para este estabelecimento.';
  }

  if (ql.includes('manuten')) {
    if (context.maintenances.length > 0) {
      return context.maintenances
        .map((m) => `• ${m.title} (${m.type}) — ${getMaintBadge(m.nextDueDate, m.completedAt).text}`)
        .join('\n');
    }
  }

  if (ql.includes('documento') && (ql.includes('30') || ql.includes('venc'))) {
    const items = context.documents.filter((d) => {
      const st = getDocStatus(d.expiresAt).code;
      return st === 'EXPIRED' || st === 'EXPIRING_SOON';
    });
    if (items.length > 0) {
      return items
        .map((d) => `• ${d.title} — ${getDocStatus(d.expiresAt).label}`)
        .join('\n');
    }
    return 'Não há documentos vencidos ou com vencimento nos próximos 30 dias.';
  }

  if (ql.includes('documento')) {
    if (context.documents.length > 0) {
      return context.documents
        .map((d) => `• ${d.title} (${d.category}) — ${getDocStatus(d.expiresAt).label}`)
        .join('\n');
    }
  }

  if (ql.includes('treinament') || ql.includes('colaborador')) {
    const pend = context.trainings.filter((t) => !t.attended);
    if (pend.length > 0) {
      return pend
        .map((t) => `• ${t.participant || 'Colaborador'} — ${t.title} (${t.date})`)
        .join('\n');
    }
    if (context.trainings.length > 0) {
      return 'Todos os colaboradores registrados nos treinamentos desta clínica constam como presentes.';
    }
  }

  if (ql.includes('risco')) {
    const list =
      ql.includes('crític') || ql.includes('critic')
        ? context.risks.filter((r) => r.prob * r.imp >= 16)
        : context.risks;
    if (list.length > 0) {
      return list
        .map((r) => {
          const meta = getRiskMeta(r.prob, r.imp);
          return `• ${r.title} — Risco ${meta.level} (P${r.prob} × I${r.imp} = ${meta.score})`;
        })
        .join('\n');
    }
    return 'Nenhum risco com esse critério foi encontrado nos registros desta clínica.';
  }

  if (ql.includes('checklist') || ql.includes('pendên') || ql.includes('penden')) {
    const pend = context.checklist.filter(
      (c) => c.status === 'NON_COMPLIANT' || c.status === 'PARTIAL'
    );
    if (pend.length > 0) {
      return pend
        .map((c) => `• ${c.title} [${CHECKLIST_STATUS_LABELS[c.status]}]`)
        .join('\n');
    }
    if (context.checklist.length > 0) {
      return 'Não há itens não atendidos ou parciais no checklist desta clínica.';
    }
  }

  if (ql.includes('equipament')) {
    if (context.equipment.length > 0) {
      return context.equipment
        .map((e) => `• ${e.name} — ${e.location} (${e.status})`)
        .join('\n');
    }
  }

  return 'Não encontrei essa informação nos dados cadastrados para esta clínica.';
}
