import { useState, type FormEvent } from 'react';
import { ArrowRight, Plus, Search, Send } from 'lucide-react';
import { COMPANY_NAME, DISCLAIMERS } from '../data/seed';
import type {
  AiInteraction,
  AnnualEvaluation,
  ChecklistItem,
  ClientEstablishment,
  Equipment,
  GedDocument,
  MaintenanceItem,
  OccurrenceRecord,
  OrgNode,
  RiskItem,
  TabKey,
  TrainingRecord,
} from '../types/domain';
import {
  answerClinicQuery,
  CHECKLIST_STATUS_LABELS,
  getDocStatus,
  getMaintBadge,
  getRiskMeta,
} from '../utils/compliance';
import {
  buildScopedAiContext,
  sanitizePlainText,
  sanitizePromptInput,
} from '../utils/sanitize';
import {
  PrintReportFooter,
  PrintReportHeader,
  ScreenToolbar,
} from './PrintReportShell';

interface InspectionViewProps {
  activeClient: ClientEstablishment;
  equipment: Equipment[];
  maintenances: MaintenanceItem[];
  documents: GedDocument[];
  checklist: ChecklistItem[];
  trainings: TrainingRecord[];
  risks: RiskItem[];
  occurrences: OccurrenceRecord[];
  evaluations: AnnualEvaluation[];
  onBackToMenu: () => void;
}

