import React, { useState } from 'react';
import {
  PieChart,
  Plus,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Edit2,
  TrendingDown,
  DollarSign,
} from 'lucide-react';
import { Budget, Transaction, TransactionCategory } from '../types';
import {
  formatCurrency,
  getCategoryBadge,
} from '../utils/formatters';

interface BudgetsViewProps {
  budgets: Budget[];
  transactions: Transaction[];
  selectedMonth: string;
  onOpenBudgetModal: (budget?: Budget) => void;
}

export const BudgetsView: React.FC<BudgetsViewProps> = ({
  budgets,
  transactions,
  selectedMonth,
  onOpenBudgetModal,
}) => {
  // Filter month expenses
  const monthExpenses = transactions.filter(
    (t) => t.date.startsWith(selectedMonth) && t.type === 'expense'
  );

  // Calculate budget stats
  const budgetStats = budgets.map((b) => {
    const spent = monthExpenses
      .filter((t) => t.category === b.category)
      .reduce((sum, t) => sum + t.amount, 0);

    const remaining = b.monthlyLimit - spent;
    const percent = Math.round((spent / b.monthlyLimit) * 100);
    const isOver = spent > b.monthlyLimit;
    const isWarning = percent >= 80 && !isOver;

    return {
      budget: b,
      spent,
      remaining,
      percent: Math.min(100, percent),
      rawPercent: percent,
      isOver,
      isWarning,
    };
  });

  const totalLimit = budgets.reduce((acc, b) => acc + b.monthlyLimit, 0);
  const totalSpent = budgetStats.reduce((acc, b) => acc + b.spent, 0);
  const totalRemaining = totalLimit - totalSpent;

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            Orçamentos por Categoria
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Defina e controle tetos de gastos para manter sua disciplina financeira
          </p>
        </div>

        <button
          onClick={() => onOpenBudgetModal()}
          className="flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-md shadow-emerald-950/40"
        >
          <Plus className="w-4 h-4" />
          <span>Definir Novo Teto</span>
        </button>
      </div>

      {/* Summary Stat Card */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <span className="text-xs font-semibold text-slate-400 uppercase">
            Teto Total Planejado
          </span>
          <p className="text-2xl font-bold text-slate-100 mt-1">
            {formatCurrency(totalLimit)}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <span className="text-xs font-semibold text-slate-400 uppercase">
            Total Gasto no Mês
          </span>
          <p className="text-2xl font-bold text-purple-400 mt-1">
            {formatCurrency(totalSpent)}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <span className="text-xs font-semibold text-slate-400 uppercase">
            Saldo Disponível nos Orçamentos
          </span>
          <p
            className={`text-2xl font-bold mt-1 ${
              totalRemaining >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {formatCurrency(totalRemaining)}
          </p>
        </div>
      </div>

      {/* Budgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {budgetStats.map((item) => {
          const badge = getCategoryBadge(
            item.budget.category as TransactionCategory
          );

          return (
            <div
              key={item.budget.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 space-y-4 transition-all relative overflow-hidden shadow-sm"
            >
              {/* Category Header */}
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${badge.bg} ${badge.color} ${badge.border}`}
                >
                  {item.budget.category}
                </span>

                <button
                  onClick={() => onOpenBudgetModal(item.budget)}
                  className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
                  title="Editar orçamento"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Amount Numbers */}
              <div>
                <div className="flex items-baseline justify-between text-slate-100">
                  <span className="text-xl font-bold tracking-tight">
                    {formatCurrency(item.spent)}
                  </span>
                  <span className="text-xs text-slate-400">
                    de {formatCurrency(item.budget.monthlyLimit)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 mt-1">
                  <span>
                    {item.isOver ? (
                      <span className="text-rose-400 font-semibold flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> Excedido em{' '}
                        {formatCurrency(Math.abs(item.remaining))}
                      </span>
                    ) : (
                      <span>Restam {formatCurrency(item.remaining)}</span>
                    )}
                  </span>
                  <span className="font-medium text-slate-300">
                    {item.rawPercent}% usado
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
                <div
                  className={`h-full rounded-full transition-all ${
                    item.isOver
                      ? 'bg-rose-500'
                      : item.isWarning
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${item.percent}%` }}
                />
              </div>

              {/* Footer Alert badge if warning or over */}
              {item.isOver && (
                <div className="text-[11px] bg-rose-950/40 text-rose-300 border border-rose-800/50 p-2 rounded-xl flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>
                    Atenção! Você ultrapassou a meta definida para esta categoria.
                  </span>
                </div>
              )}
              {item.isWarning && (
                <div className="text-[11px] bg-amber-950/40 text-amber-300 border border-amber-800/50 p-2 rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Você usou {item.rawPercent}% do seu orçamento.</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
