import { useState, type FormEvent } from 'react';
import { ArrowRight, Building2, Check, Plus } from 'lucide-react';
import { DISCLAIMERS } from '../data/seed';
import type {
  ChecklistItem,
  ClientEstablishment,
  Equipment,
  GedDocument,
  MaintenanceItem,
  PlanCode,
  RiskItem,
  TabKey,
} from '../types/domain';
import { getDocStatus, getMaintBadge, getRiskMeta } from '../utils/compliance';

interface DashboardViewProps {
  activeClient: ClientEstablishment;
  equipment: Equipment[];
  maintenances: MaintenanceItem[];
  documents: GedDocument[];
  checklist: ChecklistItem[];
  risks: RiskItem[];
  onNavigate: (tab: TabKey) => void;
}

export function DashboardView({
  activeClient,
  equipment,
  maintenances,
  documents,
  checklist,
  risks,
  onNavigate,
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
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Visão Geral — {activeClient.tradeName}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-mono tabular-nums">{activeClient.cnpj}</span>
            <span aria-hidden="true">·</span>
            <span>{activeClient.address}</span>
            <span aria-hidden="true">·</span>
            <span>Plano {activeClient.plan}</span>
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
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-slate-300"
        >
          <p className="text-xs font-medium text-slate-500">
            Equipamentos ativos
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-slate-900">
            {equipment.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Rastreabilidade por setor
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('manutencoes')}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-slate-300"
        >
          <p className="text-xs font-medium text-slate-500">
            Manutenções atrasadas
          </p>
          <p
            className={`mt-2 font-mono text-3xl font-semibold tabular-nums ${
              overdueMaint.length > 0 ? 'text-red-700' : 'text-slate-900'
            }`}
          >
            {overdueMaint.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            De <span className="font-mono tabular-nums">{maintenances.length}</span> agendadas
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('documentos')}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-slate-300"
        >
          <p className="text-xs font-medium text-slate-500">
            Documentos vencidos
          </p>
          <p
            className={`mt-2 font-mono text-3xl font-semibold tabular-nums ${
              expiredDocs.length > 0 ? 'text-amber-700' : 'text-slate-900'
            }`}
          >
            {expiredDocs.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            <span className="font-mono tabular-nums">{expiringOrExpiredDocs.length}</span> requerem atenção
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('checklist')}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-slate-300"
        >
          <p className="text-xs font-medium text-slate-500">
            Aderência RDC nº 509/2021
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-teal-700">
            {adherence}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            <span className="font-mono tabular-nums">{compliantCount}</span> de{' '}
            <span className="font-mono tabular-nums">{checklist.length}</span> itens atendidos
          </p>
        </button>
      </div>

      {/* Actionable Operational Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Agenda de Manutenções e Calibrações
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('manutencoes')}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap"
            >
              Ver todas
            </button>
          </div>
          {maintenances.length === 0 ? (
            <div className="px-5 py-8 text-center text-xs text-slate-500">
              Nenhuma manutenção agendada para este estabelecimento.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {maintenances.slice(0, 4).map((m) => {
                const badge = getMaintBadge(m.nextDueDate, m.completedAt);
                const eq = equipment.find((e) => e.id === m.equipmentId);
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-4 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {m.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {m.type}
                        {eq ? ` · ${eq.name}` : ''}
                        {' · '}
                        <span className="font-mono tabular-nums">{m.nextDueDate}</span>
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

        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Validades Documentais (GED) e Riscos
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('documentos')}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap"
            >
              Gerenciar GED
            </button>
          </div>
          {documents.length === 0 && criticalRisks.length === 0 ? (
            <div className="px-5 py-8 text-center text-xs text-slate-500">
              Nenhum documento ou risco crítico registrado até o momento.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {documents.slice(0, 3).map((d) => {
                const st = getDocStatus(d.expiresAt);
                return (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-4 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {d.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {d.category}
                        {d.expiresAt ? (
                          <>
                            {' · '}Validade{' '}
                            <span className="font-mono tabular-nums">{d.expiresAt}</span>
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
              {risks.slice(0, 2).map((r) => {
                const meta = getRiskMeta(r.prob, r.imp);
                return (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-4 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        Risco: {r.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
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

      {/* Regulatory Disclaimers */}
      <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-5 py-4 text-xs leading-relaxed text-amber-950 space-y-1.5">
        <p>{DISCLAIMERS.resp}</p>
        <p className="text-amber-900/90">{DISCLAIMERS.noGov}</p>
      </div>
    </div>
  );
}

interface ClientsViewProps {
  clients: ClientEstablishment[];
  activeClientId: string;
  onSelectClient: (id: string) => void;
  onAddClient: (client: Omit<ClientEstablishment, 'id'>) => void;
}

export function ClientsView({
  clients,
  activeClientId,
  onSelectClient,
  onAddClient,
}: ClientsViewProps) {
  const [tradeName, setTradeName] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [address, setAddress] = useState('');
  const [plan, setPlan] = useState<PlanCode>('PRO');
  const [gateway, setGateway] = useState<'STRIPE' | 'ASAAS'>('ASAAS');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!tradeName.trim() || !cnpj.trim() || !address.trim()) return;
    onAddClient({
      tradeName: tradeName.trim(),
      cnpj: cnpj.trim(),
      address: address.trim(),
      plan,
      gateway,
      subStatus: 'ACTIVE',
    });
    setTradeName('');
    setCnpj('');
    setAddress('');
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Estabelecimentos e Clientes
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Gerencie clínicas e consultórios multi-tenant com isolamento por estabelecimento ativo.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
      >
        <h2 className="text-sm font-semibold text-slate-900">
          Cadastrar novo estabelecimento
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <input
            className="lg:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Nome fantasia / Razão social *"
            value={tradeName}
            onChange={(e) => setTradeName(e.target.value)}
            required
          />
          <input
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="CNPJ *"
            value={cnpj}
            onChange={(e) => setCnpj(e.target.value)}
            required
          />
          <input
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-teal-700"
            placeholder="Endereço completo *"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />
          <select
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-teal-700"
            value={plan}
            onChange={(e) => setPlan(e.target.value as PlanCode)}
          >
            <option value="BASIC">Plano Básico</option>
            <option value="PRO">Plano Profissional</option>
            <option value="ENTERPRISE">Plano Empresarial</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Adicionar</span>
          </button>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-600">
          <span>Gateway de cobrança:</span>
          <button
            type="button"
            onClick={() => setGateway('ASAAS')}
            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
              gateway === 'ASAAS'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            ASAAS
          </button>
          <button
            type="button"
            onClick={() => setGateway('STRIPE')}
            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
              gateway === 'STRIPE'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            STRIPE
          </button>
        </div>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200">
        {clients.map((c) => {
          const isActive = activeClientId === c.id;
          return (
            <div
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {c.tradeName}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums">{c.cnpj}</span>
                    <span aria-hidden="true">·</span>
                    <span>{c.address}</span>
                    <span aria-hidden="true">·</span>
                    <span>Plano {c.plan}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {c.gateway} ({c.subStatus === 'ACTIVE' ? 'Ativo' : 'Pendente'})
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectClient(c.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-teal-700 text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {isActive && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>{isActive ? 'Estabelecimento Ativo' : 'Selecionar'}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
