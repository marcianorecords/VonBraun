import { useState, type FormEvent } from 'react';
import { ArrowRight, Building2, Check, Pencil, Plus, X } from 'lucide-react';
import { DISCLAIMERS } from '../data/seed';
import type {
  ChecklistItem,
  ClientEstablishment,
  Equipment,
  GedDocument,
  MaintenanceItem,
  RiskItem,
  TabKey,
  TrainingRecord,
} from '../types/domain';
import { getDocStatus, getMaintBadge, getRiskMeta } from '../utils/compliance';
import {
  PrintReportFooter,
  PrintReportHeader,
  ScreenToolbar,
} from './PrintReportShell';

interface DashboardViewProps {
  activeClient: ClientEstablishment;
  equipment: Equipment[];
  maintenances: MaintenanceItem[];
  documents: GedDocument[];
  checklist: ChecklistItem[];
  risks: RiskItem[];
  onNavigate: (tab: TabKey) => void;
  onBackToMenu: () => void;
}

export function DashboardView({
  activeClient,
  equipment,
  maintenances,
  documents,
  checklist,
  risks,
  onNavigate,
  onBackToMenu,
}: DashboardViewProps) {
  const overdueMaint = maintenances.filter(
    (m) => getMaintBadge(m.nextDueDate, m.completedAt).overdue
  );
  const expiringOrExpiredDocs = documents.filter((d) => {
    const code = getDocStatus(d.expiresAt).code;
    return code === 'EXPIRED' || code === 'EXPIRING_SOON';
  });
  const expiredDocs = documents.filter(
    (d) => getDocStatus(d.expiresAt).code === 'EXPIRED'
  );
  const criticalRisks = risks.filter((r) => r.prob * r.imp >= 16);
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
        printLabel="Imprimir Relatório / PDF"
      />

      <PrintReportHeader
        reportTitle="Relatório Executivo — Visão Geral da Unidade"
        activeClient={activeClient}
        subtitle="Indicadores consolidados e registros vinculados ao estabelecimento"
      />

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Dashboard Geral — {activeClient.tradeName}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{activeClient.legalName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{activeClient.cnpj}</span>
            <span aria-hidden="true">·</span>
            <span>Resp.: {activeClient.technicalResponsible || '—'}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('fiscalizacao')}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
        >
          <span>Abrir Modo Fiscalização</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* 4-column KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('equipamentos')}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 print:bg-white print:border-slate-300 p-5 text-left transition-colors hover:border-slate-300 dark:hover:border-slate-700"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 print:text-slate-600">
            Equipamentos ativos
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-slate-100 print:text-slate-900">
            {equipment.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
            Rastreabilidade por setor
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('manutencoes')}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 print:bg-white print:border-slate-300 p-5 text-left transition-colors hover:border-slate-300 dark:hover:border-slate-700"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 print:text-slate-600">
            Manutenções atrasadas
          </p>
          <p
            className={`mt-2 font-mono text-3xl font-semibold tabular-nums ${
              overdueMaint.length > 0
                ? 'text-red-700 dark:text-red-400 print:text-red-700'
                : 'text-slate-900 dark:text-slate-100 print:text-slate-900'
            }`}
          >
            {overdueMaint.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
            De <span className="font-mono tabular-nums">{maintenances.length}</span> agendadas
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('documentos')}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 print:bg-white print:border-slate-300 p-5 text-left transition-colors hover:border-slate-300 dark:hover:border-slate-700"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 print:text-slate-600">
            Documentos vencidos
          </p>
          <p
            className={`mt-2 font-mono text-3xl font-semibold tabular-nums ${
              expiredDocs.length > 0
                ? 'text-amber-700 dark:text-amber-400 print:text-amber-700'
                : 'text-slate-900 dark:text-slate-100 print:text-slate-900'
            }`}
          >
            {expiredDocs.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
            <span className="font-mono tabular-nums">
              {expiringOrExpiredDocs.length}
            </span>{' '}
            requerem atenção
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('checklist')}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 print:bg-white print:border-slate-300 p-5 text-left transition-colors hover:border-slate-300 dark:hover:border-slate-700"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 print:text-slate-600">
            Aderência RDC nº 509/2021
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-teal-700 dark:text-teal-300 print:text-teal-700">
            {adherence}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
            <span className="font-mono tabular-nums">{compliantCount}</span> de{' '}
            <span className="font-mono tabular-nums">{checklist.length}</span>{' '}
            itens atendidos
          </p>
        </button>
      </div>

      {/* Actionable Operational Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 print:bg-white print:border-slate-300">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 print:border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">
              Agenda de Manutenções e Calibrações ({maintenances.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('manutencoes')}
              className="text-xs font-medium text-teal-700 dark:text-teal-300 hover:text-teal-800 dark:hover:text-teal-200 whitespace-nowrap no-print"
            >
              Ver todas
            </button>
          </div>
          {maintenances.length === 0 ? (
            <div className="px-5 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Nenhuma manutenção agendada para este estabelecimento.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-slate-200">
              {maintenances.map((m) => {
                const badge = getMaintBadge(m.nextDueDate, m.completedAt);
                const eq = equipment.find((e) => e.id === m.equipmentId);
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-4 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100 print:text-slate-900">
                        {m.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
                        {m.type}
                        {eq ? ` · Equip.: ${eq.name} (${eq.location})` : ''}
                        {' · '}
                        <span className="font-mono tabular-nums">
                          {m.nextDueDate}
                        </span>
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badge.textClass}`}
                    >
                      {badge.text}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 print:bg-white print:border-slate-300">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 print:border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">
              Validades Documentais (GED) e Riscos
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('documentos')}
              className="text-xs font-medium text-teal-700 dark:text-teal-300 hover:text-teal-800 dark:hover:text-teal-200 whitespace-nowrap no-print"
            >
              Gerenciar GED
            </button>
          </div>
          {documents.length === 0 && criticalRisks.length === 0 ? (
            <div className="px-5 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Nenhum documento ou risco crítico registrado até o momento.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-slate-200">
              {documents.map((d) => {
                const st = getDocStatus(d.expiresAt);
                return (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-4 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100 print:text-slate-900">
                        {d.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
                        {d.category}
                        {d.expiresAt ? (
                          <>
                            {' · '}Validade{' '}
                            <span className="font-mono tabular-nums">
                              {d.expiresAt}
                            </span>
                          </>
                        ) : null}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold whitespace-nowrap shrink-0 ${st.textClass}`}
                    >
                      {st.label}
                    </span>
                  </div>
                );
              })}
              {risks.map((r) => {
                const meta = getRiskMeta(r.prob, r.imp);
                return (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-4 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100 print:text-slate-900">
                        Risco: {r.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
                        Matriz{' '}
                        <span className="font-mono tabular-nums">
                          P{r.prob} × I{r.imp} ({meta.score})
                        </span>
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
      </div>

      {/* Linked Equipment Overview for Print Report */}
      {equipment.length > 0 && (
        <section className="hidden print:block rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Equipamentos Vinculados ({equipment.length})
            </h2>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2 font-semibold">Equipamento</th>
                <th className="px-4 py-2 font-semibold">Categoria</th>
                <th className="px-4 py-2 font-semibold">Localização</th>
                <th className="px-4 py-2 font-semibold">ANVISA</th>
                <th className="px-4 py-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {equipment.map((eq) => (
                <tr key={eq.id}>
                  <td className="px-4 py-2 font-medium text-slate-900">{eq.name}</td>
                  <td className="px-4 py-2 text-slate-600">{eq.category}</td>
                  <td className="px-4 py-2 text-slate-600">{eq.location}</td>
                  <td className="px-4 py-2 font-mono tabular-nums text-slate-600">
                    {eq.anvisa || '—'}
                  </td>
                  <td className="px-4 py-2 font-semibold text-slate-800">{eq.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <div className="rounded-xl border border-amber-200/80 dark:border-amber-900/70 bg-amber-50/70 dark:bg-amber-950/40 px-5 py-4 text-xs leading-relaxed text-amber-950 dark:text-amber-200 space-y-1.5 no-print">
        <p>{DISCLAIMERS.resp}</p>
        <p className="text-amber-900/90 dark:text-amber-300/90">{DISCLAIMERS.noGov}</p>
      </div>

      <PrintReportFooter />
    </div>
  );
}

interface ClientsViewProps {
  clients: ClientEstablishment[];
  activeClient: ClientEstablishment;
  allEquipment: Equipment[];
  allMaintenances: MaintenanceItem[];
  allDocuments: GedDocument[];
  allTrainings: TrainingRecord[];
  allRisks: RiskItem[];
  onSelectClient: (id: string) => void;
  onAddClient: (client: Omit<ClientEstablishment, 'id'>) => void;
  onUpdateClient: (client: ClientEstablishment) => void;
  onBackToMenu: () => void;
}

const EMPTY_CLIENT_FORM = {
  tradeName: '',
  legalName: '',
  cnpj: '',
  stateRegistration: '',
  technicalResponsible: '',
  phone: '',
  email: '',
  address: '',
};

export function ClientsView({
  clients,
  activeClient,
  allEquipment,
  allMaintenances,
  allDocuments,
  allTrainings,
  allRisks,
  onSelectClient,
  onAddClient,
  onUpdateClient,
  onBackToMenu,
}: ClientsViewProps) {
  const [form, setForm] = useState(EMPTY_CLIENT_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);

  function startEdit(client: ClientEstablishment) {
    setEditingId(client.id);
    setForm({
      tradeName: client.tradeName,
      legalName: client.legalName,
      cnpj: client.cnpj,
      stateRegistration: client.stateRegistration,
      technicalResponsible: client.technicalResponsible,
      phone: client.phone,
      email: client.email,
      address: client.address,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_CLIENT_FORM);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.tradeName.trim() || !form.cnpj.trim() || !form.address.trim()) {
      return;
    }

    const payload = {
      tradeName: form.tradeName.trim(),
      legalName: form.legalName.trim() || form.tradeName.trim(),
      cnpj: form.cnpj.trim(),
      stateRegistration: form.stateRegistration.trim(),
      technicalResponsible: form.technicalResponsible.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
    };

    if (editingId) {
      onUpdateClient({ id: editingId, ...payload });
      setEditingId(null);
    } else {
      onAddClient(payload);
    }
    setForm(EMPTY_CLIENT_FORM);
  }

  return (
    <div className="space-y-6">
      <ScreenToolbar
        onBackToMenu={onBackToMenu}
        onPrint={() => window.print()}
        printLabel="Imprimir Cadastro / PDF"
      />

      <PrintReportHeader
        reportTitle="Relatório de Estabelecimentos e Dados Cadastrais"
        activeClient={activeClient}
        subtitle="Lista completa de unidades cadastradas e respectivos quantitativos vinculados"
      />

      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 no-print">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Estabelecimentos e Dados Cadastrais
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Cadastre ou edite Razão Social, CNPJ, alvará, responsável técnico, contatos e endereço de cada unidade.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 no-print"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {editingId
              ? 'Editar dados cadastrais do estabelecimento'
              : 'Cadastrar novo estabelecimento'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cancelar edição</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Nome fantasia / Unidade *"
            value={form.tradeName}
            onChange={(e) => setForm({ ...form, tradeName: e.target.value })}
            required
          />
          <input
            className="lg:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Razão Social completa"
            value={form.legalName}
            onChange={(e) => setForm({ ...form, legalName: e.target.value })}
          />
          <input
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="CNPJ *"
            value={form.cnpj}
            onChange={(e) => setForm({ ...form, cnpj: e.target.value })}
            required
          />
          <input
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Registro / Alvará / IE"
            value={form.stateRegistration}
            onChange={(e) =>
              setForm({ ...form, stateRegistration: e.target.value })
            }
          />
          <input
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Responsável Técnico / Gestor"
            value={form.technicalResponsible}
            onChange={(e) =>
              setForm({ ...form, technicalResponsible: e.target.value })
            }
          />
          <input
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Telefone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <input
            type="email"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="E-mail"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            className="sm:col-span-2 lg:col-span-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Endereço completo *"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            required
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{editingId ? 'Salvar alterações' : 'Adicionar'}</span>
          </button>
        </div>
      </form>

      {/* Screen list */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800 print:hidden">
        {clients.map((c) => {
          const isActive = activeClient.id === c.id;
          const eqCount = allEquipment.filter((e) => e.clientId === c.id).length;
          const maintCount = allMaintenances.filter(
            (m) => m.clientId === c.id
          ).length;
          const docCount = allDocuments.filter((d) => d.clientId === c.id).length;
          const trainCount = allTrainings.filter((t) => t.clientId === c.id).length;
          const riskCount = allRisks.filter((r) => r.clientId === c.id).length;

          return (
            <div
              key={c.id}
              className="flex flex-wrap items-start justify-between gap-4 px-5 py-4"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="space-y-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {c.tradeName}
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-300">{c.legalName}</p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">{c.cnpj}</span>
                    {c.stateRegistration ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{c.stateRegistration}</span>
                      </>
                    ) : null}
                    {c.technicalResponsible ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Resp.: {c.technicalResponsible}</span>
                      </>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{c.address}</span>
                    {c.phone ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{c.phone}</span>
                      </>
                    ) : null}
                    {c.email ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{c.email}</span>
                      </>
                    ) : null}
                  </div>
                  <p className="pt-1 font-mono text-[11px] tabular-nums text-teal-800 dark:text-teal-300">
                    Vínculos: {eqCount} equip. · {maintCount} manut. · {docCount}{' '}
                    docs · {trainCount} trein. · {riskCount} riscos
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(c)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Editar</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectClient(c.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-teal-700 text-white'
                      : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  {isActive && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{isActive ? 'Unidade Ativa' : 'Selecionar'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Print Table */}
      <div className="hidden print:block rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-300 bg-slate-50 text-slate-700">
            <tr>
              <th className="px-3 py-2 font-semibold">Unidade / Razão Social</th>
              <th className="px-3 py-2 font-semibold">CNPJ / Registro</th>
              <th className="px-3 py-2 font-semibold">Resp. Técnico & Contato</th>
              <th className="px-3 py-2 font-semibold">Endereço</th>
              <th className="px-3 py-2 font-semibold text-right">Vínculos</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {clients.map((c) => {
              const eqCount = allEquipment.filter((e) => e.clientId === c.id).length;
              const maintCount = allMaintenances.filter(
                (m) => m.clientId === c.id
              ).length;
              const docCount = allDocuments.filter((d) => d.clientId === c.id).length;
              return (
                <tr key={c.id}>
                  <td className="px-3 py-2.5 align-top">
                    <p className="font-semibold text-slate-900">{c.tradeName}</p>
                    <p className="text-[11px] text-slate-600">{c.legalName}</p>
                  </td>
                  <td className="px-3 py-2.5 align-top">
                    <p className="font-mono tabular-nums text-slate-900">{c.cnpj}</p>
                    <p className="text-[11px] text-slate-600">
                      {c.stateRegistration || '—'}
                    </p>
                  </td>
                  <td className="px-3 py-2.5 align-top">
                    <p className="text-slate-900">{c.technicalResponsible || '—'}</p>
                    <p className="text-[11px] text-slate-600">
                      {c.phone || '—'} {c.email ? `· ${c.email}` : ''}
                    </p>
                  </td>
                  <td className="px-3 py-2.5 align-top text-slate-700">
                    {c.address}
                  </td>
                  <td className="px-3 py-2.5 align-top text-right font-mono tabular-nums text-slate-800">
                    {eqCount} eq · {maintCount} man · {docCount} doc
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <PrintReportFooter />
    </div>
  );
}
