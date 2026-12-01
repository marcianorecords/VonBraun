import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  Bot,
  Building2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Home,
  LayoutDashboard,
  Moon,
  Network,
  Palette,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Wifi,
  WifiOff,
  Wrench,
} from 'lucide-react';
import {
  ChecklistView,
  RisksView,
  TrainingsView,
} from './components/ComplianceAndRiskViews';
import {
  AssistantView,
  GovernanceView,
  InspectionView,
  TutorialView,
} from './components/InspectionAndGovernanceViews';
import { MainMenuView } from './components/MainMenuView';
import { ClientsView, DashboardView } from './components/OverviewAndClients';
import {
  DocumentsView,
  EquipmentView,
  MaintenancesView,
} from './components/TechInventoryViews';
import { ThemeCustomizerModal } from './components/ThemeCustomizerModal';
import { COMPANY_NAME, INITIAL_DATASET } from './data/seed';
import type {
  AppDataset,
  ChecklistStatus,
  ClientEstablishment,
  Equipment,
  OfflineQueueItem,
  TabKey,
} from './types/domain';
import { getMaintBadge } from './utils/compliance';
import {
  applyThemePreferences,
  loadThemePreferences,
  saveThemePreferences,
  type ThemePreferences,
} from './utils/theme';

const STORAGE_KEY = 'vbr_gestao_dataset_v2';

interface NavGroup {
  label: string;
  items: { key: TabKey; label: string; icon: typeof LayoutDashboard }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Início',
    items: [
      { key: 'menu', label: 'Menu Principal', icon: Home },
      { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { key: 'clientes', label: 'Clientes & Cadastro', icon: Building2 },
    ],
  },
  {
    label: 'Parque Tecnológico',
    items: [
      { key: 'equipamentos', label: 'Equipamentos', icon: Activity },
      { key: 'manutencoes', label: 'Manutenções', icon: Wrench },
      { key: 'documentos', label: 'Documentos (GED)', icon: FileText },
    ],
  },
  {
    label: 'Conformidade & Riscos',
    items: [
      { key: 'checklist', label: 'Checklist RDC 509', icon: ClipboardCheck },
      { key: 'treinamentos', label: 'Treinamentos', icon: GraduationCap },
      { key: 'riscos', label: 'Riscos & Ocorrências', icon: ShieldAlert },
      { key: 'fiscalizacao', label: 'Modo Fiscalização', icon: ShieldCheck },
      { key: 'assistente', label: 'Assistente IA', icon: Bot },
    ],
  },
  {
    label: 'Governança & Ajuda',
    items: [
      { key: 'governanca', label: 'Governança', icon: Network },
      { key: 'tutorial', label: 'Tutorial de Uso', icon: BookOpen },
    ],
  },
];

const TAB_LABELS: Record<TabKey, string> = {
  menu: 'Menu Principal',
  dashboard: 'Dashboard',
  clientes: 'Clientes & Cadastro',
  equipamentos: 'Equipamentos',
  manutencoes: 'Manutenções',
  documentos: 'Documentos (GED)',
  checklist: 'Checklist RDC 509',
  treinamentos: 'Treinamentos',
  riscos: 'Riscos & Ocorrências',
  fiscalizacao: 'Modo Fiscalização',
  assistente: 'Assistente IA',
  governanca: 'Governança',
  tutorial: 'Tutorial de Uso',
};

function normalizeClient(raw: Partial<ClientEstablishment>, idx: number): ClientEstablishment {
  return {
    id: raw.id || `cli-${idx + 1}`,
    tradeName: raw.tradeName || `Unidade ${idx + 1}`,
    legalName: raw.legalName || raw.tradeName || COMPANY_NAME,
    cnpj: raw.cnpj || '00.000.000/0001-00',
    stateRegistration: raw.stateRegistration || '',
    technicalResponsible: raw.technicalResponsible || '',
    phone: raw.phone || '',
    email: raw.email || '',
    address: raw.address || '',
  };
}

