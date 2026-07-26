import React, { useState } from 'react';
import {
  Search,
  Filter,
  Plus,
  Sparkles,
  Trash2,
  Edit2,
  ArrowUpRight,
  ArrowDownRight,
  ArrowUpDown,
  Tag,
  CreditCard,
  Calendar,
  DollarSign,
  Download,
} from 'lucide-react';
import {
  Transaction,
  Account,
  TransactionCategory,
  TransactionType,
  PaymentMethod,
} from '../types';
import {
  formatCurrency,
  formatDateBR,
  getCategoryBadge,
} from '../utils/formatters';

interface TransactionsViewProps {
  transactions: Transaction[];
  accounts: Account[];
  selectedMonth: string;
  onOpenNewTransaction: () => void;
  onOpenEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  onOpenReceiptParser: () => void;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  transactions,
  accounts,
  selectedMonth,
  onOpenNewTransaction,
  onOpenEditTransaction,
  onDeleteTransaction,
  onOpenReceiptParser,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedAccount, setSelectedAccount] = useState<string>('all');
  const [selectedMethod, setSelectedMethod] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'>('date-desc');

  const categories: TransactionCategory[] = [
    'Alimentação',
    'Moradia',
    'Transporte',
    'Lazer',
    'Saúde',
    'Educação',
    'Compras',
    'Salário',
    'Freelance',
    'Investimentos',
    'Outros',
  ];

  const paymentMethods: PaymentMethod[] = [
    'Pix',
    'Cartão de Crédito',
    'Cartão de Débito',
    'Dinheiro',
    'Transferência',
  ];

  // Filter & Sort Logic
  const filteredTransactions = transactions
    .filter((t) => {
      // Month Filter
      if (selectedMonth && !t.date.startsWith(selectedMonth)) return false;

      // Search SearchTerm Filter
      if (
        searchTerm &&
        !t.description.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !t.notes?.toLowerCase().includes(searchTerm.toLowerCase())
      ) {
        return false;
      }

      // Type Filter
      if (selectedType !== 'all' && t.type !== selectedType) return false;

      // Category Filter
      if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;

      // Account Filter
      if (selectedAccount !== 'all' && t.accountId !== selectedAccount) return false;

      // Method Filter
      if (selectedMethod !== 'all' && t.paymentMethod !== selectedMethod) return false;

      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'date-desc') return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === 'date-asc') return new Date(a.date).getTime() - new Date(b.date).getTime();
      if (sortBy === 'amount-desc') return b.amount - a.amount;
      if (sortBy === 'amount-asc') return a.amount - b.amount;
      return 0;
    });

  // Calculate Filtered Totals
  const totalIncome = filteredTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = filteredTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balanceResult = totalIncome - totalExpense;

  const getAccountName = (accId: string) => {
    const acc = accounts.find((a) => a.id === accId);
    return acc ? acc.name : 'Conta Geral';
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Controls Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            Lançamentos e Transações
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Gerencie todas as entradas, saídas e movimentações do período selecionado
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenReceiptParser}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition-all shadow-md"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Ler Comprovante (IA)</span>
          </button>

          <button
            onClick={onOpenNewTransaction}
            className="flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-md shadow-emerald-950/40"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Transação</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Input */}
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por descrição..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="all">Todos os Tipos</option>
            <option value="income">Receitas (+)</option>
            <option value="expense">Despesas (-)</option>
          </select>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="all">Todas Categorias</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Account Filter */}
          <select
            value={selectedAccount}
            onChange={(e) => setSelectedAccount(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="all">Todas as Contas</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name}
              </option>
            ))}
          </select>
        </div>

        {/* Secondary Filter Row: Sort & Summary Counters */}
        <div className="flex flex-wrap items-center justify-between pt-2 border-t border-slate-800 text-xs gap-3">
          <div className="flex items-center space-x-2 text-slate-400">
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>Ordenar por:</span>
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-slate-200 outline-none"
            >
              <option value="date-desc">Data (Mais recente)</option>
              <option value="date-asc">Data (Mais antiga)</option>
              <option value="amount-desc">Valor (Maior primeiro)</option>
              <option value="amount-asc">Valor (Menor primeiro)</option>
            </select>
          </div>

          <div className="flex items-center space-x-4 font-medium">
            <span className="text-emerald-400">
              Receitas: {formatCurrency(totalIncome)}
            </span>
            <span className="text-rose-400">
              Despesas: {formatCurrency(totalExpense)}
            </span>
            <span className="text-slate-300 font-bold border-l border-slate-800 pl-3">
              Resultado: {formatCurrency(balanceResult)}
            </span>
          </div>
        </div>
      </div>

      {/* Transactions Table / List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        {filteredTransactions.length > 0 ? (
          <div className="divide-y divide-slate-800/60">
            {filteredTransactions.map((tx) => {
              const badge = getCategoryBadge(tx.category as TransactionCategory);
              const isIncome = tx.type === 'income';

              return (
                <div
                  key={tx.id}
                  className="p-4 hover:bg-slate-800/40 transition-colors flex flex-wrap items-center justify-between gap-4"
                >
                  {/* Left: Icon & Description */}
                  <div className="flex items-center space-x-3 min-w-[240px] flex-1">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isIncome
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      {isIncome ? (
                        <ArrowUpRight className="w-5 h-5" />
                      ) : (
                        <ArrowDownRight className="w-5 h-5" />
                      )}
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold text-slate-100">
                        {tx.description}
                      </h4>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span
                          className={`text-[10px] font-medium px-2 py-0.5 rounded-md border ${badge.bg} ${badge.color} ${badge.border}`}
                        >
                          {tx.category}
                        </span>
                        <span className="text-[10px] text-slate-400 flex items-center gap-1">
                          <CreditCard className="w-3 h-3 text-slate-500" />
                          {getAccountName(tx.accountId)}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          • {tx.paymentMethod}
                        </span>
                        {tx.isRecurring && (
                          <span className="text-[10px] bg-slate-800 text-indigo-300 px-1.5 py-0.5 rounded">
                            Recorrente
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Middle: Date */}
                  <div className="text-xs text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>{formatDateBR(tx.date)}</span>
                  </div>

                  {/* Right: Amount & Actions */}
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <span
                        className={`text-sm font-bold tracking-tight ${
                          isIncome ? 'text-emerald-400' : 'text-slate-100'
                        }`}
                      >
                        {isIncome ? '+' : '-'} {formatCurrency(tx.amount)}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => onOpenEditTransaction(tx)}
                        className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-slate-800 rounded-lg transition-colors"
                        title="Editar transação"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteTransaction(tx.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                        title="Excluir transação"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center text-slate-500 space-y-3">
            <Filter className="w-8 h-8 mx-auto text-slate-600" />
            <p className="text-sm font-medium text-slate-300">
              Nenhuma transação encontrada com os filtros atuais.
            </p>
            <p className="text-xs text-slate-500">
              Tente redefinir a busca ou adicione um novo lançamento.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
