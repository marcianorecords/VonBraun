import { useState, type FormEvent } from 'react';
import { Paperclip, Plus } from 'lucide-react';
import { DISCLAIMERS } from '../data/seed';
import type {
  ChecklistItem,
  ChecklistStatus,
  ClientEstablishment,
  OccurrenceRecord,
  RiskItem,
  TrainingRecord,
} from '../types/domain';
import { CHECKLIST_STATUS_LABELS, getRiskMeta } from '../utils/compliance';
import {
  PrintReportFooter,
  PrintReportHeader,
  ScreenToolbar,
} from './PrintReportShell';

interface ChecklistViewProps {
  activeClient: ClientEstablishment;
  checklist: ChecklistItem[];
  onUpdateStatus: (id: string, status: ChecklistStatus) => void;
  onAddEvidence: (id: string, evidence: string) => void;
  onSeedDefaultChecklist: () => void;
  onAddChecklistItem: (data: { reg: string; ref: string; title: string }) => void;
  onBackToMenu: () => void;
}

export function ChecklistView({
  activeClient,
  checklist,
  onUpdateStatus,
  onAddEvidence,
  onSeedDefaultChecklist,
  onAddChecklistItem,
  onBackToMenu,
}: ChecklistViewProps) {
  const [evText, setEvText] = useState<Record<string, string>>({});
  const [newItem, setNewItem] = useState({
    reg: 'Exigência baseada na RDC nº 509/2021',
    ref: 'RDC 509/2021',
    title: '',
  });

  const compliantCount = checklist.filter(
    (c) => c.status === 'COMPLIANT'
  ).length;
  const adherence = checklist.length
    ? Math.round((compliantCount / checklist.length) * 100)
    : 0;

  function handleAddNew(e: FormEvent) {
    e.preventDefault();
    if (!newItem.title.trim()) return;
    onAddChecklistItem({
      reg: newItem.reg,
      ref: newItem.ref.trim() || 'RDC 509/2021',
      title: newItem.title.trim(),
    });
    setNewItem({ ...newItem, title: '' });
  }

  return (
    <div className="space-y-6">
      <ScreenToolbar
        onBackToMenu={onBackToMenu}
        onPrint={() => window.print()}
        printLabel="Imprimir Checklist / PDF"
      />

      <PrintReportHeader
        reportTitle="Relatório de Conformidade — Checklist RDC nº 509/2021"
        activeClient={activeClient}
        subtitle={`Aderência atual: ${adherence}% (${compliantCount} de ${checklist.length} itens atendidos)`}
      />

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Checklist RDC nº 509/2021
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Acompanhamento de exigências regulatórias, boas práticas e vinculação de evidências.
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500 dark:text-slate-400">Aderência atual</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-teal-700 dark:text-teal-300">
            {adherence}%
          </p>
        </div>
      </div>

      <form
        onSubmit={handleAddNew}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 no-print"
      >
        <select
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-2 focus-visible:outline-teal-700"
          value={newItem.reg}
          onChange={(e) => setNewItem({ ...newItem, reg: e.target.value })}
        >
          <option value="Exigência baseada na RDC nº 509/2021">
            Exigência baseada na RDC nº 509/2021
          </option>
          <option value="Boa prática / recomendação">
            Boa prática / recomendação
          </option>
          <option value="Informação complementar">
            Informação complementar
          </option>
        </select>

        <input
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
          placeholder="Referência (ex.: Art. 8º)"
          value={newItem.ref}
          onChange={(e) => setNewItem({ ...newItem, ref: e.target.value })}
        />

        <input
          className="lg:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
          placeholder="Novo requisito ou verificação *"
          value={newItem.title}
          onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
          required
        />

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Adicionar item</span>
        </button>
      </form>

      {checklist.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Este estabelecimento ainda não possui itens no checklist.
          </p>
          <button
            type="button"
            onClick={onSeedDefaultChecklist}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 no-print"
          >
            Carregar itens padrão RDC nº 509/2021
          </button>
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800 print:hidden">
            {checklist.map((item) => {
              const statusOptions: ChecklistStatus[] = [
                'COMPLIANT',
                'PARTIAL',
                'NON_COMPLIANT',
                'NOT_APPLICABLE',
              ];

              return (
                <div key={item.id} className="p-5 space-y-3.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span
                      className={`font-semibold ${
                        item.reg.includes('Exigência')
                          ? 'text-red-700 dark:text-red-400'
                          : item.reg.includes('Boa prática')
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-sky-700 dark:text-sky-400'
                      }`}
                    >
                      {item.reg}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.ref}</span>
                  </div>

                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {statusOptions.map((code) => {
                      const active = item.status === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => onUpdateStatus(item.id, code)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'border-teal-700 bg-teal-700 text-white'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                          }`}
                        >
                          {CHECKLIST_STATUS_LABELS[code]}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    {item.evidences.length > 0 && (
                      <ul className="space-y-1">
                        {item.evidences.map((ev, idx) => (
                          <li
                            key={`${item.id}-ev-${idx}`}
                            className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300"
                          >
                            <Paperclip
                              className="h-3.5 w-3.5 text-slate-400 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{ev}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <input
                        className="flex-1 min-w-[220px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
                        placeholder="Adicionar referência de evidência (POP, certificado, ata)..."
                        value={evText[item.id] || ''}
                        onChange={(e) =>
                          setEvText((prev) => ({
                            ...prev,
                            [item.id]: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const val = (evText[item.id] || '').trim();
                            if (!val) return;
                            onAddEvidence(item.id, val);
                            setEvText((prev) => ({ ...prev, [item.id]: '' }));
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const val = (evText[item.id] || '').trim();
                          if (!val) return;
                          onAddEvidence(item.id, val);
                          setEvText((prev) => ({ ...prev, [item.id]: '' }));
                        }}
                        className="rounded-lg bg-slate-900 dark:bg-slate-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:hover:bg-slate-600 whitespace-nowrap"
                      >
                        Anexar evidência
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="hidden print:block rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-300 bg-slate-50 text-slate-700">
                <tr>
                  <th className="px-3 py-2 font-semibold">Requisito / Verificação</th>
                  <th className="px-3 py-2 font-semibold">Classificação / Ref.</th>
                  <th className="px-3 py-2 font-semibold">Situação</th>
                  <th className="px-3 py-2 font-semibold">Evidências Vinculadas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {checklist.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2 font-medium text-slate-900">
                      {item.title}
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {item.reg} · {item.ref}
                    </td>
                    <td className="px-3 py-2 font-semibold text-slate-900">
                      {CHECKLIST_STATUS_LABELS[item.status]}
                    </td>
                    <td className="px-3 py-2 text-slate-700">
                      {item.evidences.length > 0
                        ? item.evidences.join('; ')
                        : 'Sem evidências anexadas'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <PrintReportFooter />
    </div>
  );
}

interface TrainingsViewProps {
  activeClient: ClientEstablishment;
  trainings: TrainingRecord[];
  onAddTraining: (data: Omit<TrainingRecord, 'id' | 'clientId'>) => void;
  onToggleAttendance: (id: string) => void;
  onBackToMenu: () => void;
}

export function TrainingsView({
  activeClient,
  trainings,
  onAddTraining,
  onToggleAttendance,
  onBackToMenu,
}: TrainingsViewProps) {
  const [tForm, setTForm] = useState({
    title: '',
    topic: '',
    date: '',
    instructor: '',
    participant: '',
    attended: true,
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (
      !tForm.title.trim() ||
      !tForm.topic.trim() ||
      !tForm.date ||
      !tForm.instructor.trim()
    ) {
      return;
    }
    onAddTraining({
      title: tForm.title.trim(),
      topic: tForm.topic.trim(),
      date: tForm.date,
      instructor: tForm.instructor.trim(),
      participant: tForm.participant.trim(),
      attended: tForm.attended,
    });
    setTForm({
      title: '',
      topic: '',
      date: '',
      instructor: '',
      participant: '',
      attended: true,
    });
  }

  return (
    <div className="space-y-6">
      <ScreenToolbar
        onBackToMenu={onBackToMenu}
        onPrint={() => window.print()}
        printLabel="Imprimir Treinamentos / PDF"
      />

      <PrintReportHeader
        reportTitle="Relatório de Treinamentos e Capacitação"
        activeClient={activeClient}
        subtitle="Histórico de capacitações, instrutores e presença de colaboradores"
      />

      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 no-print">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Treinamentos e Capacitação
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Registro de treinamentos operacionais, instrutores e lista de presença da equipe.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 no-print"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <input
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Treinamento *"
            value={tForm.title}
            onChange={(e) => setTForm({ ...tForm, title: e.target.value })}
            required
          />
          <input
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Tema *"
            value={tForm.topic}
            onChange={(e) => setTForm({ ...tForm, topic: e.target.value })}
            required
          />
          <input
            type="date"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-2 focus-visible:outline-teal-700"
            value={tForm.date}
            onChange={(e) => setTForm({ ...tForm, date: e.target.value })}
            required
          />
          <input
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Instrutor *"
            value={tForm.instructor}
            onChange={(e) => setTForm({ ...tForm, instructor: e.target.value })}
            required
          />
          <input
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Colaborador"
            value={tForm.participant}
            onChange={(e) =>
              setTForm({ ...tForm, participant: e.target.value })
            }
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Registrar</span>
          </button>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={tForm.attended}
            onChange={(e) => setTForm({ ...tForm, attended: e.target.checked })}
            className="rounded border-slate-300 dark:border-slate-700 text-teal-700 focus:ring-teal-700"
          />
          <span>Participação concluída (presente)</span>
        </label>
      </form>

      {trainings.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Nenhum treinamento registrado para este estabelecimento.
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800 print:hidden">
            {trainings.map((tr) => (
              <div
                key={tr.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {tr.title} — {tr.topic}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      Data:{' '}
                      <span className="font-mono tabular-nums">{tr.date}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Instrutor: {tr.instructor}</span>
                    <span aria-hidden="true">·</span>
                    <span>Colaborador: {tr.participant || '—'}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleAttendance(tr.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    tr.attended
                      ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950'
                      : 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950'
                  }`}
                >
                  {tr.attended ? 'Presente' : 'Pendente'}
                </button>
              </div>
            ))}
          </div>

          <div className="hidden print:block rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-300 bg-slate-50 text-slate-700">
                <tr>
                  <th className="px-3 py-2 font-semibold">Treinamento / Tema</th>
                  <th className="px-3 py-2 font-semibold">Data</th>
                  <th className="px-3 py-2 font-semibold">Instrutor</th>
                  <th className="px-3 py-2 font-semibold">Colaborador</th>
                  <th className="px-3 py-2 font-semibold">Situação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {trainings.map((tr) => (
                  <tr key={tr.id}>
                    <td className="px-3 py-2 font-medium text-slate-900">
                      {tr.title} — {tr.topic}
                    </td>
                    <td className="px-3 py-2 font-mono tabular-nums text-slate-700">
                      {tr.date}
                    </td>
                    <td className="px-3 py-2 text-slate-700">{tr.instructor}</td>
                    <td className="px-3 py-2 text-slate-700">
                      {tr.participant || '—'}
                    </td>
                    <td className="px-3 py-2 font-semibold text-slate-900">
                      {tr.attended ? 'Presente' : 'Pendente'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <PrintReportFooter />
    </div>
  );
}

interface RisksViewProps {
  activeClient: ClientEstablishment;
  risks: RiskItem[];
  occurrences: OccurrenceRecord[];
  onAddRisk: (data: Omit<RiskItem, 'id' | 'clientId'>) => void;
  onAddOccurrence: (data: Omit<OccurrenceRecord, 'id' | 'clientId'>) => void;
  onBackToMenu: () => void;
}

export function RisksView({
  activeClient,
  risks,
  occurrences,
  onAddRisk,
  onAddOccurrence,
  onBackToMenu,
}: RisksViewProps) {
  const [rForm, setRForm] = useState({
    title: '',
    prob: 2,
    imp: 2,
    action: '',
  });
  const [oForm, setOForm] = useState<{
    category: OccurrenceRecord['category'];
    desc: string;
    action: string;
  }>({
    category: 'Ocorrência interna',
    desc: '',
    action: '',
  });

  function handleRiskSubmit(e: FormEvent) {
    e.preventDefault();
    if (!rForm.title.trim()) return;
    onAddRisk({
      title: rForm.title.trim(),
      prob: Number(rForm.prob),
      imp: Number(rForm.imp),
      action: rForm.action.trim(),
    });
    setRForm({ title: '', prob: 2, imp: 2, action: '' });
  }

  function handleOccurrenceSubmit(e: FormEvent) {
    e.preventDefault();
    if (!oForm.desc.trim()) return;
    onAddOccurrence({
      category: oForm.category,
      desc: oForm.desc.trim(),
      action: oForm.action.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setOForm({ category: 'Ocorrência interna', desc: '', action: '' });
  }

  return (
    <div className="space-y-8">
      <ScreenToolbar
        onBackToMenu={onBackToMenu}
        onPrint={() => window.print()}
        printLabel="Imprimir Riscos & Ocorrências / PDF"
      />

      <PrintReportHeader
        reportTitle="Relatório de Gestão de Riscos e Ocorrências"
        activeClient={activeClient}
        subtitle="Matriz Probabilidade × Impacto e registro interno de ocorrências"
      />

      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 no-print">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Gestão de Riscos e Ocorrências
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {DISCLAIMERS.noGov}
        </p>
      </div>

      {/* Risk Matrix Section */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">
          Matriz de Riscos (Probabilidade × Impacto)
        </h2>

        <form
          onSubmit={handleRiskSubmit}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6 no-print"
        >
          <input
            className="lg:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Título do risco identificado *"
            value={rForm.title}
            onChange={(e) => setRForm({ ...rForm, title: e.target.value })}
            required
          />
          <label className="flex items-center justify-between gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-600 dark:text-slate-300">
            <span>Prob. (1–5)</span>
            <input
              type="number"
              min={1}
              max={5}
              className="w-14 bg-transparent text-right font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none"
              value={rForm.prob}
              onChange={(e) =>
                setRForm({ ...rForm, prob: Number(e.target.value) })
              }
            />
          </label>
          <label className="flex items-center justify-between gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-600 dark:text-slate-300">
            <span>Imp. (1–5)</span>
            <input
              type="number"
              min={1}
              max={5}
              className="w-14 bg-transparent text-right font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none"
              value={rForm.imp}
              onChange={(e) =>
                setRForm({ ...rForm, imp: Number(e.target.value) })
              }
            />
          </label>
          <input
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Ação preventiva"
            value={rForm.action}
            onChange={(e) => setRForm({ ...rForm, action: e.target.value })}
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Adicionar Risco</span>
          </button>
        </form>

        {risks.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Nenhum risco cadastrado para este estabelecimento.
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 print:bg-white print:border-slate-300 divide-y divide-slate-200 dark:divide-slate-800 print:divide-slate-200">
            {risks.map((r) => {
              const meta = getRiskMeta(r.prob, r.imp);
              return (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">
                      {r.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
                      <span className="font-mono tabular-nums">
                        P{r.prob} × I{r.imp} = {meta.score}
                      </span>
                      {' · '}
                      Ação: {r.action || 'Não especificada'}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold whitespace-nowrap shrink-0 ${meta.textClass}`}
                  >
                    Risco {meta.level}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Occurrences Section */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">
          Registro Interno de Ocorrências
        </h2>

        <form
          onSubmit={handleOccurrenceSubmit}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 no-print"
        >
          <select
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-2 focus-visible:outline-teal-700"
            value={oForm.category}
            onChange={(e) =>
              setOForm({
                ...oForm,
                category: e.target.value as OccurrenceRecord['category'],
              })
            }
          >
            <option value="Ocorrência interna">Ocorrência interna</option>
            <option value="Queixa técnica">Queixa técnica</option>
            <option value="Evento adverso">Evento adverso</option>
          </select>
          <input
            className="lg:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Descrição da ocorrência *"
            value={oForm.desc}
            onChange={(e) => setOForm({ ...oForm, desc: e.target.value })}
            required
          />
          <input
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Ação imediata"
            value={oForm.action}
            onChange={(e) => setOForm({ ...oForm, action: e.target.value })}
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 dark:bg-slate-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:hover:bg-slate-600 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Registrar</span>
          </button>
        </form>

        {occurrences.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Nenhuma ocorrência registrada para este estabelecimento.
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 print:bg-white print:border-slate-300 divide-y divide-slate-200 dark:divide-slate-800 print:divide-slate-200">
            {occurrences.map((o) => (
              <div key={o.id} className="px-5 py-4 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 print:text-slate-900">
                    {o.category}
                  </span>
                  {o.createdAt ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {o.createdAt}
                      </span>
                    </>
                  ) : null}
                </div>
                <p className="text-sm text-slate-900 dark:text-slate-100 print:text-slate-900">{o.desc}</p>
                {o.action ? (
                  <p className="text-xs text-slate-600 dark:text-slate-400 print:text-slate-700">
                    Ação imediata: {o.action}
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
