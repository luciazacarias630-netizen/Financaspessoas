import React from 'react';
import {
  Target,
  Plus,
  ShieldCheck,
  Plane,
  Car,
  Home,
  Briefcase,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Calendar,
  CheckCircle2,
  DollarSign,
} from 'lucide-react';
import { FinancialGoal } from '../types';
import { formatCurrency, formatDateBR } from '../utils/formatters';

interface GoalsViewProps {
  goals: FinancialGoal[];
  onOpenGoalModal: (goal?: FinancialGoal) => void;
  onOpenDepositModal: (goal: FinancialGoal) => void;
  onDeleteGoal: (id: string) => void;
}

export const GoalsView: React.FC<GoalsViewProps> = ({
  goals,
  onOpenGoalModal,
  onOpenDepositModal,
  onDeleteGoal,
}) => {
  const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
  const totalSaved = goals.reduce((sum, g) => sum + g.currentAmount, 0);
  const totalProgress =
    totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'ShieldCheck':
        return <ShieldCheck className="w-5 h-5 text-emerald-400" />;
      case 'Plane':
        return <Plane className="w-5 h-5 text-blue-400" />;
      case 'Car':
        return <Car className="w-5 h-5 text-violet-400" />;
      case 'Home':
        return <Home className="w-5 h-5 text-amber-400" />;
      default:
        return <Target className="w-5 h-5 text-teal-400" />;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            Objetivos e Metas Financeiras
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Planeje seus sonhos e acompanhe a evolução das suas economias
          </p>
        </div>

        <button
          onClick={() => onOpenGoalModal()}
          className="flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-md shadow-emerald-950/40"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Meta</span>
        </button>
      </div>

      {/* Global Progress Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase">
              Progresso Geral das Metas
            </span>
            <p className="text-2xl font-bold text-slate-100 mt-0.5">
              {formatCurrency(totalSaved)}{' '}
              <span className="text-sm font-normal text-slate-400">
                acumulados de {formatCurrency(totalTarget)}
              </span>
            </p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold text-emerald-400">
              {totalProgress}%
            </span>
            <p className="text-xs text-slate-400">Concluído</p>
          </div>
        </div>

        <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all"
            style={{ width: `${totalProgress}%` }}
          />
        </div>
      </div>

      {/* Goals Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.map((goal) => {
          const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
          const percent = Math.min(
            100,
            Math.round((goal.currentAmount / goal.targetAmount) * 100)
          );
          const isCompleted = goal.currentAmount >= goal.targetAmount;

          return (
            <div
              key={goal.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 flex flex-col justify-between space-y-4 shadow-sm transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700">
                      {getIcon(goal.iconName)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-100">
                        {goal.title}
                      </h3>
                      <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded-md border border-slate-700">
                        {goal.category}
                      </span>
                    </div>
                  </div>

                  {isCompleted && (
                    <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Concluído
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-bold text-emerald-400">
                      {formatCurrency(goal.currentAmount)}
                    </span>
                    <span className="text-xs text-slate-400">
                      meta de {formatCurrency(goal.targetAmount)}
                    </span>
                  </div>

                  <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                    <span>Faltam {formatCurrency(remaining)}</span>
                    <span className="font-semibold text-slate-200">
                      {percent}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 text-xs text-slate-400 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>Prazo final: {formatDateBR(goal.deadline)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2 pt-2 border-t border-slate-800">
                <button
                  onClick={() => onOpenDepositModal(goal)}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold py-2 rounded-xl transition-all flex items-center justify-center gap-1"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Aportar Valor</span>
                </button>

                <button
                  onClick={() => onOpenGoalModal(goal)}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition-colors"
                >
                  Editar
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