function loadInitialDataset(): AppDataset {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem('healthtech_rdc509_dataset_v1');
    if (!raw) return INITIAL_DATASET;
    const parsed = JSON.parse(raw) as Partial<AppDataset>;
    if (!parsed || !Array.isArray(parsed.clients) || parsed.clients.length === 0) {
      return INITIAL_DATASET;
    }
    return {
      clients: parsed.clients.map((c, idx) => normalizeClient(c, idx)),
      equipment: Array.isArray(parsed.equipment)
        ? parsed.equipment
        : INITIAL_DATASET.equipment,
      maintenances: Array.isArray(parsed.maintenances)
        ? parsed.maintenances
        : INITIAL_DATASET.maintenances,
      documents: Array.isArray(parsed.documents)
        ? parsed.documents
        : INITIAL_DATASET.documents,
      checklist: Array.isArray(parsed.checklist)
        ? parsed.checklist
        : INITIAL_DATASET.checklist,
      trainings: Array.isArray(parsed.trainings)
        ? parsed.trainings
        : INITIAL_DATASET.trainings,
      risks: Array.isArray(parsed.risks) ? parsed.risks : INITIAL_DATASET.risks,
      occurrences: Array.isArray(parsed.occurrences)
        ? parsed.occurrences
        : INITIAL_DATASET.occurrences,
      orgNodes: Array.isArray(parsed.orgNodes)
        ? parsed.orgNodes
        : INITIAL_DATASET.orgNodes,
      evaluations: Array.isArray(parsed.evaluations)
        ? parsed.evaluations
        : INITIAL_DATASET.evaluations,
    };
  } catch {
    return INITIAL_DATASET;
  }
}

