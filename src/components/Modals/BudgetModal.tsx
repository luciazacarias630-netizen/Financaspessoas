import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Budget, TransactionCategory } from '../../types';

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (budget: Partial<Budget>) => void;
  initialData?: Budget | null;
  selectedMonth: string;
}

export const BudgetModal: React.FC<BudgetModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  selectedMonth,
}) => {
  const [category, setCategory] = useState<TransactionCategory>('Alimentação');
  const [monthlyLimit, setMonthlyLimit] = useState('');

  useEffect(() => {
    if (initialData) {
      setCategory(initialData.category);
      setMonthlyLimit(initialData.monthlyLimit.toString());
    } else {
      setCategory('Alimentação');
      setMonthlyLimit('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const limitNum = parseFloat(monthlyLimit.replace(',', '.'));
    if (isNaN(limitNum) || limitNum <= 0) return;

    onSave({
      id: initialData?.id,
      category,
      monthlyLimit: limitNum,
      month: selectedMonth,
    });

    onClose();
  };

  const categories: TransactionCategory[] = [
    'Alimentação',
    'Moradia',
    'Transporte',
    'Lazer',
    'Saúde',
    'Educação',
    'Compras',
    'Investimentos',
    'Outros',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-bold text-slate-100">
            {initialData ? 'Editar Orçamento' : 'Definir Teto de Orçamento'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="text-slate-400 font-semibold">Categoria</label>
            <select
              value={category}
              onChange={(e: any) => setCategory(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 outline-none focus:border-emerald-500"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-slate-400 font-semibold">
              Teto de Gastos Mensal (R$) *
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={monthlyLimit}
              onChange={(e) => setMonthlyLimit(e.target.value)}
              placeholder="Ex: 1500,00"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-bold"
            />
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
              Salvar Teto
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
