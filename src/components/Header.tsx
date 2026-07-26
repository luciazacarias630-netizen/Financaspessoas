import React from 'react';
import {
  Wallet,
  PlusCircle,
  Sparkles,
  FileText,
  BarChart3,
  ListOrdered,
  PieChart,
  Target,
  CreditCard,
  Bot,
  RotateCcw,
  Download,
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  totalBalance: number;
  onOpenNewTransaction: () => void;
  onOpenReceiptParser: () => void;
  onResetData: () => void;
  onExportData: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  selectedMonth,
  setSelectedMonth,
  totalBalance,
  onOpenNewTransaction,
  onOpenReceiptParser,
  onResetData,
  onExportData,
}) => {
  const tabs = [
    { id: 'dashboard', label: 'Visão Geral', icon: BarChart3 },
    { id: 'transactions', label: 'Transações', icon: ListOrdered },
    { id: 'budgets', label: 'Orçamentos', icon: PieChart },
    { id: 'goals', label: 'Metas', icon: Target },
    { id: 'accounts', label: 'Contas e Cartões', icon: CreditCard },
    { id: 'ai-advisor', label: 'Assistente IA', icon: Bot, highlight: true },
  ];

  // Meses para seleção (ano de 2026)
  const monthOptions = [
    { value: '2026-05', label: 'Maio 2026' },
    { value: '2026-06', label: 'Junho 2026' },
    { value: '2026-07', label: 'Julho 2026' },
    { value: '2026-08', label: 'Agosto 2026' },
  ];

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
      {/* Top Banner Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Logo & Branding */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-emerald-950/50">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-100">
                Finanças Pessoais
              </h1>
              <span className="text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-medium px-2 py-0.5 rounded-full">
                Gestão Inteligente
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Patrimônio Líquido Total:{' '}
              <span className="font-semibold text-emerald-400">
                {formatCurrency(totalBalance)}
              </span>
            </p>
          </div>
        </div>

        {/* Right Controls: Month Selector & Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Month Selector */}
          <div className="flex items-center bg-slate-800/80 rounded-lg p-1 border border-slate-700">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent text-slate-200 text-xs font-medium px-2 py-1 outline-none cursor-pointer"
            >
              {monthOptions.map((m) => (
                <option key={m.value} value={m.value} className="bg-slate-900 text-slate-200">
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Action: Parse Receipt with AI */}
          <button
            onClick={onOpenReceiptParser}
            className="flex items-center space-x-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-all shadow-md hover:shadow-indigo-900/40 border border-indigo-400/30 active:scale-95"
            title="Importar gasto colando comprovante ou SMS com Inteligência Artificial"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span className="hidden sm:inline">Ler Comprovante (IA)</span>
            <span className="sm:hidden">Comprovante</span>
          </button>

          {/* Quick Action: New Transaction */}
          <button
            onClick={onOpenNewTransaction}
            className="flex items-center space-x-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs px-3 py-2 rounded-lg transition-all shadow-md shadow-emerald-950/40 active:scale-95"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Nova Transação</span>
          </button>

          {/* Data Options menu */}
          <div className="flex items-center space-x-1 border-l border-slate-800 pl-2 ml-1">
            <button
              onClick={onExportData}
              title="Exportar Dados em JSON"
              className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={onResetData}
              title="Restaurar dados demonstrativos de exemplo"
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex space-x-1 overflow-x-auto no-scrollbar border-t border-slate-800/80 pt-1 pb-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-slate-800 text-emerald-400 shadow-inner border border-slate-700/80'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive
                      ? 'text-emerald-400'
                      : tab.highlight
                      ? 'text-amber-400'
                      : 'text-slate-400'
                  }`}
                />
                <span>{tab.label}</span>
                {tab.highlight && !isActive && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
