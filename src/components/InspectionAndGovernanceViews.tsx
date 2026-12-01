import { useState, type FormEvent } from 'react';
import { ArrowRight, Plus, Printer, Search, Send } from 'lucide-react';
import { DISCLAIMERS } from '../data/seed';
import type {
  AiInteraction,
  AnnualEvaluation,
  ChecklistItem,
  ClientEstablishment,
  Equipment,
  GedDocument,
  MaintenanceItem,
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

interface InspectionViewProps {
  activeClient: ClientEstablishment;
  equipment: Equipment[];
  maintenances: MaintenanceItem[];
  documents: GedDocument[];
  checklist: ChecklistItem[];
  trainings: TrainingRecord[];
  risks: RiskItem[];
  evaluations: AnnualEvaluation[];
}

export function InspectionView({
  activeClient,
  equipment,
  maintenances,
  documents,
  checklist,
  trainings,
  risks,
  evaluations,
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
      <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-teal-700">
            Dossiê Consolidado — RDC nº 509/2021
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Modo Fiscalização — {activeClient.tradeName}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-mono tabular-nums">{activeClient.cnpj}</span>
            <span aria-hidden="true">·</span>
            <span>{activeClient.address}</span>
            <span aria-hidden="true">·</span>
            <span>Aderência Checklist: {adherence}%</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 no-print whitespace-nowrap shrink-0"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          <span>Imprimir / Exportar PDF</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3 no-print">
        <label
          htmlFor="global-inspection-search"
          className="block text-sm font-semibold text-slate-900"
        >
          Busca Global no Dossiê
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="global-inspection-search"
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder='Ex.: "autoclave", "documentos vencidos", "manutenções atrasadas"'
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Equipamentos Rastreados ({filteredEq.length})
            </h2>
          </div>
          {filteredEq.length === 0 ? (
            <p className="px-5 py-6 text-xs text-slate-500">
              Nenhum equipamento corresponde ao filtro.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredEq.map((e) => (
                <div key={e.id} className="px-5 py-3.5 text-xs space-y-0.5">
                  <p className="font-semibold text-sm text-slate-900">
                    {e.name}
                  </p>
                  <p className="text-slate-600">
                    {e.category} · {e.location} · Status: {e.status}
                    {e.anvisa ? ` · Reg. ANVISA ${e.anvisa}` : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Documentos e Certificados GED ({filteredDocs.length})
            </h2>
          </div>
          {filteredDocs.length === 0 ? (
            <p className="px-5 py-6 text-xs text-slate-500">
              Nenhum documento corresponde ao filtro.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredDocs.map((d) => {
                const st = getDocStatus(d.expiresAt);
                return (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-sm text-slate-900">
                        {d.title}
                      </p>
                      <p className="text-slate-500">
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

        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Manutenções e Calibrações ({filteredMaint.length})
            </h2>
          </div>
          {filteredMaint.length === 0 ? (
            <p className="px-5 py-6 text-xs text-slate-500">
              Nenhuma manutenção corresponde ao filtro.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredMaint.map((m) => {
                const b = getMaintBadge(m.nextDueDate, m.completedAt);
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-sm text-slate-900">
                        {m.title}
                      </p>
                      <p className="text-slate-500">
                        {m.type} · Vencimento{' '}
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

        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Resumo de Checklist, Riscos e Treinamentos
            </h2>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            <div className="px-5 py-3.5 flex items-center justify-between">
              <span className="text-slate-600">Itens do Checklist RDC 509/2021</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {compliantCount}/{checklist.length} atendidos ({adherence}%)
              </span>
            </div>
            <div className="px-5 py-3.5 flex items-center justify-between">
              <span className="text-slate-600">Treinamentos registrados</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {trainings.length}
              </span>
            </div>
            <div className="px-5 py-3.5 flex items-center justify-between">
              <span className="text-slate-600">Riscos mapeados</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {risks.length} (
                {risks.filter((r) => getRiskMeta(r.prob, r.imp).level === 'Crítico').length}{' '}
                críticos)
              </span>
            </div>
            <div className="px-5 py-3.5 flex items-center justify-between">
              <span className="text-slate-600">Avaliações anuais registradas</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {evaluations.length}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Checklist Details for Print */}
      {checklist.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Evidências do Checklist de Conformidade
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {checklist.map((item) => (
              <div key={item.id} className="px-5 py-3.5 text-xs space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-slate-900">
                    {item.title}
                  </span>
                  <span className="font-semibold text-slate-700">
                    {CHECKLIST_STATUS_LABELS[item.status]}
                  </span>
                </div>
                <p className="text-slate-500">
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

      <p className="text-xs text-slate-500">{DISCLAIMERS.resp}</p>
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
}: AssistantViewProps) {
  const [aiQ, setAiQ] = useState('');
  const [historyByClient, setHistoryByClient] = useState<
    Record<string, AiInteraction[]>
  >({});

  const history = historyByClient[activeClient.id] || [];

  function handleAsk(promptText?: string) {
    const q = (promptText ?? aiQ).trim();
    if (!q) return;
    const answer = answerClinicQuery(q, {
      equipment,
      maintenances,
      documents,
      trainings,
      risks,
      checklist,
    });
    const entry: AiInteraction = {
      q,
      answer,
      timestamp: new Date().toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setHistoryByClient((prev) => ({
      ...prev,
      [activeClient.id]: [entry, ...(prev[activeClient.id] || [])],
    }));
    if (!promptText) setAiQ('');
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Assistente de Gestão — {activeClient.tradeName}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Consultas operacionais restritas exclusivamente aos registros deste estabelecimento.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => handleAsk(s)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-teal-700 hover:text-teal-800"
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
        className="flex flex-wrap gap-2"
      >
        <input
          className="flex-1 min-w-[240px] rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-teal-700"
          placeholder="Pergunte sobre manutenções, documentos, treinamentos, riscos ou checklist desta clínica..."
          value={aiQ}
          onChange={(e) => setAiQ(e.target.value)}
        />
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>Consultar</span>
        </button>
      </form>

      {history.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500">
          Selecione uma pergunta rápida acima ou digite uma consulta sobre os dados cadastrados desta unidade.
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200">
          {history.map((h, i) => (
            <div key={`${activeClient.id}-ai-${i}`} className="p-5 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <p className="font-semibold text-teal-800">{h.q}</p>
                <span className="font-mono tabular-nums text-slate-400">
                  {h.timestamp}
                </span>
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800">
                {h.answer}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface GovernanceViewProps {
  orgNodes: OrgNode[];
  evaluations: AnnualEvaluation[];
  onAddOrgNode: (data: Omit<OrgNode, 'id' | 'clientId'>) => void;
  onAddEvaluation: (data: Omit<AnnualEvaluation, 'id' | 'clientId'>) => void;
}

export function GovernanceView({
  orgNodes,
  evaluations,
  onAddOrgNode,
  onAddEvaluation,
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
    if (!orgForm.role.trim()) return;
    onAddOrgNode({
      role: orgForm.role.trim(),
      sector: orgForm.sector.trim(),
      resp: orgForm.resp.trim(),
    });
    setOrgForm({ role: '', sector: '', resp: '' });
  }

  function handleEvalSubmit(e: FormEvent) {
    e.preventDefault();
    if (!evalForm.evaluator.trim() || !evalForm.findings.trim()) return;
    onAddEvaluation({
      year: Number(evalForm.year),
      evaluator: evalForm.evaluator.trim(),
      findings: evalForm.findings.trim(),
      actionPlan: evalForm.actionPlan.trim(),
    });
    setEvalForm({ year: 2026, evaluator: '', findings: '', actionPlan: '' });
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Governança — Organograma e Avaliação Anual
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Definição de responsabilidades técnicas e registro da avaliação anual de efetividade do plano.
        </p>
      </div>

      {/* Organogram */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          Estrutura de Responsabilidades
        </h2>
        <form
          onSubmit={handleOrgSubmit}
          className="rounded-xl border border-slate-200 bg-white p-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <input
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Cargo / Função *"
            value={orgForm.role}
            onChange={(e) => setOrgForm({ ...orgForm, role: e.target.value })}
            required
          />
          <input
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Setor"
            value={orgForm.sector}
            onChange={(e) => setOrgForm({ ...orgForm, sector: e.target.value })}
          />
          <input
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-teal-700"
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
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-8 text-center text-sm text-slate-500">
            Nenhum cargo cadastrado no organograma deste estabelecimento.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {orgNodes.map((n, idx) => (
              <div
                key={n.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-1.5"
              >
                <p className="text-xs font-semibold text-teal-700">
                  Nível <span className="font-mono tabular-nums">{idx + 1}</span>
                  {n.sector ? ` · ${n.sector}` : ''}
                </p>
                <p className="text-sm font-semibold text-slate-900">{n.role}</p>
                {n.resp ? (
                  <p className="text-xs leading-relaxed text-slate-600">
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
        <h2 className="text-base font-semibold text-slate-900">
          Avaliação Anual da Efetividade
        </h2>
        <form
          onSubmit={handleEvalSubmit}
          className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="number"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-teal-700"
              value={evalForm.year}
              onChange={(e) =>
                setEvalForm({ ...evalForm, year: Number(e.target.value) })
              }
              aria-label="Ano de referência"
            />
            <input
              className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-teal-700"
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
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Resultados observados, indicadores e análise crítica *"
            value={evalForm.findings}
            onChange={(e) =>
              setEvalForm({ ...evalForm, findings: e.target.value })
            }
            required
          />
          <div className="flex flex-wrap gap-3">
            <input
              className="flex-1 min-w-[240px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-teal-700"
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

        {evaluations.length > 0 && (
          <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200">
            {evaluations.map((ev) => (
              <div key={ev.id} className="p-5 space-y-1.5">
                <p className="text-sm font-semibold text-slate-900">
                  Ciclo <span className="font-mono tabular-nums">{ev.year}</span> —{' '}
                  {ev.evaluator}
                </p>
                <p className="text-sm text-slate-700">{ev.findings}</p>
                {ev.actionPlan ? (
                  <p className="text-xs text-slate-500">
                    Plano de ação: {ev.actionPlan}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

interface TutorialViewProps {
  onNavigate: (tab: TabKey) => void;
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
    title: 'Selecione ou cadastre o estabelecimento',
    description:
      'Use o seletor no topo da tela para alternar entre clínicas e consultórios, ou acesse a aba Clientes para cadastrar novas unidades com CNPJ e endereço. Todos os registros ficam isolados por estabelecimento ativo.',
    tab: 'clientes',
    actionLabel: 'Ir para Clientes',
  },
  {
    step: '02',
    title: 'Cadastre os equipamentos e acompanhe movimentações',
    description:
      'Registre cada equipamento com categoria, localização e número de registro ANVISA. Sempre que um aparelho mudar de sala ou entrar em manutenção, atualize em "Movimentar / Status" para manter o histórico completo.',
    tab: 'equipamentos',
    actionLabel: 'Ir para Equipamentos',
  },
  {
    step: '03',
    title: 'Agende manutenções preventivas e calibrações',
    description:
      'Vincule preventivas, corretivas ou calibrações aos equipamentos cadastrados. O painel destaca prazos próximos e atrasos automaticamente e permite concluir cada atividade com registro da data.',
    tab: 'manutencoes',
    actionLabel: 'Ir para Manutenções',
  },
  {
    step: '04',
    title: 'Organize documentos e validades no GED',
    description:
      'Cadastre certificados de calibração, manuais, POPs, planos e laudos técnicos informando a data de validade. O sistema sinaliza documentos vencidos ou que vencem nos próximos 30 dias.',
    tab: 'documentos',
    actionLabel: 'Ir para Documentos (GED)',
  },
  {
    step: '05',
    title: 'Preencha o Checklist RDC nº 509/2021 e anexe evidências',
    description:
      'Classifique cada requisito como Atendido, Parcialmente atendido, Não atendido ou Não aplicável, e registre referências de documentos ou rotinas que comprovam a conformidade.',
    tab: 'checklist',
    actionLabel: 'Ir para Checklist',
  },
  {
    step: '06',
    title: 'Registre treinamentos, riscos e ocorrências internas',
    description:
      'Mantenha a lista de capacitações da equipe em Treinamentos e utilize a matriz Probabilidade × Impacto em Riscos & Ocorrências para priorizar ações preventivas e registros internos.',
    tab: 'riscos',
    actionLabel: 'Ir para Riscos & Ocorrências',
  },
  {
    step: '07',
    title: 'Consolide e imprima no Modo Fiscalização',
    description:
      'Em caso de auditoria ou conferência, use a busca global no Modo Fiscalização (por exemplo: "autoclave", "documentos vencidos", "manutenções atrasadas") e clique em Imprimir / Exportar PDF.',
    tab: 'fiscalizacao',
    actionLabel: 'Abrir Modo Fiscalização',
  },
  {
    step: '08',
    title: 'Use o Assistente, Governança e Modo Offline',
    description:
      'Consulte pendências da unidade ativa pelo Assistente IA, registre organograma e avaliação anual em Governança e, se estiver sem internet no iPad, o botão Online/Offline mantém as alterações na fila local até a sincronização.',
    tab: 'assistente',
    actionLabel: 'Abrir Assistente IA',
  },
];

export function TutorialView({ onNavigate }: TutorialViewProps) {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Tutorial de Uso do Aplicativo
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Guia prático para configurar o estabelecimento e manter a gestão documental baseada na RDC nº 509/2021.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200">
        {TUTORIAL_STEPS.map((item) => (
          <div
            key={item.step}
            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1 max-w-3xl">
              <h2 className="text-sm font-semibold text-slate-900">
                <span className="font-mono text-teal-700 mr-2">{item.step}.</span>
                {item.title}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(item.tab)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              <span>{item.actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-5 py-4 text-xs leading-relaxed text-amber-950 space-y-1.5">
        <p>{DISCLAIMERS.resp}</p>
        <p className="text-amber-900/90">{DISCLAIMERS.noGov}</p>
      </div>
    </div>
  );
}
