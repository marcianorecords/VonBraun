import type { AppDataset } from '../types/domain';

export const COMPANY_NAME =
  'VBR MANUTENCAO E REPARACAO DE MAQUINAS E EQUIPAMENTOS INDUSTRIAIS LTDA';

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
      tradeName: 'VBR Manutenção — Unidade Matriz',
      legalName:
        'VBR MANUTENCAO E REPARACAO DE MAQUINAS E EQUIPAMENTOS INDUSTRIAIS LTDA',
      cnpj: '23.456.789/0001-10',
      stateRegistration: 'CREA-GO / Alvará 2026-0418',
      technicalResponsible: 'Eng. Marcos Andrade',
      phone: '(62) 3241-8800',
      email: 'engenharia@vbrmanutencao.com.br',
      address: 'Av. T-63, 1200, Setor Bueno - Goiânia, GO',
    },
    {
      id: 'cli-2',
      tradeName: 'Instituto Médico & Clínica Estrela',
      legalName: 'Instituto Médico e Odontológico Estrela Ltda',
      cnpj: '34.567.890/0001-20',
      stateRegistration: 'Alvará Sanitário 2026-1192',
      technicalResponsible: 'Dra. Camila Souza',
      phone: '(62) 3942-5100',
      email: 'qualidade@clinicaestrela.com.br',
      address: 'Rua 15, 450, Setor Marista - Goiânia, GO',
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
