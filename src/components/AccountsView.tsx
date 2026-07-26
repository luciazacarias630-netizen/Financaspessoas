import React from 'react';
import {
  CreditCard,
  Plus,
  Building2,
  Wallet,
  TrendingUp,
  DollarSign,
  Edit2,
  Trash2,
  CheckCircle,
} from 'lucide-react';
import { Account } from '../types';
import { formatCurrency } from '../utils/formatters';

interface AccountsViewProps {
  accounts: Account[];
  onOpenAccountModal: (acc?: Account) => void;
  onDeleteAccount: (id: string) => void;
}

export const AccountsView: React.FC<AccountsViewProps> = ({
  accounts,
  onOpenAccountModal,
  onDeleteAccount,
}) => {
  const liquidAccounts = accounts.filter((a) => a.type !== 'credit');
  const creditAccounts = accounts.filter((a) => a.type === 'credit');

  const totalLiquid = liquidAccounts.reduce((sum, a) => sum + a.balance, 0);
  const totalCreditDebt = creditAccounts.reduce(
    (sum, a) => sum + Math.abs(a.balance),
    0
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            Contas Bancárias e Cartões de Crédito
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Gerencie saldos bancários, corretoras e faturas de cartão de crédito
          </p>
        </div>

        <button
          onClick={() => onOpenAccountModal()}
          className="flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-md shadow-emerald-950/40"
        >
          <Plus className="w-4 h-4" />
          <span>Adicionar Conta</span>
        </button>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Saldo Líquido em Contas e Investimentos</span>
            <Wallet className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-emerald-400 mt-2">
            {formatCurrency(totalLiquid)}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Faturas Atuais de Cartão de Crédito</span>
            <CreditCard className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-bold text-purple-400 mt-2">
            {formatCurrency(totalCreditDebt)}
          </p>
        </div>
      </div>

      {/* Accounts List */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-200">
          Contas Correntes e Investimentos ({liquidAccounts.length})
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {liquidAccounts.map((acc) => (
            <div
              key={acc.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 space-y-3 transition-all shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white text-xs shadow-md"
                    style={{ backgroundColor: acc.color || '#3b82f6' }}
                  >
                    {acc.bankName.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-100">
                      {acc.name}
                    </h4>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                      {acc.type === 'checking'
                        ? 'Conta Corrente'
                        : acc.type === 'investment'
                        ? 'Investimento'
                        : 'Carteira'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onOpenAccountModal(acc)}
                  className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="pt-2 border-t border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase">
                  Saldo Disponível
                </span>
                <p className="text-xl font-bold text-slate-100 mt-0.5">
                  {formatCurrency(acc.balance)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Credit Cards Section */}
      <div className="space-y-4 pt-4">
        <h3 className="text-sm font-bold text-slate-200">
          Cartões de Crédito ({creditAccounts.length})
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {creditAccounts.map((card) => {
            const limit = card.creditLimit || 5000;
            const currentDebt = Math.abs(card.balance);
            const availableLimit = limit - currentDebt;
            const usedPercent = Math.min(
              100,
              Math.round((currentDebt / limit) * 100)
            );

            return (
              <div
                key={card.id}
                className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 space-y-4 transition-all shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className="p-2.5 rounded-xl text-white shadow-md"
                      style={{ backgroundColor: card.color || '#820ad1' }}
                    >
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-100">
                        {card.name}
                      </h4>
                      <p className="text-[10px] text-slate-400">
                        Fechamento: dia {card.statementClosingDay || 5} • Vencimento: dia {card.dueDate || 12}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => onOpenAccountModal(card)}
                    className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase">
                      Fatura Atual
                    </span>
                    <p className="text-lg font-bold text-purple-400 mt-0.5">
                      {formatCurrency(currentDebt)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase">
                      Limite Disponível
                    </span>
                    <p className="text-lg font-bold text-slate-200 mt-0.5">
                      {formatCurrency(availableLimit)}
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-purple-500 rounded-full transition-all"
                      style={{ width: `${usedPercent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>{usedPercent}% do limite total em uso</span>
                    <span>Limite total: {formatCurrency(limit)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
