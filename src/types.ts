export type TransactionType = 'income' | 'expense' | 'transfer';

export type TransactionCategory =
  | 'Alimentação'
  | 'Moradia'
  | 'Transporte'
  | 'Lazer'
  | 'Saúde'
  | 'Educação'
  | 'Compras'
  | 'Salário'
  | 'Freelance'
  | 'Investimentos'
  | 'Outros';

export type PaymentMethod =
  | 'Pix'
  | 'Cartão de Crédito'
  | 'Cartão de Débito'
  | 'Dinheiro'
  | 'Transferência';

export type AccountType =
  | 'checking'
  | 'credit'
  | 'savings'
  | 'investment'
  | 'wallet';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  bankName: string;
  color: string;
  creditLimit?: number;
  statementClosingDay?: number;
  dueDate?: number;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  accountId: string;
  date: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  notes?: string;
  isRecurring?: boolean;
  status: 'completed' | 'pending';
}

export interface Budget {
  id: string;
  category: TransactionCategory;
  monthlyLimit: number;
  month: string; // YYYY-MM
}

export interface FinancialGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string; // YYYY-MM-DD
  category: string;
  color: string;
  iconName: string;
}

export interface FinancialSummary {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  netSavings: number;
  savingsRate: number;
  creditCardSpent: number;
}

export interface AiAnalysis {
  financialHealthScore: number;
  healthStatusText: string;
  keyInsights: string[];
  warnings: string[];
  actionSteps: string[];
  lastUpdated?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
