import React, { useState, useEffect } from 'react';
import {
  Account,
  Budget,
  FinancialGoal,
  Transaction,
} from './types';
import {
  INITIAL_ACCOUNTS,
  INITIAL_BUDGETS,
  INITIAL_GOALS,
  INITIAL_TRANSACTIONS,
} from './data/initialData';
import { calculateSummary } from './utils/formatters';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { TransactionsView } from './components/TransactionsView';
import { BudgetsView } from './components/BudgetsView';
import { GoalsView } from './components/GoalsView';
import { AccountsView } from './components/AccountsView';
import { AiAdvisorView } from './components/AiAdvisorView';

import { TransactionModal } from './components/Modals/TransactionModal';
import { ReceiptParserModal } from './components/Modals/ReceiptParserModal';
import { BudgetModal } from './components/Modals/BudgetModal';
import { GoalModal } from './components/Modals/GoalModal';
import { DepositGoalModal } from './components/Modals/DepositGoalModal';
import { AccountModal } from './components/Modals/AccountModal';

export default function App() {
  // Persistence in localStorage
  const [accounts, setAccounts] = useState<Account[]>(() => {
    const saved = localStorage.getItem('financas_accounts');
    return saved ? JSON.parse(saved) : INITIAL_ACCOUNTS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('financas_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem('financas_budgets');
    return saved ? JSON.parse(saved) : INITIAL_BUDGETS;
  });

  const [goals, setGoals] = useState<FinancialGoal[]>(() => {
    const saved = localStorage.getItem('financas_goals');
    return saved ? JSON.parse(saved) : INITIAL_GOALS;
  });

  // UI state
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-07');

  // Modals state
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<FinancialGoal | null>(null);

  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [depositGoal, setDepositGoal] = useState<FinancialGoal | null>(null);

  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('financas_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem('financas_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('financas_budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('financas_goals', JSON.stringify(goals));
  }, [goals]);

  // Summary Metrics
  const summary = calculateSummary(transactions, accounts, selectedMonth);

  // Handlers: Transactions
  const handleSaveTransaction = (txData: Partial<Transaction>) => {
    if (txData.id) {
      // Edit
      setTransactions((prev) =>
        prev.map((t) => (t.id === txData.id ? ({ ...t, ...txData } as Transaction) : t))
      );
    } else {
      // Create
      const newTx: Transaction = {
        id: `tx-${Date.now()}`,
        description: txData.description || 'Novo Lançamento',
        amount: txData.amount || 0,
        type: txData.type || 'expense',
        category: txData.category || 'Outros',
        accountId: txData.accountId || accounts[0]?.id || 'acc-1',
        date: txData.date || `${selectedMonth}-15`,
        paymentMethod: txData.paymentMethod || 'Cartão de Crédito',
        notes: txData.notes,
        isRecurring: txData.isRecurring,
        status: 'completed',
      };

      setTransactions((prev) => [newTx, ...prev]);

      // Update account balance
      setAccounts((prevAccs) =>
        prevAccs.map((acc) => {
          if (acc.id === newTx.accountId) {
            const delta = newTx.type === 'income' ? newTx.amount : -newTx.amount;
            return { ...acc, balance: acc.balance + delta };
          }
          return acc;
        })
      );
    }
  };

  const handleDeleteTransaction = (id: string) => {
    const tx = transactions.find((t) => t.id === id);
    if (!tx) return;

    // Reverse balance effect
    setAccounts((prevAccs) =>
      prevAccs.map((acc) => {
        if (acc.id === tx.accountId) {
          const delta = tx.type === 'income' ? -tx.amount : tx.amount;
          return { ...acc, balance: acc.balance + delta };
        }
        return acc;
      })
    );

    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  // Handlers: Budgets
  const handleSaveBudget = (budgetData: Partial<Budget>) => {
    if (budgetData.id) {
      setBudgets((prev) =>
        prev.map((b) => (b.id === budgetData.id ? ({ ...b, ...budgetData } as Budget) : b))
      );
    } else {
      const newB: Budget = {
        id: `b-${Date.now()}`,
        category: budgetData.category || 'Outros',
        monthlyLimit: budgetData.monthlyLimit || 1000,
        month: selectedMonth,
      };
      setBudgets((prev) => [...prev, newB]);
    }
  };

  // Handlers: Goals
  const handleSaveGoal = (goalData: Partial<FinancialGoal>) => {
    if (goalData.id) {
      setGoals((prev) =>
        prev.map((g) => (g.id === goalData.id ? ({ ...g, ...goalData } as FinancialGoal) : g))
      );
    } else {
      const newG: FinancialGoal = {
        id: `g-${Date.now()}`,
        title: goalData.title || 'Nova Meta',
        targetAmount: goalData.targetAmount || 10000,
        currentAmount: goalData.currentAmount || 0,
        deadline: goalData.deadline || '2026-12-31',
        category: goalData.category || 'Geral',
        color: '#10b981',
        iconName: goalData.iconName || 'Target',
      };
      setGoals((prev) => [...prev, newG]);
    }
  };

  const handleDepositGoal = (goalId: string, amount: number, accountId: string) => {
    // Add to goal
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId ? { ...g, currentAmount: g.currentAmount + amount } : g
      )
    );

    // Deduct from account
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === accountId ? { ...acc, balance: acc.balance - amount } : acc
      )
    );

    // Create deposit transaction record
    const goalObj = goals.find((g) => g.id === goalId);
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        description: `Aporte Meta: ${goalObj?.title || 'Economia'}`,
        amount: amount,
        type: 'expense',
        category: 'Investimentos',
        accountId: accountId,
        date: `${selectedMonth}-15`,
        paymentMethod: 'Pix',
        notes: 'Aporte de metas financeiras',
        status: 'completed',
      },
      ...prev,
    ]);
  };

  // Handlers: Accounts
  const handleSaveAccount = (accData: Partial<Account>) => {
    if (accData.id) {
      setAccounts((prev) =>
        prev.map((a) => (a.id === accData.id ? ({ ...a, ...accData } as Account) : a))
      );
    } else {
      const newAcc: Account = {
        id: `acc-${Date.now()}`,
        name: accData.name || 'Nova Conta',
        type: accData.type || 'checking',
        balance: accData.balance || 0,
        bankName: accData.bankName || 'Banco',
        color: accData.color || '#3b82f6',
        creditLimit: accData.creditLimit,
      };
      setAccounts((prev) => [...prev, newAcc]);
    }
  };

  const handleDeleteAccount = (id: string) => {
    setAccounts((prev) => prev.filter((a) => a.id !== id));
  };

  // Reset Sample Data
  const handleResetData = () => {
    if (confirm('Deseja realmente restaurar os dados de exemplo padrão?')) {
      setAccounts(INITIAL_ACCOUNTS);
      setTransactions(INITIAL_TRANSACTIONS);
      setBudgets(INITIAL_BUDGETS);
      setGoals(INITIAL_GOALS);
      localStorage.clear();
    }
  };

  // Export JSON Data
  const handleExportData = () => {
    const data = {
      accounts,
      transactions,
      budgets,
      goals,
      exportDate: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `financas_pessoais_backup_${selectedMonth}.json`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* Top Header & Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedMonth={selectedMonth}
        setSelectedMonth={setSelectedMonth}
        totalBalance={summary.totalBalance}
        onOpenNewTransaction={() => {
          setEditingTx(null);
          setIsTxModalOpen(true);
        }}
        onOpenReceiptParser={() => setIsReceiptModalOpen(true)}
        onResetData={handleResetData}
        onExportData={handleExportData}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            summary={summary}
            transactions={transactions}
            budgets={budgets}
            selectedMonth={selectedMonth}
            onOpenNewTransaction={() => {
              setEditingTx(null);
              setIsTxModalOpen(true);
            }}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionsView
            transactions={transactions}
            accounts={accounts}
            selectedMonth={selectedMonth}
            onOpenNewTransaction={() => {
              setEditingTx(null);
              setIsTxModalOpen(true);
            }}
            onOpenEditTransaction={(tx) => {
              setEditingTx(tx);
              setIsTxModalOpen(true);
            }}
            onDeleteTransaction={handleDeleteTransaction}
            onOpenReceiptParser={() => setIsReceiptModalOpen(true)}
          />
        )}

        {activeTab === 'budgets' && (
          <BudgetsView
            budgets={budgets}
            transactions={transactions}
            selectedMonth={selectedMonth}
            onOpenBudgetModal={(b) => {
              setEditingBudget(b || null);
              setIsBudgetModalOpen(true);
            }}
          />
        )}

        {activeTab === 'goals' && (
          <GoalsView
            goals={goals}
            onOpenGoalModal={(g) => {
              setEditingGoal(g || null);
              setIsGoalModalOpen(true);
            }}
            onOpenDepositModal={(g) => {
              setDepositGoal(g);
              setIsDepositModalOpen(true);
            }}
            onDeleteGoal={(id) => setGoals((prev) => prev.filter((g) => g.id !== id))}
          />
        )}

        {activeTab === 'accounts' && (
          <AccountsView
            accounts={accounts}
            onOpenAccountModal={(acc) => {
              setEditingAccount(acc || null);
              setIsAccountModalOpen(true);
            }}
            onDeleteAccount={handleDeleteAccount}
          />
        )}

        {activeTab === 'ai-advisor' && (
          <AiAdvisorView
            summary={summary}
            transactions={transactions}
            budgets={budgets}
            goals={goals}
          />
        )}
      </main>

      {/* Modals */}
      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        onSave={handleSaveTransaction}
        accounts={accounts}
        initialData={editingTx}
        selectedMonth={selectedMonth}
      />

      <ReceiptParserModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        onAddParsedTransaction={handleSaveTransaction}
      />

      <BudgetModal
        isOpen={isBudgetModalOpen}
        onClose={() => setIsBudgetModalOpen(false)}
        onSave={handleSaveBudget}
        initialData={editingBudget}
        selectedMonth={selectedMonth}
      />

      <GoalModal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        onSave={handleSaveGoal}
        initialData={editingGoal}
      />

      <DepositGoalModal
        isOpen={isDepositModalOpen}
        onClose={() => setIsDepositModalOpen(false)}
        goal={depositGoal}
        accounts={accounts}
        onDeposit={handleDepositGoal}
      />

      <AccountModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
        onSave={handleSaveAccount}
        initialData={editingAccount}
      />
    </div>
  );
}
