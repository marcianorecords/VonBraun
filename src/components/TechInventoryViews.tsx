import { useState, type FormEvent } from 'react';
import { CheckCircle2, MapPin, Plus, Search } from 'lucide-react';
import type {
  ClientEstablishment,
  Equipment,
  GedDocument,
  MaintenanceItem,
} from '../types/domain';
import { getDocStatus, getMaintBadge } from '../utils/compliance';
import {
  PrintReportFooter,
  PrintReportHeader,
  ScreenToolbar,
} from './PrintReportShell';

interface EquipmentViewProps {
  activeClient: ClientEstablishment;
  equipment: Equipment[];
  maintenances: MaintenanceItem[];
  onAddEquipment: (data: {
    name: string;
    category: string;
    location: string;
    anvisa: string;
  }) => void;
  onMoveEquipment: (
    id: string,
    newLocation: string,
    status: Equipment['status']
  ) => void;
  onBackToMenu: () => void;
}

export function EquipmentView({
  activeClient,
  equipment,
  maintenances,
  onAddEquipment,
  onMoveEquipment,
  onBackToMenu,
}: EquipmentViewProps) {
  const [eqForm, setEqForm] = useState({
    name: '',
    category: '',
    location: '',
    anvisa: '',
  });
  const [filter, setFilter] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [moveLocation, setMoveLocation] = useState('');
  const [moveStatus, setMoveStatus] = useState<Equipment['status']>('Ativo');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!eqForm.name.trim() || !eqForm.category.trim() || !eqForm.location.trim()) {
      return;
    }
    onAddEquipment({
      name: eqForm.name.trim(),
      category: eqForm.category.trim(),
      location: eqForm.location.trim(),
      anvisa: eqForm.anvisa.trim(),
    });
    setEqForm({ name: '', category: '', location: '', anvisa: '' });
  }

  const filtered = equipment.filter((eq) => {
    const q = filter.trim().toLowerCase();
    if (!q) return true;
    return (
      eq.name.toLowerCase().includes(q) ||
      eq.category.toLowerCase().includes(q) ||
      eq.location.toLowerCase().includes(q) ||
      eq.anvisa.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <ScreenToolbar
        onBackToMenu={onBackToMenu}
        onPrint={() => window.print()}
        printLabel="Imprimir Inventário / PDF"
      />

      <PrintReportHeader
        reportTitle="Relatório de Equipamentos e Dados Vinculados"
        activeClient={activeClient}
        subtitle="Inventário tecnológico, manutenções vinculadas e histórico de rastreabilidade"
      />

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Equipamentos e Rastreabilidade
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Inventário tecnológico, registro ANVISA, manutenções vinculadas e histórico de movimentações.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Filtrar equipamentos..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 no-print"
      >
        <input
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
          placeholder="Nome do equipamento *"
          value={eqForm.name}
          onChange={(e) => setEqForm({ ...eqForm, name: e.target.value })}
          required
        />
        <input
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
          placeholder="Categoria *"
          value={eqForm.category}
          onChange={(e) => setEqForm({ ...eqForm, category: e.target.value })}
          required
        />
        <input
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
          placeholder="Localização / Setor *"
          value={eqForm.location}
          onChange={(e) => setEqForm({ ...eqForm, location: e.target.value })}
          required
        />
        <input
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
          placeholder="Registro ANVISA"
          value={eqForm.anvisa}
          onChange={(e) => setEqForm({ ...eqForm, anvisa: e.target.value })}
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Cadastrar</span>
        </button>
      </form>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-10 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Nenhum equipamento encontrado.
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Cadastre o primeiro equipamento no formulário acima para iniciar a rastreabilidade.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 print:bg-white print:border-slate-300 divide-y divide-slate-200 dark:divide-slate-800 print:divide-slate-200">
          {filtered.map((eq) => {
            const isEditing = editingId === eq.id;
            const linkedMaint = maintenances.filter(
              (m) => m.equipmentId === eq.id
            );

            return (
              <div key={eq.id} className="p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">
                        {eq.name}
                      </h3>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                        ·
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          eq.status === 'Ativo'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : eq.status === 'Em manutenção'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {eq.status}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
                      <span>{eq.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>Local: {eq.location}</span>
                      {eq.anvisa ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            Reg. ANVISA{' '}
                            <span className="font-mono tabular-nums">
                              {eq.anvisa}
                            </span>
                          </span>
                        </>
                      ) : null}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (isEditing) {
                        setEditingId(null);
                      } else {
                        setEditingId(eq.id);
                        setMoveLocation(eq.location);
                        setMoveStatus(eq.status);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 no-print"
                  >
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isEditing ? 'Cancelar' : 'Movimentar / Status'}</span>
                  </button>
                </div>

                {isEditing && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 no-print">
                    <input
                      className="flex-1 min-w-[200px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                      value={moveLocation}
                      onChange={(e) => setMoveLocation(e.target.value)}
                      placeholder="Nova localização"
                    />
                    <select
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                      value={moveStatus}
                      onChange={(e) =>
                        setMoveStatus(e.target.value as Equipment['status'])
                      }
                    >
                      <option value="Ativo">Ativo</option>
                      <option value="Em manutenção">Em manutenção</option>
                      <option value="Inativo">Inativo</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        if (!moveLocation.trim()) return;
                        onMoveEquipment(eq.id, moveLocation.trim(), moveStatus);
                        setEditingId(null);
                      }}
                      className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 whitespace-nowrap"
                    >
                      Salvar alteração
                    </button>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 print:border-slate-200 grid grid-cols-1 gap-3 md:grid-cols-2 text-xs text-slate-600 dark:text-slate-400 print:text-slate-700">
                  <div className="space-y-1">
                    <p className="font-medium text-slate-700 dark:text-slate-300 print:text-slate-800">
                      Histórico de rastreabilidade:
                    </p>
                    {eq.history.map((h, idx) => (
                      <p
                        key={`${eq.id}-hist-${idx}`}
                        className="flex items-baseline gap-2"
                      >
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                          {h.date}
                        </span>
                        <span>{h.text}</span>
                      </p>
                    ))}
                  </div>

                  <div className="space-y-1">
                    <p className="font-medium text-slate-700 dark:text-slate-300 print:text-slate-800">
                      Manutenções vinculadas ({linkedMaint.length}):
                    </p>
                    {linkedMaint.length === 0 ? (
                      <p className="text-slate-400 dark:text-slate-500">
                        Nenhuma manutenção vinculada a este equipamento.
                      </p>
                    ) : (
                      linkedMaint.map((m) => {
                        const b = getMaintBadge(m.nextDueDate, m.completedAt);
                        return (
                          <p
                            key={m.id}
                            className="flex items-baseline justify-between gap-2"
                          >
                            <span>
                              {m.type}: {m.title} (
                              <span className="font-mono tabular-nums">
                                {m.nextDueDate}
                              </span>
                              )
                            </span>
                            <span className={`font-semibold shrink-0 ${b.textClass}`}>
                              {b.text}
                            </span>
                          </p>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <PrintReportFooter />
    </div>
  );
}

interface MaintenancesViewProps {
  activeClient: ClientEstablishment;
  equipment: Equipment[];
  maintenances: MaintenanceItem[];
  onAddMaintenance: (data: {
    equipmentId: string;
    type: MaintenanceItem['type'];
    title: string;
    nextDueDate: string;
  }) => void;
  onCompleteMaintenance: (id: string) => void;
  onBackToMenu: () => void;
}

export function MaintenancesView({
  activeClient,
  equipment,
  maintenances,
  onAddMaintenance,
  onCompleteMaintenance,
  onBackToMenu,
}: MaintenancesViewProps) {
  const [mForm, setMForm] = useState<{
    equipmentId: string;
    type: MaintenanceItem['type'];
    title: string;
    nextDueDate: string;
  }>({
    equipmentId: equipment[0]?.id || '',
    type: 'Preventiva',
    title: '',
    nextDueDate: '',
  });
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OVERDUE' | 'PENDING'>(
    'ALL'
  );

  const effectiveEquipmentId = equipment.some(
    (eq) => eq.id === mForm.equipmentId
  )
    ? mForm.equipmentId
    : equipment[0]?.id || '';

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!effectiveEquipmentId || !mForm.title.trim() || !mForm.nextDueDate) return;
    onAddMaintenance({
      equipmentId: effectiveEquipmentId,
      type: mForm.type,
      title: mForm.title.trim(),
      nextDueDate: mForm.nextDueDate,
    });
    setMForm({ ...mForm, title: '', nextDueDate: '' });
  }

  const visibleMaint = maintenances.filter((m) => {
    const meta = getMaintBadge(m.nextDueDate, m.completedAt);
    if (statusFilter === 'OVERDUE') return meta.overdue;
    if (statusFilter === 'PENDING') return !m.completedAt;
    return true;
  });

  return (
    <div className="space-y-6">
      <ScreenToolbar
        onBackToMenu={onBackToMenu}
        onPrint={() => window.print()}
        printLabel="Imprimir Agenda / PDF"
      />

      <PrintReportHeader
        reportTitle="Relatório de Manutenções e Calibrações"
        activeClient={activeClient}
        subtitle="Atividades preventivas, corretivas e metrológicas com equipamentos vinculados"
      />

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Manutenções e Calibrações
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Controle preventivo, corretivo e metrológico vinculado ao parque de equipamentos.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 p-1">
          {[
            ['ALL', 'Todas'],
            ['PENDING', 'Em aberto'],
            ['OVERDUE', 'Atrasadas'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() =>
                setStatusFilter(key as 'ALL' | 'OVERDUE' | 'PENDING')
              }
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === key
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 no-print"
      >
        <select
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-2 focus-visible:outline-teal-700"
          value={effectiveEquipmentId}
          onChange={(e) => setMForm({ ...mForm, equipmentId: e.target.value })}
          disabled={equipment.length === 0}
        >
          {equipment.length === 0 ? (
            <option value="">Cadastre um equipamento primeiro</option>
          ) : (
            equipment.map((eq) => (
              <option key={eq.id} value={eq.id}>
                {eq.name}
              </option>
            ))
          )}
        </select>

        <select
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-2 focus-visible:outline-teal-700"
          value={mForm.type}
          onChange={(e) =>
            setMForm({
              ...mForm,
              type: e.target.value as MaintenanceItem['type'],
            })
          }
        >
          <option value="Preventiva">Preventiva</option>
          <option value="Corretiva">Corretiva</option>
          <option value="Calibração">Calibração</option>
        </select>

        <input
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
          placeholder="Descrição da atividade *"
          value={mForm.title}
          onChange={(e) => setMForm({ ...mForm, title: e.target.value })}
          required
        />

        <input
          type="date"
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-2 focus-visible:outline-teal-700"
          value={mForm.nextDueDate}
          onChange={(e) => setMForm({ ...mForm, nextDueDate: e.target.value })}
          required
        />

        <button
          type="submit"
          disabled={equipment.length === 0}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Agendar</span>
        </button>
      </form>

      {visibleMaint.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-10 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Nenhuma manutenção encontrada com este filtro.
          </p>
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800 print:hidden">
            {visibleMaint.map((m) => {
              const b = getMaintBadge(m.nextDueDate, m.completedAt);
              const eq = equipment.find((e) => e.id === m.equipmentId);
              return (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {m.title}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{m.type}</span>
                      {eq ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {eq.name} ({eq.location})
                          </span>
                          {eq.anvisa ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                ANVISA {eq.anvisa}
                              </span>
                            </>
                          ) : null}
                        </>
                      ) : null}
                      <span aria-hidden="true">·</span>
                      <span>
                        Vencimento:{' '}
                        <span className="font-mono tabular-nums">
                          {m.nextDueDate}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span
                      className={`text-xs font-semibold whitespace-nowrap ${b.textClass}`}
                    >
                      {b.text}
                    </span>
                    {!m.completedAt && (
                      <button
                        type="button"
                        onClick={() => onCompleteMaintenance(m.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
                      >
                        <CheckCircle2
                          className="h-3.5 w-3.5 text-teal-700 dark:text-teal-300"
                          aria-hidden="true"
                        />
                        <span>Concluir</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="hidden print:block rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-300 bg-slate-50 text-slate-700">
                <tr>
                  <th className="px-3 py-2 font-semibold">Atividade</th>
                  <th className="px-3 py-2 font-semibold">Tipo</th>
                  <th className="px-3 py-2 font-semibold">Equipamento Vinculado</th>
                  <th className="px-3 py-2 font-semibold">Setor / ANVISA</th>
                  <th className="px-3 py-2 font-semibold">Vencimento</th>
                  <th className="px-3 py-2 font-semibold">Situação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {visibleMaint.map((m) => {
                  const b = getMaintBadge(m.nextDueDate, m.completedAt);
                  const eq = equipment.find((e) => e.id === m.equipmentId);
                  return (
                    <tr key={m.id}>
                      <td className="px-3 py-2 font-medium text-slate-900">
                        {m.title}
                      </td>
                      <td className="px-3 py-2 text-slate-700">{m.type}</td>
                      <td className="px-3 py-2 text-slate-800">
                        {eq ? eq.name : '—'}
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {eq ? `${eq.location} · ${eq.anvisa || '—'}` : '—'}
                      </td>
                      <td className="px-3 py-2 font-mono tabular-nums text-slate-700">
                        {m.nextDueDate}
                      </td>
                      <td className={`px-3 py-2 font-semibold ${b.textClass}`}>
                        {b.text}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <PrintReportFooter />
    </div>
  );
}

interface DocumentsViewProps {
  activeClient: ClientEstablishment;
  documents: GedDocument[];
  onAddDocument: (data: {
    category: GedDocument['category'];
    title: string;
    expiresAt: string;
    fileRef: string;
  }) => void;
  onBackToMenu: () => void;
}

export function DocumentsView({
  activeClient,
  documents,
  onAddDocument,
  onBackToMenu,
}: DocumentsViewProps) {
  const [dForm, setDForm] = useState<{
    category: GedDocument['category'];
    title: string;
    expiresAt: string;
    fileRef: string;
  }>({
    category: 'Certificados e Calibrações',
    title: '',
    expiresAt: '',
    fileRef: '',
  });
  const [docFilter, setDocFilter] = useState<
    'ALL' | 'EXPIRED' | 'EXPIRING_SOON'
  >('ALL');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!dForm.title.trim()) return;
    onAddDocument({
      category: dForm.category,
      title: dForm.title.trim(),
      expiresAt: dForm.expiresAt,
      fileRef: dForm.fileRef.trim(),
    });
    setDForm({ ...dForm, title: '', expiresAt: '', fileRef: '' });
  }

  const visibleDocs = documents.filter((d) => {
    const code = getDocStatus(d.expiresAt).code;
    if (docFilter === 'EXPIRED') return code === 'EXPIRED';
    if (docFilter === 'EXPIRING_SOON')
      return code === 'EXPIRED' || code === 'EXPIRING_SOON';
    return true;
  });

  return (
    <div className="space-y-6">
      <ScreenToolbar
        onBackToMenu={onBackToMenu}
        onPrint={() => window.print()}
        printLabel="Imprimir Lista GED / PDF"
      />

      <PrintReportHeader
        reportTitle="Relatório de Documentos (GED) e Validades"
        activeClient={activeClient}
        subtitle="Certificados, manuais, POPs, planos e laudos vinculados à unidade"
      />

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Documentos (GED) e Validades
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Repositório estruturado de certificados, manuais, POPs, planos e laudos técnicos.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 p-1">
          {[
            ['ALL', 'Todos'],
            ['EXPIRING_SOON', 'Vencendo / Vencidos'],
            ['EXPIRED', 'Vencidos'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() =>
                setDocFilter(key as 'ALL' | 'EXPIRED' | 'EXPIRING_SOON')
              }
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                docFilter === key
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 no-print"
      >
        <select
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-2 focus-visible:outline-teal-700"
          value={dForm.category}
          onChange={(e) =>
            setDForm({
              ...dForm,
              category: e.target.value as GedDocument['category'],
            })
          }
        >
          <option value="Certificados e Calibrações">
            Certificados e Calibrações
          </option>
          <option value="Manuais e POPs">Manuais e POPs</option>
          <option value="Planos e Normas">Planos e Normas</option>
          <option value="Laudos e Registros">Laudos e Registros</option>
        </select>

        <input
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
          placeholder="Nome do documento *"
          value={dForm.title}
          onChange={(e) => setDForm({ ...dForm, title: e.target.value })}
          required
        />

        <input
          type="date"
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-2 focus-visible:outline-teal-700"
          value={dForm.expiresAt}
          onChange={(e) => setDForm({ ...dForm, expiresAt: e.target.value })}
          aria-label="Data de validade"
        />

        <input
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
          placeholder="Ref. / caminho do arquivo"
          value={dForm.fileRef}
          onChange={(e) => setDForm({ ...dForm, fileRef: e.target.value })}
        />

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Salvar</span>
        </button>
      </form>

      {visibleDocs.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-10 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Nenhum documento encontrado neste filtro.
          </p>
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800 print:hidden">
            {visibleDocs.map((d) => {
              const st = getDocStatus(d.expiresAt);
              return (
                <div
                  key={d.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {d.title}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{d.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{d.fileRef}</span>
                      {d.expiresAt ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            Validade:{' '}
                            <span className="font-mono tabular-nums">
                              {d.expiresAt}
                            </span>
                          </span>
                        </>
                      ) : null}
                    </div>
                  </div>

                  <span
                    className={`text-xs font-semibold whitespace-nowrap shrink-0 ${st.textClass}`}
                  >
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="hidden print:block rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-300 bg-slate-50 text-slate-700">
                <tr>
                  <th className="px-3 py-2 font-semibold">Documento</th>
                  <th className="px-3 py-2 font-semibold">Categoria</th>
                  <th className="px-3 py-2 font-semibold">Referência / Arquivo</th>
                  <th className="px-3 py-2 font-semibold">Validade</th>
                  <th className="px-3 py-2 font-semibold">Situação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {visibleDocs.map((d) => {
                  const st = getDocStatus(d.expiresAt);
                  return (
                    <tr key={d.id}>
                      <td className="px-3 py-2 font-medium text-slate-900">
                        {d.title}
                      </td>
                      <td className="px-3 py-2 text-slate-700">{d.category}</td>
                      <td className="px-3 py-2 font-mono text-slate-600">
                        {d.fileRef}
                      </td>
                      <td className="px-3 py-2 font-mono tabular-nums text-slate-700">
                        {d.expiresAt || 'Sem validade'}
                      </td>
                      <td className={`px-3 py-2 font-semibold ${st.textClass}`}>
                        {st.label}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <PrintReportFooter />
    </div>
  );
}
