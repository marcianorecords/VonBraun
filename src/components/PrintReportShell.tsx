import { ArrowLeft, Printer } from 'lucide-react';
import { COMPANY_NAME, DISCLAIMERS } from '../data/seed';
import type { ClientEstablishment } from '../types/domain';

interface ScreenToolbarProps {
  onBackToMenu: () => void;
  onPrint?: () => void;
  printLabel?: string;
}

export function ScreenToolbar({
  onBackToMenu,
  onPrint,
  printLabel = 'Imprimir / PDF',
}: ScreenToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 no-print">
      <button
        type="button"
        onClick={onBackToMenu}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white whitespace-nowrap"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Voltar ao Menu Principal</span>
      </button>

      {onPrint && (
        <button
          type="button"
          onClick={onPrint}
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{printLabel}</span>
        </button>
      )}
    </div>
  );
}

interface PrintReportHeaderProps {
  reportTitle: string;
  activeClient: ClientEstablishment;
  subtitle?: string;
}

export function PrintReportHeader({
  reportTitle,
  activeClient,
  subtitle,
}: PrintReportHeaderProps) {
  const emittedAt = new Date().toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });

  return (
    <div className="hidden print:block border-b-2 border-slate-900 pb-4 mb-5 space-y-2">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-wide text-slate-700">
            {COMPANY_NAME}
          </p>
          <h1 className="text-lg font-bold text-slate-900 mt-0.5">
            {reportTitle}
          </h1>
          {subtitle ? (
            <p className="text-xs text-slate-600">{subtitle}</p>
          ) : null}
        </div>
        <div className="text-right text-[11px] text-slate-600 shrink-0">
          <p>Emissão</p>
          <p className="font-mono font-semibold tabular-nums text-slate-900">
            {emittedAt}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-1 pt-2 border-t border-slate-300 text-[11px] text-slate-700">
        <p>
          <span className="font-semibold text-slate-900">Unidade:</span>{' '}
          {activeClient.tradeName}
        </p>
        <p>
          <span className="font-semibold text-slate-900">CNPJ:</span>{' '}
          <span className="font-mono tabular-nums">{activeClient.cnpj}</span>
        </p>
        <p>
          <span className="font-semibold text-slate-900">Razão Social:</span>{' '}
          {activeClient.legalName || activeClient.tradeName}
        </p>
        <p>
          <span className="font-semibold text-slate-900">Resp. Técnico:</span>{' '}
          {activeClient.technicalResponsible || 'Não informado'}
        </p>
        <p>
          <span className="font-semibold text-slate-900">Registro / Alvará:</span>{' '}
          {activeClient.stateRegistration || 'Não informado'}
        </p>
        <p>
          <span className="font-semibold text-slate-900">Contato:</span>{' '}
          {activeClient.phone || '—'}{' '}
          {activeClient.email ? `· ${activeClient.email}` : ''}
        </p>
        <p className="col-span-2">
          <span className="font-semibold text-slate-900">Endereço:</span>{' '}
          {activeClient.address}
        </p>
      </div>
    </div>
  );
}

export function PrintReportFooter() {
  return (
    <div className="hidden print:block mt-6 pt-3 border-t border-slate-300 text-[10px] leading-relaxed text-slate-600 space-y-1">
      <p>{DISCLAIMERS.resp}</p>
      <p>{DISCLAIMERS.noGov}</p>
    </div>
  );
}
