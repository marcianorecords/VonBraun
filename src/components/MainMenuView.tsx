import {
  Activity,
  ArrowRight,
  BookOpen,
  Bot,
  Building2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Network,
  Palette,
  Printer,
  ShieldAlert,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { COMPANY_NAME, DISCLAIMERS } from '../data/seed';
import type { ClientEstablishment, TabKey } from '../types/domain';

interface MainMenuViewProps {
  activeClient: ClientEstablishment;
  counts: {
    clients: number;
    equipment: number;
    maintenances: number;
    overdueMaintenances: number;
    documents: number;
    checklist: number;
    trainings: number;
    risks: number;
    occurrences: number;
    orgNodes: number;
    evaluations: number;
  };
  onNavigate: (tab: TabKey) => void;
  onOpenThemeCustomizer?: () => void;
}

interface ThemeSection {
  themeTitle: string;
  themeSubtitle: string;
  items: {
    key: TabKey;
    title: string;
    description: string;
    metric: string;
    icon: typeof LayoutDashboard;
    printable?: boolean;
  }[];
}

export function MainMenuView({
  activeClient,
  counts,
  onNavigate,
  onOpenThemeCustomizer,
}: MainMenuViewProps) {
  const sections: ThemeSection[] = [
    {
      themeTitle: '01. Visão Geral e Dados Cadastrais',
      themeSubtitle:
        'Acompanhamento de indicadores e gerenciamento de empresas/unidades.',
      items: [
        {
          key: 'dashboard',
          title: 'Dashboard Geral',
          description:
            'Resumo de equipamentos, prazos de manutenção, documentos e aderência normativa.',
          metric: `${counts.equipment} equip. · ${counts.overdueMaintenances} atraso(s)`,
          icon: LayoutDashboard,
          printable: true,
        },
        {
          key: 'clientes',
          title: 'Clientes e Dados Cadastrais',
          description:
            'Cadastro completo e edição de Razão Social, CNPJ, alvará, responsável técnico e contatos.',
          metric: `${counts.clients} estabelecimento(s)`,
          icon: Building2,
          printable: true,
        },
      ],
    },
    {
      themeTitle: '02. Parque Tecnológico, Manutenção e GED',
      themeSubtitle:
        'Controle de máquinas, equipamentos, ordens preventivas e documentação técnica.',
      items: [
        {
          key: 'equipamentos',
          title: 'Equipamentos e Rastreabilidade',
          description:
            'Inventário por setor, registro ANVISA, movimentações e manutenções vinculadas.',
          metric: `${counts.equipment} cadastrado(s)`,
          icon: Activity,
          printable: true,
        },
        {
          key: 'manutencoes',
          title: 'Manutenções e Calibrações',
          description:
            'Agenda preventiva, corretiva e metrológica ligada a cada equipamento.',
          metric: `${counts.maintenances} registro(s)`,
          icon: Wrench,
          printable: true,
        },
        {
          key: 'documentos',
          title: 'Documentos (GED) e Validades',
          description:
            'Certificados, manuais, POPs e laudos com alerta automático de vencimento.',
          metric: `${counts.documents} documento(s)`,
          icon: FileText,
          printable: true,
        },
      ],
    },
    {
      themeTitle: '03. Conformidade, Capacitação e Riscos',
      themeSubtitle:
        'Requisitos da RDC nº 509/2021, treinamentos da equipe e gestão de riscos.',
      items: [
        {
          key: 'checklist',
          title: 'Checklist RDC nº 509/2021',
          description:
            'Avaliação de requisitos regulatórios, boas práticas e evidências vinculadas.',
          metric: `${counts.checklist} item(ns)`,
          icon: ClipboardCheck,
          printable: true,
        },
        {
          key: 'treinamentos',
          title: 'Treinamentos e Capacitação',
          description:
            'Registro de cursos, instrutores, datas e controle de presença de colaboradores.',
          metric: `${counts.trainings} registro(s)`,
          icon: GraduationCap,
          printable: true,
        },
        {
          key: 'riscos',
          title: 'Riscos e Ocorrências',
          description:
            'Matriz Probabilidade × Impacto e registro interno de ocorrências e ações.',
          metric: `${counts.risks} risco(s) · ${counts.occurrences} ocorr.`,
          icon: ShieldAlert,
          printable: true,
        },
      ],
    },
    {
      themeTitle: '04. Fiscalização, Governança e Apoio',
      themeSubtitle:
        'Dossiê consolidado para impressão, consultas rápidas, organograma e guia de uso.',
      items: [
        {
          key: 'fiscalizacao',
          title: 'Modo Fiscalização (Dossiê Completo)',
          description:
            'Busca global e relatório consolidado de todos os dados da unidade em papel ou PDF.',
          metric: 'Relatório completo PDF',
          icon: ShieldCheck,
          printable: true,
        },
        {
          key: 'governanca',
          title: 'Governança e Avaliação Anual',
          description:
            'Organograma de responsabilidades técnicas e avaliações anuais de efetividade.',
          metric: `${counts.orgNodes} cargo(s) · ${counts.evaluations} aval.`,
          icon: Network,
          printable: true,
        },
        {
          key: 'assistente',
          title: 'Assistente de Gestão',
          description:
            'Consultas instantâneas restritas aos dados cadastrados da unidade ativa.',
          metric: 'Consulta rápida',
          icon: Bot,
        },
        {
          key: 'tutorial',
          title: 'Tutorial de Uso',
          description:
            'Passo a passo completo de operação, impressão de relatórios e modo offline.',
          metric: '8 passos',
          icon: BookOpen,
        },
      ],
    },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <p className="text-xs font-semibold tracking-wide text-teal-700 dark:text-teal-300">
              Menu Principal · Sistema de Gestão Operacional e Documental
            </p>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {COMPANY_NAME}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Selecione um tema abaixo para acessar os cadastros, acompanhar dados vinculados e gerar relatórios impressos em papel ou PDF.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenThemeCustomizer && (
              <button
                type="button"
                onClick={onOpenThemeCustomizer}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                <Palette className="h-4 w-4 text-teal-700 dark:text-teal-300" aria-hidden="true" />
                <span>Tema e Cores</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('fiscalizacao')}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Dossiê Geral para Impressão / PDF</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 border-t border-slate-200 dark:border-slate-800 pt-4 text-xs text-slate-600 dark:text-slate-400 sm:grid-cols-2 lg:grid-cols-4">
          <p>
            <span className="font-semibold text-slate-900 dark:text-slate-100">Unidade ativa:</span>{' '}
            {activeClient.tradeName}
          </p>
          <p>
            <span className="font-semibold text-slate-900 dark:text-slate-100">CNPJ:</span>{' '}
            <span className="font-mono tabular-nums">{activeClient.cnpj}</span>
          </p>
          <p>
            <span className="font-semibold text-slate-900 dark:text-slate-100">Resp. Técnico:</span>{' '}
            {activeClient.technicalResponsible || 'Não informado'}
          </p>
          <p>
            <span className="font-semibold text-slate-900 dark:text-slate-100">Registro / Alvará:</span>{' '}
            {activeClient.stateRegistration || 'Não informado'}
          </p>
        </div>
      </section>

      {sections.map((section) => (
        <section key={section.themeTitle} className="space-y-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {section.themeTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{section.themeSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {section.items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onNavigate(item.key)}
                  className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left transition-colors hover:border-teal-700 dark:hover:border-teal-400 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-teal-700 dark:text-teal-300 transition-colors group-hover:bg-teal-700 group-hover:text-white">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {item.metric}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-teal-800 dark:group-hover:text-teal-300">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 text-xs font-semibold text-teal-700 dark:text-teal-300">
                    <span>
                      {item.printable
                        ? 'Abrir tela e relatório PDF'
                        : 'Abrir módulo'}
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ))}

      <div className="rounded-xl border border-amber-200/80 dark:border-amber-900/70 bg-amber-50/70 dark:bg-amber-950/40 px-5 py-4 text-xs leading-relaxed text-amber-950 dark:text-amber-200 space-y-1.5">
        <p>{DISCLAIMERS.resp}</p>
        <p className="text-amber-900/90 dark:text-amber-300/90">{DISCLAIMERS.noGov}</p>
      </div>
    </div>
  );
}
