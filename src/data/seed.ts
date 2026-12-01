import type { AppDataset } from '../types/domain';

export const DISCLAIMERS = {
  noGov:
    'Este sistema não possui integração automática com sistemas governamentais, ANVISA ou vigilâncias sanitárias; os registros e notificações são internos para apoio à gestão do estabelecimento.',
  resp:
    'Ferramenta de apoio à gestão e organização documental baseada na RDC nº 509/2021. A responsabilidade técnica e o cumprimento legal cabem ao estabelecimento e aos profissionais habilitados.',
};

export const INITIAL_DATASET: AppDataset = {
  clients: [
    {
      id: 'cli-1',
      tradeName: 'Clínica Odontológica Central',
      cnpj: '23.456.789/0001-10',
      address: 'Av. T-63, 1200 - Goiânia, GO',
      plan: 'PRO',
      gateway: 'STRIPE',
      subStatus: 'ACTIVE',
    },
    {
      id: 'cli-2',
      tradeName: 'Consultório Médico Estrela',
      cnpj: '34.567.890/0001-20',
      address: 'Rua 15, 450 - Goiânia, GO',
      plan: 'BASIC',
      gateway: 'ASAAS',
      subStatus: 'ACTIVE',
    },
  ],
  equipment: [
    {
      id: 'eq-1',
      clientId: 'cli-1',
      name: 'Autoclave Hospitalar 21L',
      category: 'Esterilização',
      location: 'CME / Sala de Esterilização',
      anvisa: '80363070001',
      status: 'Ativo',
      history: [
        {
          date: '2026-01-15',
          text: 'Cadastro inicial na CME / Sala de Esterilização',
        },
      ],
    },
    {
      id: 'eq-2',
      clientId: 'cli-2',
      name: 'Monitor Multiparâmetros',
      category: 'Diagnóstico',
      location: 'Consultório 01',
      anvisa: '80634930001',
      status: 'Ativo',
      history: [
        {
          date: '2026-02-10',
          text: 'Cadastro inicial no Consultório 01',
        },
      ],
    },
  ],
  maintenances: [
    {
      id: 'm-1',
      clientId: 'cli-1',
      equipmentId: 'eq-1',
      type: 'Preventiva',
      title: 'Verificação de câmara e vedação',
      nextDueDate: '2026-12-18',
    },
    {
      id: 'm-2',
      clientId: 'cli-1',
      equipmentId: 'eq-1',
      type: 'Calibração',
      title: 'Calibração de termômetro e pressostato',
      nextDueDate: '2026-11-25',
    },
  ],
  documents: [
    {
      id: 'd-1',
      clientId: 'cli-1',
      category: 'Certificados e Calibrações',
      title: 'Certificado de Calibração - Autoclave 21L',
      expiresAt: '2026-12-20',
      fileRef: 'tenants/cli-1/cert-autoclave.pdf',
    },
    {
      id: 'd-2',
      clientId: 'cli-1',
      category: 'Manuais e POPs',
      title: 'Manual do Operador e Rotina de Limpeza',
      expiresAt: '',
      fileRef: 'tenants/cli-1/manual-operador.pdf',
    },
  ],
  checklist: [
    {
      id: 'c-1',
      clientId: 'cli-1',
      reg: 'Exigência baseada na RDC nº 509/2021',
      ref: 'RDC 509/2021',
      title:
        'Elaboração e atualização do Plano de Gerenciamento de Tecnologias em Saúde',
      status: 'COMPLIANT',
      evidences: ['Plano v1.0 arquivado'],
    },
    {
      id: 'c-2',
      clientId: 'cli-1',
      reg: 'Exigência baseada na RDC nº 509/2021',
      ref: 'RDC 509/2021',
      title:
        'Rastreabilidade de equipamentos, movimentações e manutenções',
      status: 'PARTIAL',
      evidences: [],
    },
    {
      id: 'c-3',
      clientId: 'cli-1',
      reg: 'Boa prática / recomendação',
      ref: 'Boa Prática',
      title:
        'Revisão periódica de indicadores internos antes da avaliação anual',
      status: 'COMPLIANT',
      evidences: [],
    },
    {
      id: 'c-4',
      clientId: 'cli-1',
      reg: 'Informação complementar',
      ref: 'Complementar',
      title:
        'Acompanhamento de atualizações normativas da ANVISA e vigilância local',
      status: 'NOT_APPLICABLE',
      evidences: [],
    },
  ],
  trainings: [
    {
      id: 't-1',
      clientId: 'cli-1',
      title: 'Operação Segura de Autoclave',
      topic: 'Esterilização',
      date: '2026-11-10',
      instructor: 'Eng. Marcos Andrade',
      participant: 'Camila Souza',
      attended: true,
    },
  ],
  risks: [
    {
      id: 'r-1',
      clientId: 'cli-1',
      title: 'Falha em ciclo térmico',
      prob: 3,
      imp: 4,
      action: 'Acompanhar manutenções e testes de ciclo',
    },
  ],
  occurrences: [
    {
      id: 'o-1',
      clientId: 'cli-1',
      category: 'Ocorrência interna',
      desc: 'Conferência de rotina concluída sem intercorrência.',
      action: 'Rotina mantida',
      createdAt: '2026-11-28',
    },
  ],
  orgNodes: [
    {
      id: 'org-1',
      clientId: 'cli-1',
      role: 'Responsável pela Gestão das Tecnologias',
      sector: 'Diretoria / Gestão',
      resp: 'Coordenação do Plano e registros',
    },
  ],
  evaluations: [],
};

export interface PlanDefinition {
  code: 'BASIC' | 'PRO' | 'ENTERPRISE';
  name: string;
  audience: string;
  priceMonthly: string;
  limits: {
    clinics: string;
    equipment: string;
    users: string;
    support: string;
  };
}

export const PLAN_DEFINITIONS: PlanDefinition[] = [
  {
    code: 'BASIC',
    name: 'Básico',
    audience: 'Para consultórios individuais',
    priceMonthly: 'R$ 149/mês',
    limits: {
      clinics: 'Até 1 clínica',
      equipment: '25 equipamentos',
      users: '5 usuários',
      support: 'Padrão (e-mail)',
    },
  },
  {
    code: 'PRO',
    name: 'Profissional',
    audience: 'Para clínicas em crescimento',
    priceMonthly: 'R$ 349/mês',
    limits: {
      clinics: 'Até 10 clínicas',
      equipment: '200 equipamentos',
      users: '30 usuários',
      support: 'Prioritário + GED ampliado',
    },
  },
  {
    code: 'ENTERPRISE',
    name: 'Empresarial',
    audience: 'Para redes e hospitais-dia',
    priceMonthly: 'R$ 890/mês',
    limits: {
      clinics: 'Até 100 clínicas',
      equipment: '2.000 equipamentos',
      users: '250 usuários',
      support: 'Dedicado + multiunidade',
    },
  },
];