export function InspectionView({
  activeClient,
  equipment,
  maintenances,
  documents,
  checklist,
  trainings,
  risks,
  occurrences,
  evaluations,
  onBackToMenu,
}: InspectionViewProps) {
  const [searchQ, setSearchQ] = useState('');
  const sq = searchQ.trim().toLowerCase();

  const filteredEq = equipment.filter((e) => {
    if (!sq) return true;
    return (
      e.name.toLowerCase().includes(sq) ||
      e.category.toLowerCase().includes(sq) ||
      e.location.toLowerCase().includes(sq) ||
      e.anvisa.toLowerCase().includes(sq)
    );
  });

  const filteredDocs = documents.filter((d) => {
    if (!sq) return true;
    if (sq.includes('vencid')) {
      return getDocStatus(d.expiresAt).code === 'EXPIRED';
    }
    if (sq.includes('vencer') || sq.includes('30')) {
      const code = getDocStatus(d.expiresAt).code;
      return code === 'EXPIRED' || code === 'EXPIRING_SOON';
    }
    return (
      d.title.toLowerCase().includes(sq) ||
      d.category.toLowerCase().includes(sq) ||
      d.fileRef.toLowerCase().includes(sq)
    );
  });

  const filteredMaint = maintenances.filter((m) => {
    if (!sq) return true;
    const badge = getMaintBadge(m.nextDueDate, m.completedAt);
    if (sq.includes('atrasad')) return badge.overdue;
    const eq = equipment.find((e) => e.id === m.equipmentId);
    return (
      m.title.toLowerCase().includes(sq) ||
      m.type.toLowerCase().includes(sq) ||
      (eq ? eq.name.toLowerCase().includes(sq) : false)
    );
  });

  const compliantCount = checklist.filter(
    (c) => c.status === 'COMPLIANT'
  ).length;
  const adherence = checklist.length
    ? Math.round((compliantCount / checklist.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <ScreenToolbar
        onBackToMenu={onBackToMenu}
        onPrint={() => window.print()}
        printLabel="Imprimir Dossiê / Exportar PDF"
      />

      <PrintReportHeader
        reportTitle="Dossiê Consolidado de Fiscalização — RDC nº 509/2021"
        activeClient={activeClient}
        subtitle={`Aderência Checklist: ${adherence}% · ${equipment.length} equipamento(s) · ${maintenances.length} manutenção(ões) · ${documents.length} documento(s)`}
      />

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
            {COMPANY_NAME}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Modo Fiscalização — {activeClient.tradeName}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{activeClient.legalName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{activeClient.cnpj}</span>
            <span aria-hidden="true">·</span>
            <span>Aderência Checklist: {adherence}%</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 no-print">
        <label
          htmlFor="global-inspection-search"
          className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
        >
          Busca Global no Dossiê
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            aria-hidden="true"
          />
          <input
            id="global-inspection-search"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400"
            placeholder='Ex.: "autoclave", "documentos vencidos", "manutenções atrasadas"'
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 print:border-slate-300 bg-white dark:bg-slate-900 print:bg-white">
          <div className="border-b border-slate-200 dark:border-slate-800 print:border-slate-300 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">
              Equipamentos Rastreados ({filteredEq.length})
            </h2>
          </div>
          {filteredEq.length === 0 ? (
            <p className="px-5 py-6 text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
              Nenhum equipamento corresponde ao filtro.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-slate-200">
              {filteredEq.map((e) => (
                <div key={e.id} className="px-5 py-3.5 text-xs space-y-0.5">
                  <p className="font-semibold text-sm text-slate-900 dark:text-slate-100 print:text-slate-900">
                    {e.name}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300 print:text-slate-700">
                    {e.category} · {e.location} · Status: {e.status}
                    {e.anvisa ? ` · Reg. ANVISA ${e.anvisa}` : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 print:border-slate-300 bg-white dark:bg-slate-900 print:bg-white">
          <div className="border-b border-slate-200 dark:border-slate-800 print:border-slate-300 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">
              Documentos e Certificados GED ({filteredDocs.length})
            </h2>
          </div>
          {filteredDocs.length === 0 ? (
            <p className="px-5 py-6 text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
              Nenhum documento corresponde ao filtro.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-slate-200">
              {filteredDocs.map((d) => {
                const st = getDocStatus(d.expiresAt);
                return (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-sm text-slate-900 dark:text-slate-100 print:text-slate-900">
                        {d.title}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400 print:text-slate-600">
                        {d.category} · <span className="font-mono">{d.fileRef}</span>
                      </p>
                    </div>
                    <span className={`font-semibold whitespace-nowrap ${st.textClass}`}>
                      {st.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 print:border-slate-300 bg-white dark:bg-slate-900 print:bg-white">
          <div className="border-b border-slate-200 dark:border-slate-800 print:border-slate-300 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">
              Manutenções e Calibrações ({filteredMaint.length})
            </h2>
          </div>
          {filteredMaint.length === 0 ? (
            <p className="px-5 py-6 text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
              Nenhuma manutenção corresponde ao filtro.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-slate-200">
              {filteredMaint.map((m) => {
                const b = getMaintBadge(m.nextDueDate, m.completedAt);
                const eq = equipment.find((e) => e.id === m.equipmentId);
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-sm text-slate-900 dark:text-slate-100 print:text-slate-900">
                        {m.title}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400 print:text-slate-600">
                        {m.type}
                        {eq ? ` · ${eq.name}` : ''}
                        {' · '}Vencimento{' '}
                        <span className="font-mono tabular-nums">{m.nextDueDate}</span>
                      </p>
                    </div>
                    <span className={`font-semibold whitespace-nowrap ${b.textClass}`}>
                      {b.text}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 print:border-slate-300 bg-white dark:bg-slate-900 print:bg-white">
          <div className="border-b border-slate-200 dark:border-slate-800 print:border-slate-300 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">
              Resumo de Checklist, Riscos e Treinamentos
            </h2>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-slate-200 text-xs">
            <div className="px-5 py-3.5 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-300 print:text-slate-700">Itens do Checklist RDC 509/2021</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 print:text-slate-900">
                {compliantCount}/{checklist.length} atendidos ({adherence}%)
              </span>
            </div>
            <div className="px-5 py-3.5 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-300 print:text-slate-700">Treinamentos registrados</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 print:text-slate-900">
                {trainings.length}
              </span>
            </div>
            <div className="px-5 py-3.5 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-300 print:text-slate-700">Riscos e ocorrências</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 print:text-slate-900">
                {risks.length} riscos · {occurrences.length} ocorrências
              </span>
            </div>
            <div className="px-5 py-3.5 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-300 print:text-slate-700">Avaliações anuais registradas</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 print:text-slate-900">
                {evaluations.length}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Checklist Details */}
      {checklist.length > 0 && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 print:border-slate-300 bg-white dark:bg-slate-900 print:bg-white">
          <div className="border-b border-slate-200 dark:border-slate-800 print:border-slate-300 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">
              Evidências do Checklist de Conformidade
            </h2>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-slate-200">
            {checklist.map((item) => (
              <div key={item.id} className="px-5 py-3.5 text-xs space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 print:text-slate-900">
                    {item.title}
                  </span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 print:text-slate-800">
                    {CHECKLIST_STATUS_LABELS[item.status]}
                  </span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 print:text-slate-600">
                  {item.reg} · {item.ref}
                  {item.evidences.length > 0
                    ? ` · Evidências: ${item.evidences.join('; ')}`
                    : ' · Sem evidências anexadas'}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Risks & Trainings Details for Print */}
      {(risks.length > 0 || trainings.length > 0) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {risks.length > 0 && (
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 print:border-slate-300 bg-white dark:bg-slate-900 print:bg-white">
              <div className="border-b border-slate-200 dark:border-slate-800 print:border-slate-300 px-5 py-3.5">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">
                  Riscos Mapeados ({risks.length})
                </h2>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-slate-200">
                {risks.map((r) => {
                  const meta = getRiskMeta(r.prob, r.imp);
                  return (
                    <div key={r.id} className="px-5 py-3 text-xs flex justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">{r.title}</p>
                        <p className="text-slate-500 dark:text-slate-400 print:text-slate-600">Ação: {r.action || '—'}</p>
                      </div>
                      <span className={`font-semibold whitespace-nowrap ${meta.textClass}`}>
                        {meta.level} (P{r.prob}×I{r.imp})
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {trainings.length > 0 && (
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 print:border-slate-300 bg-white dark:bg-slate-900 print:bg-white">
              <div className="border-b border-slate-200 dark:border-slate-800 print:border-slate-300 px-5 py-3.5">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">
                  Capacitações Registradas ({trainings.length})
                </h2>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-slate-200">
                {trainings.map((t) => (
                  <div key={t.id} className="px-5 py-3 text-xs flex justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">{t.title}</p>
                      <p className="text-slate-500 dark:text-slate-400 print:text-slate-600">
                        {t.participant || '—'} · Instr.: {t.instructor} · {t.date}
                      </p>
                    </div>
                    <span className="font-semibold text-slate-700 dark:text-slate-300 print:text-slate-800 whitespace-nowrap">
                      {t.attended ? 'Presente' : 'Pendente'}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <p className="text-xs text-slate-500 dark:text-slate-400 no-print">{DISCLAIMERS.resp}</p>
      <PrintReportFooter />
    </div>
  );
}

interface AssistantViewProps {
  activeClient: ClientEstablishment;
  equipment: Equipment[];
  maintenances: MaintenanceItem[];
  documents: GedDocument[];
  trainings: TrainingRecord[];
  risks: RiskItem[];
  checklist: ChecklistItem[];
  isOnline?: boolean;
  onBackToMenu: () => void;
}

const SUGGESTED_QUESTIONS = [
  'Quais equipamentos estão com manutenção atrasada?',
  'Quais documentos vencem nos próximos 30 dias?',
  'Quais colaboradores ainda precisam de treinamento?',
  'Mostre os riscos críticos.',
  'Quais itens do checklist ainda estão pendentes?',
];

export function AssistantView({
  activeClient,
  equipment,
  maintenances,
  documents,
  trainings,
  risks,
  checklist,
  isOnline = true,
  onBackToMenu,
}: AssistantViewProps) {
  const [aiQ, setAiQ] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [historyByClient, setHistoryByClient] = useState<
    Record<string, AiInteraction[]>
  >({});

  const history = historyByClient[activeClient.id] || [];

  async function handleAsk(promptText?: string) {
    if (isLoading) return;
    setErrorMsg('');

    const sanitized = sanitizePromptInput(promptText ?? aiQ);
    if (!sanitized.ok) {
      setErrorMsg(sanitized.error || 'Pergunta inválida.');
      return;
    }

    const q = sanitized.value;
    const timestamp = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    if (!isOnline) {
      const localAnswer = answerClinicQuery(q, {
        equipment,
        maintenances,
        documents,
        trainings,
        risks,
        checklist,
      });
      const entry: AiInteraction = {
        q,
        answer: `[Modo Offline — Consulta Local]\n${localAnswer}`,
        timestamp,
      };
      setHistoryByClient((prev) => ({
        ...prev,
        [activeClient.id]: [entry, ...(prev[activeClient.id] || [])],
      }));
      if (!promptText) setAiQ('');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: q,
          clientName: sanitizePlainText(activeClient.tradeName, 160),
          context: buildScopedAiContext({
            equipment,
            maintenances,
            documents,
            trainings,
            risks,
            checklist,
          }),
        }),
      });

      if (res.status === 404 || res.status === 405) {
        const localAnswer = answerClinicQuery(q, {
          equipment,
          maintenances,
          documents,
          trainings,
          risks,
          checklist,
        });
        const entry: AiInteraction = {
          q,
          answer: `[Consulta Local — proxy /api/gemini indisponível neste host estático]\n${localAnswer}`,
          timestamp,
        };
        setHistoryByClient((prev) => ({
          ...prev,
          [activeClient.id]: [entry, ...(prev[activeClient.id] || [])],
        }));
        if (!promptText) setAiQ('');
        return;
      }

      const data = (await res.json().catch(() => ({}))) as {
        text?: string;
        error?: string;
      };

      if (!res.ok || !data.text) {
        setErrorMsg(
          data.error ||
            'Não foi possível obter resposta do servidor de IA no momento.'
        );
        return;
      }

      const entry: AiInteraction = {
        q,
        answer: data.text,
        timestamp,
      };
      setHistoryByClient((prev) => ({
        ...prev,
        [activeClient.id]: [entry, ...(prev[activeClient.id] || [])],
      }));
      if (!promptText) setAiQ('');
    } catch {
      setErrorMsg(
        'Falha de conexão ao consultar o endpoint seguro /api/gemini.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <ScreenToolbar
        onBackToMenu={onBackToMenu}
        onPrint={history.length > 0 ? () => window.print() : undefined}
        printLabel="Imprimir Consultas / PDF"
      />

      <PrintReportHeader
        reportTitle="Relatório de Consultas do Assistente de Gestão"
        activeClient={activeClient}
      />

      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 no-print">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Assistente de Gestão — {activeClient.tradeName}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Consultas operacionais restritas exclusivamente aos registros deste estabelecimento.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 no-print">
        {SUGGESTED_QUESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            disabled={isLoading}
            onClick={() => handleAsk(s)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors hover:border-teal-700 dark:hover:border-teal-400 hover:text-teal-800 dark:hover:text-teal-300 disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk();
        }}
        className="flex flex-wrap gap-2 no-print"
      >
        <input
          className="flex-1 min-w-[240px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400"
          placeholder="Pergunte sobre manutenções, documentos, treinamentos, riscos ou checklist desta unidade..."
          maxLength={1000}
          value={aiQ}
          onChange={(e) => setAiQ(e.target.value)}
        />
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-60 whitespace-nowrap"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>{isLoading ? 'Consultando...' : 'Consultar'}</span>
        </button>
      </form>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/50 px-4 py-3 text-xs font-medium text-red-800 dark:text-red-300 no-print"
        >
          {errorMsg}
        </div>
      )}

      {history.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 print:border-slate-300 bg-white dark:bg-slate-900 print:bg-white px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400 print:text-slate-600">
          Selecione uma pergunta rápida acima ou digite uma consulta sobre os dados cadastrados desta unidade.
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 print:border-slate-300 bg-white dark:bg-slate-900 print:bg-white divide-y divide-slate-200 dark:divide-slate-800 print:divide-slate-200">
          {history.map((h, i) => (
            <div key={`${activeClient.id}-ai-${i}`} className="p-5 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <p className="font-semibold text-teal-800 dark:text-teal-300 print:text-teal-800">{h.q}</p>
                <span className="font-mono tabular-nums text-slate-400 dark:text-slate-500 print:text-slate-500">
                  {h.timestamp}
                </span>
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800 dark:text-slate-200 print:text-slate-800">
                {h.answer}
              </p>
            </div>
          ))}
        </div>
      )}

      <PrintReportFooter />
    </div>
  );
}

interface GovernanceViewProps {
  activeClient: ClientEstablishment;
  orgNodes: OrgNode[];
  evaluations: AnnualEvaluation[];
  onAddOrgNode: (data: Omit<OrgNode, 'id' | 'clientId'>) => void;
  onAddEvaluation: (data: Omit<AnnualEvaluation, 'id' | 'clientId'>) => void;
  onBackToMenu: () => void;
}

export function GovernanceView({
  activeClient,
  orgNodes,
  evaluations,
  onAddOrgNode,
  onAddEvaluation,
  onBackToMenu,
}: GovernanceViewProps) {
  const [orgForm, setOrgForm] = useState({ role: '', sector: '', resp: '' });
  const [evalForm, setEvalForm] = useState({
    year: 2026,
    evaluator: '',
    findings: '',
    actionPlan: '',
  });

  function handleOrgSubmit(e: FormEvent) {
    e.preventDefault();
    const role = sanitizePlainText(orgForm.role, 120);
    if (!role) return;
    onAddOrgNode({
      role,
      sector: sanitizePlainText(orgForm.sector, 100),
      resp: sanitizePlainText(orgForm.resp, 240),
    });
    setOrgForm({ role: '', sector: '', resp: '' });
  }

  function handleEvalSubmit(e: FormEvent) {
    e.preventDefault();
    const evaluator = sanitizePlainText(evalForm.evaluator, 120);
    const findings = sanitizePlainText(evalForm.findings, 600);
    if (!evaluator || !findings) return;
    onAddEvaluation({
      year: Number(evalForm.year),
      evaluator,
      findings,
      actionPlan: sanitizePlainText(evalForm.actionPlan, 400),
    });
    setEvalForm({ year: 2026, evaluator: '', findings: '', actionPlan: '' });
  }

  return (
    <div className="space-y-8">
      <ScreenToolbar
        onBackToMenu={onBackToMenu}
        onPrint={() => window.print()}
        printLabel="Imprimir Governança / PDF"
      />

      <PrintReportHeader
        reportTitle="Relatório de Governança — Organograma e Avaliação Anual"
        activeClient={activeClient}
        subtitle="Estrutura de responsabilidades técnicas e avaliações de efetividade"
      />

      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 no-print">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Governança — Organograma e Avaliação Anual
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Definição de responsabilidades técnicas e registro da avaliação anual de efetividade do plano.
        </p>
      </div>

      {/* Organogram */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">
          Estrutura de Responsabilidades
        </h2>
        <form
          onSubmit={handleOrgSubmit}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 no-print"
        >
          <input
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400"
            placeholder="Cargo / Função *"
            value={orgForm.role}
            onChange={(e) => setOrgForm({ ...orgForm, role: e.target.value })}
            required
          />
          <input
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400"
            placeholder="Setor"
            value={orgForm.sector}
            onChange={(e) => setOrgForm({ ...orgForm, sector: e.target.value })}
          />
          <input
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400"
            placeholder="Atribuições principais"
            value={orgForm.resp}
            onChange={(e) => setOrgForm({ ...orgForm, resp: e.target.value })}
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Adicionar</span>
          </button>
        </form>

        {orgNodes.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 print:border-slate-300 bg-white dark:bg-slate-900 print:bg-white px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400 print:text-slate-600">
            Nenhum cargo cadastrado no organograma deste estabelecimento.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {orgNodes.map((n, idx) => (
              <div
                key={n.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 print:border-slate-300 bg-white dark:bg-slate-900 print:bg-white p-5 space-y-1.5"
              >
                <p className="text-xs font-semibold text-teal-700 dark:text-teal-400 print:text-teal-700">
                  Nível <span className="font-mono tabular-nums">{idx + 1}</span>
                  {n.sector ? ` · ${n.sector}` : ''}
                </p>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">{n.role}</p>
                {n.resp ? (
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 print:text-slate-700">
                    {n.resp}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Annual Evaluation */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">
          Avaliação Anual da Efetividade
        </h2>
        <form
          onSubmit={handleEvalSubmit}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 no-print"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="number"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400"
              value={evalForm.year}
              onChange={(e) =>
                setEvalForm({ ...evalForm, year: Number(e.target.value) })
              }
              aria-label="Ano de referência"
            />
            <input
              className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400"
              placeholder="Responsável técnico / avaliador *"
              value={evalForm.evaluator}
              onChange={(e) =>
                setEvalForm({ ...evalForm, evaluator: e.target.value })
              }
              required
            />
          </div>
          <textarea
            rows={3}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400"
            placeholder="Resultados observados, indicadores e análise crítica *"
            value={evalForm.findings}
            onChange={(e) =>
              setEvalForm({ ...evalForm, findings: e.target.value })
            }
            required
          />
          <div className="flex flex-wrap gap-3">
            <input
              className="flex-1 min-w-[240px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400"
              placeholder="Plano de ação para o próximo ciclo"
              value={evalForm.actionPlan}
              onChange={(e) =>
                setEvalForm({ ...evalForm, actionPlan: e.target.value })
              }
            />
            <button
              type="submit"
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
            >
              Registrar Avaliação
            </button>
          </div>
        </form>

        {evaluations.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 print:border-slate-300 bg-white dark:bg-slate-900 print:bg-white px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400 print:text-slate-600">
            Nenhuma avaliação anual registrada para este estabelecimento.
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 print:border-slate-300 bg-white dark:bg-slate-900 print:bg-white divide-y divide-slate-200 dark:divide-slate-800 print:divide-slate-200">
            {evaluations.map((ev) => (
              <div key={ev.id} className="p-5 space-y-1.5">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">
                  Ciclo <span className="font-mono tabular-nums">{ev.year}</span> —{' '}
                  {ev.evaluator}
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 print:text-slate-800">{ev.findings}</p>
                {ev.actionPlan ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
                    Plano de ação: {ev.actionPlan}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>

      <PrintReportFooter />
    </div>
  );
}

interface TutorialViewProps {
  onNavigate: (tab: TabKey) => void;
  onBackToMenu: () => void;
}

const TUTORIAL_STEPS: {
  step: string;
  title: string;
  description: string;
  tab: TabKey;
  actionLabel: string;
}[] = [
  {
    step: '01',
    title: 'Navegue pelo Menu Principal e volte quando quiser',
    description:
      'O Menu Principal organiza todos os temas do sistema. Ao entrar em qualquer módulo, você encontra o botão "Voltar ao Menu Principal" no topo da tela para retornar rapidamente.',
    tab: 'menu',
    actionLabel: 'Ver Menu Principal',
  },
  {
    step: '02',
    title: 'Atualize os dados cadastrais do estabelecimento',
    description:
      'Em Clientes e Dados Cadastrais você pode cadastrar novas unidades ou editar Razão Social, Nome Fantasia, CNPJ, Alvará/Registro, Responsável Técnico, Telefone, E-mail e Endereço.',
    tab: 'clientes',
    actionLabel: 'Ir para Clientes',
  },
  {
    step: '03',
    title: 'Cadastre os equipamentos e acompanhe movimentações',
    description:
      'Registre cada equipamento com categoria, localização e número de registro ANVISA. Sempre que um aparelho mudar de sala ou entrar em manutenção, atualize em "Movimentar / Status".',
    tab: 'equipamentos',
    actionLabel: 'Ir para Equipamentos',
  },
  {
    step: '04',
    title: 'Agende manutenções vinculadas aos equipamentos',
    description:
      'Vincule preventivas, corretivas ou calibrações aos equipamentos cadastrados. Os prazos e atrasos aparecem automaticamente e ficam ligados ao equipamento correspondente.',
    tab: 'manutencoes',
    actionLabel: 'Ir para Manutenções',
  },
  {
    step: '05',
    title: 'Organize documentos e validades no GED',
    description:
      'Cadastre certificados de calibração, manuais, POPs, planos e laudos técnicos informando a data de validade para controle automático de vencimentos.',
    tab: 'documentos',
    actionLabel: 'Ir para Documentos (GED)',
  },
  {
    step: '06',
    title: 'Preencha o Checklist, Treinamentos e Riscos',
    description:
      'Avalie requisitos da RDC nº 509/2021 com evidências anexadas, registre capacitações da equipe e mantenha a matriz de riscos e ocorrências atualizada.',
    tab: 'checklist',
    actionLabel: 'Ir para Checklist',
  },
  {
    step: '07',
    title: 'Gere relatórios impressos em papel ou PDF em todas as telas',
    description:
      'Todas as telas de dados possuem o botão "Imprimir / PDF", gerando relatórios formatados em A4 com o cabeçalho da VBR MANUTENCAO E REPARACAO DE MAQUINAS E EQUIPAMENTOS INDUSTRIAIS LTDA, dados da unidade e listagem vinculada.',
    tab: 'fiscalizacao',
    actionLabel: 'Abrir Modo Fiscalização',
  },
  {
    step: '08',
    title: 'Use o Assistente, Governança e Modo Offline',
    description:
      'Consulte pendências da unidade ativa pelo Assistente IA, registre organograma e avaliação anual em Governança e utilize o botão Online/Offline quando trabalhar sem conexão.',
    tab: 'assistente',
    actionLabel: 'Abrir Assistente IA',
  },
];

export function TutorialView({
  onNavigate,
  onBackToMenu,
}: TutorialViewProps) {
  return (
    <div className="space-y-6">
      <ScreenToolbar onBackToMenu={onBackToMenu} />

      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">{COMPANY_NAME}</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Tutorial de Uso do Aplicativo
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Guia prático para configurar estabelecimentos, vincular registros, personalizar tema/cores e imprimir relatórios em papel ou PDF.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
        {TUTORIAL_STEPS.map((item) => (
          <div
            key={item.step}
            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1 max-w-3xl">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                <span className="font-mono text-teal-700 dark:text-teal-400 mr-2">{item.step}.</span>
                {item.title}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {item.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(item.tab)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              <span>{item.actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-amber-200/80 dark:border-amber-900/70 bg-amber-50/70 dark:bg-amber-950/40 px-5 py-4 text-xs leading-relaxed text-amber-950 dark:text-amber-200 space-y-1.5">
        <p>{DISCLAIMERS.resp}</p>
        <p className="text-amber-900/90 dark:text-amber-300/90">{DISCLAIMERS.noGov}</p>
      </div>
    </div>
  );
}
