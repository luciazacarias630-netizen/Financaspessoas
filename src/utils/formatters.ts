import { Transaction, Account, FinancialSummary, TransactionCategory } from '../types';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount);
}

export function formatDateBR(dateString: string): string {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  if (!year || !month || !day) return dateString;
  return `${day}/${month}/${year}`;
}

export function getCategoryBadge(category: TransactionCategory): {
  color: string;
  bg: string;
  border: string;
} {
  switch (category) {
    case 'Alimentação':
      return { color: 'text-amber-700 dark:text-amber-300', bg: 'bg-amber-50 dark:bg-amber-950/40', border: 'border-amber-200 dark:border-amber-800/50' };
    case 'Moradia':
      return { color: 'text-indigo-700 dark:text-indigo-300', bg: 'bg-indigo-50 dark:bg-indigo-950/40', border: 'border-indigo-200 dark:border-indigo-800/50' };
    case 'Transporte':
      return { color: 'text-blue-700 dark:text-blue-300', bg: 'bg-blue-50 dark:bg-blue-950/40', border: 'border-blue-200 dark:border-blue-800/50' };
    case 'Lazer':
      return { color: 'text-pink-700 dark:text-pink-300', bg: 'bg-pink-50 dark:bg-pink-950/40', border: 'border-pink-200 dark:border-pink-800/50' };
    case 'Saúde':
      return { color: 'text-emerald-700 dark:text-emerald-300', bg: 'bg-emerald-50 dark:bg-emerald-950/40', border: 'border-emerald-200 dark:border-emerald-800/50' };
    case 'Educação':
      return { color: 'text-cyan-700 dark:text-cyan-300', bg: 'bg-cyan-50 dark:bg-cyan-950/40', border: 'border-cyan-200 dark:border-cyan-800/50' };
    case 'Compras':
      return { color: 'text-purple-700 dark:text-purple-300', bg: 'bg-purple-50 dark:bg-purple-950/40', border: 'border-purple-200 dark:border-purple-800/50' };
    case 'Salário':
      return { color: 'text-emerald-800 dark:text-emerald-200', bg: 'bg-emerald-100 dark:bg-emerald-900/50', border: 'border-emerald-300 dark:border-emerald-700' };
    case 'Freelance':
      return { color: 'text-teal-700 dark:text-teal-300', bg: 'bg-teal-50 dark:bg-teal-950/40', border: 'border-teal-200 dark:border-teal-800/50' };
    case 'Investimentos':
      return { color: 'text-violet-700 dark:text-violet-300', bg: 'bg-violet-50 dark:bg-violet-950/40', border: 'border-violet-200 dark:border-violet-800/50' };
    default:
      return { color: 'text-slate-700 dark:text-slate-300', bg: 'bg-slate-100 dark:bg-slate-800', border: 'border-slate-200 dark:border-slate-700' };
  }
}

export function calculateSummary(
  transactions: Transaction[],
  accounts: Account[],
  selectedMonth: string // YYYY-MM
): FinancialSummary {
  // 1. Total Balance from active liquid and investment accounts
  const totalBalance = accounts.reduce((acc, a) => {
    return acc + a.balance;
  }, 0);

  // 2. Monthly transactions for selected month
  const monthTransactions = transactions.filter((t) =>
    t.date.startsWith(selectedMonth)
  );

  const monthlyIncome = monthTransactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const monthlyExpenses = monthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const netSavings = monthlyIncome - monthlyExpenses;

  const savingsRate =
    monthlyIncome > 0
      ? Math.max(0, Math.round((netSavings / monthlyIncome) * 100))
      : 0;

  const creditCardSpent = monthTransactions
    .filter((t) => t.paymentMethod === 'Cartão de Crédito' && t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  return {
    totalBalance,
    monthlyIncome,
    monthlyExpenses,
    netSavings,
    savingsRate,
    creditCardSpent,
  };
}
