import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Account, AccountType } from '../../types';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (account: Partial<Account>) => void;
  initialData?: Account | null;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
}) => {
  const [name, setName] = useState('');
  const [bankName, setBankName] = useState('');
  const [type, setType] = useState<AccountType>('checking');
  const [balance, setBalance] = useState('');
  const [color, setColor] = useState('#3b82f6');
  const [creditLimit, setCreditLimit] = useState('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setBankName(initialData.bankName);
      setType(initialData.type);
      setBalance(initialData.balance.toString());
      setColor(initialData.color || '#3b82f6');
      setCreditLimit(initialData.creditLimit?.toString() || '');
    } else {
      setName('');
      setBankName('');
      setType('checking');
      setBalance('0');
      setColor('#3b82f6');
      setCreditLimit('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const balNum = parseFloat(balance.replace(',', '.')) || 0;
    const limitNum = parseFloat(creditLimit.replace(',', '.')) || undefined;

    if (!name.trim() || !bankName.trim()) return;

    onSave({
      id: initialData?.id,
      name,
      bankName,
      type,
      balance: type === 'credit' ? -Math.abs(balNum) : balNum,
      color,
      creditLimit: type === 'credit' ? limitNum : undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-bold text-slate-100">
            {initialData ? 'Editar Conta' : 'Nova Conta ou Cartão'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-slate-400 font-semibold">Tipo de Conta</label>
              <select
                value={type}
                onChange={(e: any) => setType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 outline-none focus:border-emerald-500"
              >
                <option value="checking">Conta Corrente</option>
                <option value="credit">Cartão de Crédito</option>
                <option value="investment">Investimentos</option>
                <option value="wallet">Carteira (Dinheiro)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-slate-400 font-semibold">Instituição / Banco *</label>
              <input
                type="text"
                required
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="Ex: Nubank, Itaú, C6"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-slate-400 font-semibold">Nome de Identificação *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Nubank Principal, Itaú Empresa"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-slate-400 font-semibold">
                {type === 'credit' ? 'Fatura Atual (R$)' : 'Saldo Inicial (R$)'}
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                placeholder="0,00"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-bold"
              />
            </div>

            {type === 'credit' && (
              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Limite Total (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={creditLimit}
                  onChange={(e) => setCreditLimit(e.target.value)}
                  placeholder="Ex: 5000,00"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-bold"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-slate-400 font-semibold">Cor do Card</label>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-full h-9 bg-slate-950 border border-slate-800 rounded-xl p-1 cursor-pointer"
              />
            </div>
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
              Salvar Conta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