export default function App() {
  const [tab, setTab] = useState<TabKey>('menu');
  const [dataset, setDataset] = useState<AppDataset>(() => loadInitialDataset());
  const [activeClientId, setActiveClientId] = useState<string>(
    () => dataset.clients[0]?.id || INITIAL_DATASET.clients[0].id
  );
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [offlineQueue, setOfflineQueue] = useState<OfflineQueueItem[]>([]);
  const [themePrefs, setThemePrefs] = useState<ThemePreferences>(() =>
    loadThemePreferences()
  );
  const [resolvedDark, setResolvedDark] = useState<boolean>(() =>
    applyThemePreferences(loadThemePreferences())
  );
  const [themeModalOpen, setThemeModalOpen] = useState(false);

  useEffect(() => {
    saveThemePreferences(themePrefs);
    setResolvedDark(applyThemePreferences(themePrefs));
  }, [themePrefs]);

  useEffect(() => {
    if (
      themePrefs.mode !== 'system' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setResolvedDark(applyThemePreferences(themePrefs));
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [themePrefs]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dataset));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [dataset]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const isEditableTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      if (target.isContentEditable) return true;
      const tag = target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
      return Boolean(
        target.closest('input, textarea, select, [contenteditable="true"]')
      );
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return;
      const key = (e.key || '').toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      const isInspectShortcut =
        e.key === 'F12' ||
        (mod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) ||
        (mod && !e.shiftKey && key === 'u');
      if (isInspectShortcut) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const activeClient = useMemo(
    () =>
      dataset.clients.find((c) => c.id === activeClientId) ||
      dataset.clients[0] ||
      INITIAL_DATASET.clients[0],
    [dataset.clients, activeClientId]
  );

  const clientEq = useMemo(
    () => dataset.equipment.filter((e) => e.clientId === activeClient.id),
    [dataset.equipment, activeClient.id]
  );
  const clientMaint = useMemo(
    () => dataset.maintenances.filter((m) => m.clientId === activeClient.id),
    [dataset.maintenances, activeClient.id]
  );
  const clientDocs = useMemo(
    () => dataset.documents.filter((d) => d.clientId === activeClient.id),
    [dataset.documents, activeClient.id]
  );
  const clientCheck = useMemo(
    () => dataset.checklist.filter((c) => c.clientId === activeClient.id),
    [dataset.checklist, activeClient.id]
  );
  const clientTrain = useMemo(
    () => dataset.trainings.filter((t) => t.clientId === activeClient.id),
    [dataset.trainings, activeClient.id]
  );
  const clientRisks = useMemo(
    () => dataset.risks.filter((r) => r.clientId === activeClient.id),
    [dataset.risks, activeClient.id]
  );
  const clientOcc = useMemo(
    () => dataset.occurrences.filter((o) => o.clientId === activeClient.id),
    [dataset.occurrences, activeClient.id]
  );
  const clientOrg = useMemo(
    () => dataset.orgNodes.filter((n) => n.clientId === activeClient.id),
    [dataset.orgNodes, activeClient.id]
  );
  const clientEval = useMemo(
    () => dataset.evaluations.filter((ev) => ev.clientId === activeClient.id),
    [dataset.evaluations, activeClient.id]
  );

  const overdueMaintCount = useMemo(
    () =>
      clientMaint.filter(
        (m) => getMaintBadge(m.nextDueDate, m.completedAt).overdue
      ).length,
    [clientMaint]
  );

  function trackAction(label: string) {
    if (!isOnline) {
      setOfflineQueue((prev) => [
        ...prev,
        {
          id: Date.now() + Math.floor(Math.random() * 1000),
          label,
          timestamp: new Date().toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
    }
  }

  function toggleLightDark() {
    setThemePrefs((prev) => ({
      ...prev,
      mode: resolvedDark ? 'light' : 'dark',
    }));
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-6 h-14 flex items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setTab('menu')}
            title={COMPANY_NAME}
            className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 hover:text-teal-700 dark:hover:text-teal-300 truncate max-w-[160px] sm:max-w-[300px] lg:max-w-[420px] text-left transition-colors"
          >
            {COMPANY_NAME}
          </button>
          <span
            aria-hidden="true"
            className="hidden md:inline text-slate-300 dark:text-slate-700 select-none"
          >
            /
          </span>
          <span className="hidden md:inline truncate text-xs font-medium text-slate-500 dark:text-slate-400">
            {TAB_LABELS[tab]}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select
            aria-label="Selecionar estabelecimento ativo"
            value={activeClient.id}
            onChange={(e) => setActiveClientId(e.target.value)}
            className="max-w-[130px] sm:max-w-[200px] truncate rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 focus-visible:outline-2 focus-visible:outline-teal-700"
          >
            {dataset.clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.tradeName}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={toggleLightDark}
            aria-label={resolvedDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
            title={resolvedDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            {resolvedDark ? (
              <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {resolvedDark ? 'Claro' : 'Escuro'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setThemeModalOpen(true)}
            aria-label="Personalizar tema e cores do aplicativo"
            title="Personalizar tema e cores"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Palette className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Cores</span>
          </button>

          <button
            type="button"
            onClick={() => setIsOnline((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isOnline
                ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950'
                : 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950'
            }`}
          >
            {isOnline ? (
              <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden lg:inline">
              {isOnline ? 'Online' : 'Offline (Simular)'}
            </span>
          </button>
        </div>
      </header>

      {/* Offline Queue Banner */}
      {(!isOnline || offlineQueue.length > 0) && (
        <div className="border-b border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/50 px-4 sm:px-6 py-2.5 text-xs text-amber-950 dark:text-amber-200 flex flex-wrap items-center justify-between gap-3 no-print">
          <span>
            {!isOnline
              ? 'Modo offline ativo: alterações permanecem na fila local.'
              : 'Conexão restabelecida.'}{' '}
            {offlineQueue.length > 0
              ? `${offlineQueue.length} item(ns) aguardando sincronização.`
              : ''}
          </span>
          {isOnline && offlineQueue.length > 0 && (
            <button
              type="button"
              onClick={() => setOfflineQueue([])}
              className="rounded-md bg-amber-900 px-3 py-1 text-xs font-semibold text-white hover:bg-amber-950 whitespace-nowrap"
            >
              Sincronizar fila
            </button>
          )}
        </div>
      )}

      {/* Workspace Body */}
      <div className="flex-1 flex flex-col lg:flex-row w-full max-w-[1440px] mx-auto">
        {/* Sidebar Navigation */}
        <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 no-print flex flex-col justify-between">
          {/* Mobile horizontal nav */}
          <nav
            aria-label="Navegação principal"
            className="flex lg:hidden gap-1 overflow-x-auto px-3 py-2.5"
          >
            {NAV_GROUPS.flatMap((g) => g.items).map(({ key, label }) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-teal-700 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Desktop grouped vertical nav */}
          <nav
            aria-label="Navegação lateral"
            className="hidden lg:flex flex-col gap-5 p-4"
          >
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="space-y-1">
                <p className="px-3 pb-1 text-xs font-medium text-slate-400 dark:text-slate-500">
                  {group.label}
                </p>
                {group.items.map(({ key, label, icon: Icon }) => {
                  const active = tab === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTab(key)}
                      className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-left transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-teal-700 text-white'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className="hidden lg:block border-t border-slate-200 dark:border-slate-800 p-4">
            <button
              type="button"
              onClick={() => setThemeModalOpen(true)}
              className="w-full flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-teal-700 dark:hover:border-teal-400 transition-colors"
            >
              <span className="flex items-center gap-2 truncate">
                <Palette className="h-4 w-4 text-teal-700 dark:text-teal-300 shrink-0" aria-hidden="true" />
                <span className="truncate">Tema e Cores</span>
              </span>
              <span
                className="h-3.5 w-3.5 rounded-full border border-white/60 shrink-0 bg-teal-700"
                aria-hidden="true"
              />
            </button>
          </div>
        </aside>

        {/* Main Viewport */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          {tab === 'menu' && (
            <MainMenuView
              activeClient={activeClient}
              counts={{
                clients: dataset.clients.length,
                equipment: clientEq.length,
                maintenances: clientMaint.length,
                overdueMaintenances: overdueMaintCount,
                documents: clientDocs.length,
                checklist: clientCheck.length,
                trainings: clientTrain.length,
                risks: clientRisks.length,
                occurrences: clientOcc.length,
                orgNodes: clientOrg.length,
                evaluations: clientEval.length,
              }}
              onNavigate={setTab}
              onOpenThemeCustomizer={() => setThemeModalOpen(true)}
            />
          )}

          {tab === 'dashboard' && (
            <DashboardView
              activeClient={activeClient}
              equipment={clientEq}
              maintenances={clientMaint}
              documents={clientDocs}
              checklist={clientCheck}
              risks={clientRisks}
              onNavigate={setTab}
              onBackToMenu={() => setTab('menu')}
            />
          )}

          {tab === 'clientes' && (
            <ClientsView
              clients={dataset.clients}
              activeClient={activeClient}
              allEquipment={dataset.equipment}
              allMaintenances={dataset.maintenances}
              allDocuments={dataset.documents}
              allTrainings={dataset.trainings}
              allRisks={dataset.risks}
              onSelectClient={(id) => setActiveClientId(id)}
              onAddClient={(data) => {
                const newId = `cli-${Date.now()}`;
                setDataset((prev) => ({
                  ...prev,
                  clients: [...prev.clients, { id: newId, ...data }],
                }));
                setActiveClientId(newId);
                trackAction('Cadastro de estabelecimento');
              }}
              onUpdateClient={(updated) => {
                setDataset((prev) => ({
                  ...prev,
                  clients: prev.clients.map((c) =>
                    c.id === updated.id ? updated : c
                  ),
                }));
                trackAction('Atualização de dados cadastrais');
              }}
              onBackToMenu={() => setTab('menu')}
            />
          )}

          {tab === 'equipamentos' && (
            <EquipmentView
              activeClient={activeClient}
              equipment={clientEq}
              maintenances={clientMaint}
              onAddEquipment={(data) => {
                const today = new Date().toISOString().slice(0, 10);
                const newEq: Equipment = {
                  id: `eq-${Date.now()}`,
                  clientId: activeClient.id,
                  ...data,
                  status: 'Ativo',
                  history: [
                    {
                      date: today,
                      text: `Cadastro inicial em ${data.location}`,
                    },
                  ],
                };
                setDataset((prev) => ({
                  ...prev,
                  equipment: [newEq, ...prev.equipment],
                }));
                trackAction('Cadastro de equipamento');
              }}
              onMoveEquipment={(id, newLocation, status) => {
                const today = new Date().toISOString().slice(0, 10);
                setDataset((prev) => ({
                  ...prev,
                  equipment: prev.equipment.map((eq) => {
                    if (eq.id !== id) return eq;
                    const note =
                      eq.location !== newLocation
                        ? `Movimentado para ${newLocation} (Status: ${status})`
                        : `Status atualizado para ${status}`;
                    return {
                      ...eq,
                      location: newLocation,
                      status,
                      history: [...eq.history, { date: today, text: note }],
                    };
                  }),
                }));
                trackAction('Movimentação de equipamento');
              }}
              onBackToMenu={() => setTab('menu')}
            />
          )}

          {tab === 'manutencoes' && (
            <MaintenancesView
              activeClient={activeClient}
              equipment={clientEq}
              maintenances={clientMaint}
              onAddMaintenance={(data) => {
                setDataset((prev) => ({
                  ...prev,
                  maintenances: [
                    ...prev.maintenances,
                    {
                      id: `m-${Date.now()}`,
                      clientId: activeClient.id,
                      ...data,
                    },
                  ],
                }));
                trackAction('Agendamento de manutenção');
              }}
              onCompleteMaintenance={(id) => {
                const today = new Date().toISOString().slice(0, 10);
                setDataset((prev) => ({
                  ...prev,
                  maintenances: prev.maintenances.map((m) =>
                    m.id === id ? { ...m, completedAt: today } : m
                  ),
                }));
                trackAction('Conclusão de manutenção');
              }}
              onBackToMenu={() => setTab('menu')}
            />
          )}

          {tab === 'documentos' && (
            <DocumentsView
              activeClient={activeClient}
              documents={clientDocs}
              onAddDocument={(data) => {
                const ref =
                  data.fileRef ||
                  `tenants/${activeClient.id}/${data.title
                    .toLowerCase()
                    .replace(/\s+/g, '-')}.pdf`;
                setDataset((prev) => ({
                  ...prev,
                  documents: [
                    {
                      id: `d-${Date.now()}`,
                      clientId: activeClient.id,
                      category: data.category,
                      title: data.title,
                      expiresAt: data.expiresAt,
                      fileRef: ref,
                    },
                    ...prev.documents,
                  ],
                }));
                trackAction('Cadastro de documento GED');
              }}
              onBackToMenu={() => setTab('menu')}
            />
          )}

          {tab === 'checklist' && (
            <ChecklistView
              activeClient={activeClient}
              checklist={clientCheck}
              onUpdateStatus={(id, status: ChecklistStatus) => {
                setDataset((prev) => ({
                  ...prev,
                  checklist: prev.checklist.map((item) =>
                    item.id === id ? { ...item, status } : item
                  ),
                }));
                trackAction('Atualização de item do checklist');
              }}
              onAddEvidence={(id, evidence) => {
                setDataset((prev) => ({
                  ...prev,
                  checklist: prev.checklist.map((item) =>
                    item.id === id
                      ? { ...item, evidences: [...item.evidences, evidence] }
                      : item
                  ),
                }));
                trackAction('Anexação de evidência');
              }}
              onSeedDefaultChecklist={() => {
                const template = INITIAL_DATASET.checklist.map((item, idx) => ({
                  ...item,
                  id: `c-${Date.now()}-${idx}`,
                  clientId: activeClient.id,
                  status: 'PARTIAL' as ChecklistStatus,
                  evidences: [],
                }));
                setDataset((prev) => ({
                  ...prev,
                  checklist: [...prev.checklist, ...template],
                }));
                trackAction('Carga de checklist padrão RDC 509/2021');
              }}
              onAddChecklistItem={(data) => {
                setDataset((prev) => ({
                  ...prev,
                  checklist: [
                    ...prev.checklist,
                    {
                      id: `c-${Date.now()}`,
                      clientId: activeClient.id,
                      reg: data.reg,
                      ref: data.ref,
                      title: data.title,
                      status: 'PARTIAL',
                      evidences: [],
                    },
                  ],
                }));
                trackAction('Adição de item ao checklist');
              }}
              onBackToMenu={() => setTab('menu')}
            />
          )}

          {tab === 'treinamentos' && (
            <TrainingsView
              activeClient={activeClient}
              trainings={clientTrain}
              onAddTraining={(data) => {
                setDataset((prev) => ({
                  ...prev,
                  trainings: [
                    {
                      id: `t-${Date.now()}`,
                      clientId: activeClient.id,
                      ...data,
                    },
                    ...prev.trainings,
                  ],
                }));
                trackAction('Registro de treinamento');
              }}
              onToggleAttendance={(id) => {
                setDataset((prev) => ({
                  ...prev,
                  trainings: prev.trainings.map((t) =>
                    t.id === id ? { ...t, attended: !t.attended } : t
                  ),
                }));
                trackAction('Atualização de presença em treinamento');
              }}
              onBackToMenu={() => setTab('menu')}
            />
          )}

          {tab === 'riscos' && (
            <RisksView
              activeClient={activeClient}
              risks={clientRisks}
              occurrences={clientOcc}
              onAddRisk={(data) => {
                setDataset((prev) => ({
                  ...prev,
                  risks: [
                    {
                      id: `r-${Date.now()}`,
                      clientId: activeClient.id,
                      ...data,
                    },
                    ...prev.risks,
                  ],
                }));
                trackAction('Registro de risco');
              }}
              onAddOccurrence={(data) => {
                setDataset((prev) => ({
                  ...prev,
                  occurrences: [
                    {
                      id: `o-${Date.now()}`,
                      clientId: activeClient.id,
                      ...data,
                    },
                    ...prev.occurrences,
                  ],
                }));
                trackAction('Registro de ocorrência');
              }}
              onBackToMenu={() => setTab('menu')}
            />
          )}

          {tab === 'fiscalizacao' && (
            <InspectionView
              activeClient={activeClient}
              equipment={clientEq}
              maintenances={clientMaint}
              documents={clientDocs}
              checklist={clientCheck}
              trainings={clientTrain}
              risks={clientRisks}
              occurrences={clientOcc}
              evaluations={clientEval}
              onBackToMenu={() => setTab('menu')}
            />
          )}

          {tab === 'assistente' && (
            <AssistantView
              activeClient={activeClient}
              equipment={clientEq}
              maintenances={clientMaint}
              documents={clientDocs}
              trainings={clientTrain}
              risks={clientRisks}
              checklist={clientCheck}
              isOnline={isOnline}
              onBackToMenu={() => setTab('menu')}
            />
          )}

          {tab === 'governanca' && (
            <GovernanceView
              activeClient={activeClient}
              orgNodes={clientOrg}
              evaluations={clientEval}
              onAddOrgNode={(data) => {
                setDataset((prev) => ({
                  ...prev,
                  orgNodes: [
                    ...prev.orgNodes,
                    {
                      id: `org-${Date.now()}`,
                      clientId: activeClient.id,
                      ...data,
                    },
                  ],
                }));
                trackAction('Adição de cargo no organograma');
              }}
              onAddEvaluation={(data) => {
                setDataset((prev) => ({
                  ...prev,
                  evaluations: [
                    {
                      id: `ev-${Date.now()}`,
                      clientId: activeClient.id,
                      ...data,
                    },
                    ...prev.evaluations,
                  ],
                }));
                trackAction('Registro de avaliação anual');
              }}
              onBackToMenu={() => setTab('menu')}
            />
          )}

          {tab === 'tutorial' && (
            <TutorialView
              onNavigate={setTab}
              onBackToMenu={() => setTab('menu')}
            />
          )}
        </main>
      </div>

      <ThemeCustomizerModal
        isOpen={themeModalOpen}
        prefs={themePrefs}
        resolvedDark={resolvedDark}
        onChange={setThemePrefs}
        onClose={() => setThemeModalOpen(false)}
      />
    </div>
  );
}
