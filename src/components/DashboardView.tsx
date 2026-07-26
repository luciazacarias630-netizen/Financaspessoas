import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  PiggyBank,
  CreditCard,
  AlertTriangle,
  ArrowRight,
  Plus,
  Sparkles,
  PieChart as PieChartIcon,
  Calendar,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  Transaction,
  Budget,
  FinancialSummary,
  TransactionCategory,
} from '../types';
import {
  formatCurrency,
  formatDateBR,
  getCategoryBadge,
} from '../utils/formatters';

interface DashboardViewProps {
  summary: FinancialSummary;
  transactions: Transaction[];
  budgets: Budget[];
  selectedMonth: string;
  onOpenNewTransaction: () => void;
  onNavigateTab: (tab: string) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  Alimentação: '#f59e0b',
  Moradia: '#6366f1',
  Transporte: '#3b82f6',
  Lazer: '#ec4899',
  Saúde: '#10b981',
  Educação: '#06b6d4',
  Compras: '#a855f7',
  Salário: '#059669',
  Freelance: '#0d9488',
  Investimentos: '#8b5cf6',
  Outros: '#64748b',
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  summary,
  transactions,
  budgets,
  selectedMonth,
  onOpenNewTransaction,
  onNavigateTab,
}) => {
  // Filter transactions for current selected month
  const monthTransactions = transactions.filter((t) =>
    t.date.startsWith(selectedMonth)
  );

  // Group expenses by category for Pie Chart
  const categoryExpenses: Record<string, number> = {};
  monthTransactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      categoryExpenses[t.category] =
        (categoryExpenses[t.category] || 0) + t.amount;
    });

  const pieData = Object.entries(categoryExpenses).map(([name, value]) => ({
    name,
    value,
    color: CATEGORY_COLORS[name] || '#94a3b8',
  }));

  // Cash flow bar chart data (Weekly breakdown simulation for the month)
  const barData = [
    { name: 'Semana 1', Receitas: 8500, Despesas: 2850 },
    { name: 'Semana 2', Receitas: 2200, Despesas: 1120 },
    { name: 'Semana 3', Receitas: 0, Despesas: 950 },
    { name: 'Semana 4', Receitas: 500, Despesas: 840 },
  ];

  // Budget status calculations
  const budgetProgress = budgets.map((b) => {
    const spent = monthTransactions
      .filter((t) => t.category === b.category && t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const percent = Math.min(100, Math.round((spent / b.monthlyLimit) * 100));
    return {
      category: b.category,
      limit: b.monthlyLimit,
      spent,
      percent,
      isOver: spent > b.monthlyLimit,
    };
  });

  return (
    <div className="space-y-6 pb-12">
      {/* 4 Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Saldo Geral */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Saldo Geral Consolidado
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-100 tracking-tight">
            {formatCurrency(summary.totalBalance)}
          </div>
          <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
            <span className="text-emerald-400 font-medium">Contas e Investimentos</span>
          </p>
        </div>

        {/* Card 2: Receitas do Mês */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Receitas no Mês
            </span>
            <div className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-400 tracking-tight">
            + {formatCurrency(summary.monthlyIncome)}
          </div>
          <p className="text-xs text-slate-400 mt-2">
            {monthTransactions.filter((t) => t.type === 'income').length} lançamentos de entrada
          </p>
        </div>

        {/* Card 3: Despesas do Mês */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Despesas no Mês
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-rose-400 tracking-tight">
            - {formatCurrency(summary.monthlyExpenses)}
          </div>
          <p className="text-xs text-slate-400 mt-2">
            Cartão de Crédito:{' '}
            <span className="text-purple-400 font-medium">
              {formatCurrency(summary.creditCardSpent)}
            </span>
          </p>
        </div>

        {/* Card 4: Taxa de Poupança */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Taxa de Poupança
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-indigo-300 tracking-tight flex items-baseline gap-2">
            <span>{summary.savingsRate}%</span>
            <span className="text-xs font-normal text-slate-400">
              ({formatCurrency(summary.netSavings)})
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            Economizado líquida neste mês
          </p>
        </div>
      </div>

      {/* AI Financial Health Callout Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-800/60 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-lg">
        <div className="flex items-start space-x-3 max-w-2xl">
          <div className="p-2.5 bg-indigo-500/20 text-indigo-300 rounded-xl border border-indigo-500/30 shrink-0">
            <Sparkles className="w-5 h-5 animate-pulse text-amber-300" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              Assistente de Finanças Pessoais com IA
              <span className="text-[10px] bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded-full font-medium">
                Sugerido
              </span>
            </h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Sua taxa de poupança atual está em{' '}
              <strong className="text-emerald-300">{summary.savingsRate}%</strong>. Clique abaixo para receber uma diagnóstico completo da sua saúde financeira, análise de orçamento e sugestões personalizadas do assistente FinBot.
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigateTab('ai-advisor')}
          className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-md hover:shadow-indigo-900/50"
        >
          <span>Abrir Diagnóstico IA</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Income vs Expenses Bar Chart */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                Fluxo de Caixa Semanal
              </h3>
              <p className="text-xs text-slate-400">
                Comparativo entre Entradas (Receitas) e Saídas (Despesas)
              </p>
            </div>
            <div className="flex items-center space-x-3 text-xs">
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Receitas
              </span>
              <span className="flex items-center gap-1 text-rose-400">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Despesas
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                  formatter={(val: number) => formatCurrency(val)}
                />
                <Bar dataKey="Receitas" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Despesas" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expenses by Category Donut Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 mb-1">
              <PieChartIcon className="w-4 h-4 text-purple-400" />
              Gastos por Categoria
            </h3>
            <p className="text-xs text-slate-400 mb-3">
              Distribuição percentual das despesas deste mês
            </p>
          </div>

          <div className="h-56 w-full relative">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '0.75rem',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                    formatter={(val: number) => formatCurrency(val)}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                Nenhuma despesa registrada este mês.
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-slate-800">
            {pieData.slice(0, 4).map((item) => (
              <div key={item.name} className="flex items-center space-x-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-slate-300 truncate">{item.name}</span>
                <span className="text-slate-400 font-medium ml-auto">
                  {formatCurrency(item.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Budgets Overview & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Budget Progress */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-100">
                Status dos Orçamentos
              </h3>
              <p className="text-xs text-slate-400">
                Acompanhamento dos limites estabelecidos por categoria
              </p>
            </div>
            <button
              onClick={() => onNavigateTab('budgets')}
              className="text-xs text-emerald-400 hover:underline font-semibold flex items-center gap-1"
            >
              Ver todos <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {budgetProgress.slice(0, 4).map((b) => (
              <div key={b.category} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">{b.category}</span>
                  <span className="text-slate-400">
                    <strong className={b.isOver ? 'text-rose-400' : 'text-slate-200'}>
                      {formatCurrency(b.spent)}
                    </strong>{' '}
                    / {formatCurrency(b.limit)}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      b.isOver
                        ? 'bg-rose-500'
                        : b.percent > 80
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${b.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions List */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-100">
                Últimas Transações
              </h3>
              <p className="text-xs text-slate-400">
                Lançamentos recentes da sua conta
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={onOpenNewTransaction}
                className="p-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-lg flex items-center gap-1 font-semibold border border-slate-700"
              >
                <Plus className="w-3.5 h-3.5" /> Adicionar
              </button>
              <button
                onClick={() => onNavigateTab('transactions')}
                className="text-xs text-emerald-400 hover:underline font-semibold flex items-center gap-1"
              >
                Ver tudo
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {monthTransactions.slice(0, 5).map((t) => {
              const badge = getCategoryBadge(t.category as TransactionCategory);
              const isIncome = t.type === 'income';
              return (
                <div
                  key={t.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 transition-all"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                        isIncome
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-rose-500/10 text-rose-400'
                      }`}
                    >
                      {isIncome ? '+' : '-'}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-200 line-clamp-1">
                        {t.description}
                      </p>
                      <div className="flex items-center space-x-2 mt-0.5">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-md border ${badge.bg} ${badge.color} ${badge.border}`}
                        >
                          {t.category}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {formatDateBR(t.date)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`text-xs font-bold ${
                        isIncome ? 'text-emerald-400' : 'text-slate-200'
                      }`}
                    >
                      {isIncome ? '+' : '-'} {formatCurrency(t.amount)}
                    </span>
                    <p className="text-[10px] text-slate-500">{t.paymentMethod}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
