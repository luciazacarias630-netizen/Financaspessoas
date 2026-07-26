import React, { useState } from 'react';
import { X, TrendingUp } from 'lucide-react';
import { FinancialGoal, Account } from '../../types';
import { formatCurrency } from '../../utils/formatters';

interface DepositGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  goal: FinancialGoal | null;
  accounts: Account[];
  onDeposit: (goalId: string, amount: number, accountId: string) => void;
}

export const DepositGoalModal: React.FC<DepositGoalModalProps> = ({
  isOpen,
  onClose,
  goal,
  accounts,
  onDeposit,
}) => {
  const [depositAmount, setDepositAmount] = useState('');
  const [selectedAccount, setSelectedAccount] = useState('');

  if (!isOpen || !goal) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(depositAmount.replace(',', '.'));
    if (isNaN(val) || val <= 0) return;

    onDeposit(goal.id, val, selectedAccount || accounts[0]?.id);
    setDepositAmount('');
    onClose();
  };

  const activeAccounts = accounts.filter((a) => a.type !== 'credit');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">
                Aportar em {goal.title}
              </h3>
              <p className="text-[10px] text-slate-400">
                Adicione economias para acelerar sua conquista
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between text-slate-300">
            <span>Saldo Atual da Meta:</span>
            <strong className="text-emerald-400">{formatCurrency(goal.currentAmount)}</strong>
          </div>

          <div className="space-y-1">
            <label className="text-slate-400 font-semibold">Valor do Aporte (R$) *</label>
            <input
              type="number"
              step="0.01"
              required
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              placeholder="Ex: 500,00"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-200 focus:outline-none focus:border-emerald-500 text-sm font-bold"
            />
          </div>

          <div className="space-y-1">
            <label className="text-slate-400 font-semibold">Origem do Dinheiro</label>
            <select
              value={selectedAccount}
              onChange={(e) => setSelectedAccount(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 outline-none focus:border-emerald-500"
            >
              {activeAccounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({formatCurrency(acc.balance)})
                </option>
              ))}
            </select>
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-md"
            >
              Confirmar Aporte
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
