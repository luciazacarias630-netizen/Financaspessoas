import React, { useState } from 'react';
import { X, Sparkles, Check, ArrowRight, AlertTriangle } from 'lucide-react';
import { Transaction, TransactionCategory, PaymentMethod } from '../../types';
import { formatCurrency } from '../../utils/formatters';

interface ReceiptParserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddParsedTransaction: (tx: Partial<Transaction>) => void;
}

export const ReceiptParserModal: React.FC<ReceiptParserModalProps> = ({
  isOpen,
  onClose,
  onAddParsedTransaction,
}) => {
  const [inputText, setInputText] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [parsedResult, setParsedResult] = useState<any | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);

  if (!isOpen) return null;

  const sampleReceipts = [
    'Sua compra de R$ 184,90 no Supermercado Carrefour foi aprovada no cartão Nubank final 8821.',
    'PIX recebido R$ 1.200,00 de Cliente ABC Servicos em 24/07.',
    'Pagamento efetuado: Droga Raia R$ 85,50 com Cartão de Débito Itaú.',
  ];

  const handleParseText = async () => {
    if (!inputText.trim()) return;
    setIsParsing(true);
    setParseError(null);
    setParsedResult(null);

    try {
      const response = await fetch('/api/ai/parse-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ textInput: inputText }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Falha ao processar texto.');
      }

      const data = await response.json();
      setParsedResult(data);
    } catch (err: any) {
      console.error(err);
      setParseError(
        err.message || 'Erro ao conectar com o serviço de leitura com IA.'
      );
    } finally {
      setIsParsing(false);
    }
  };

  const handleConfirmAndAdd = () => {
    if (!parsedResult) return;

    onAddParsedTransaction({
      description: parsedResult.description || 'Compra leitor IA',
      amount: parsedResult.amount || 0,
      type: (parsedResult.type as any) === 'income' ? 'income' : 'expense',
      category: (parsedResult.category as TransactionCategory) || 'Outros',
      paymentMethod: (parsedResult.paymentMethod as PaymentMethod) || 'Cartão de Crédito',
      notes: parsedResult.notes || 'Importado via Leitor Inteligente de Comprovantes',
      status: 'completed',
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-xl">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">
                Leitor de Comprovantes com IA
              </h3>
              <p className="text-[10px] text-slate-400">
                Cole o texto do SMS bancário, comprovante PIX ou nota fiscal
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

        <div className="space-y-3 text-xs">
          <div>
            <label className="text-slate-300 font-semibold mb-1 block">
              Texto ou Notificação Bancária:
            </label>
            <textarea
              rows={3}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Cole aqui a mensagem do banco (ex: Compra aprovada de R$ 85,90 no Posto Shell...)"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Quick sample chips */}
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-medium">Exemplos rápidos:</span>
            <div className="flex flex-col gap-1">
              {sampleReceipts.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setInputText(sample)}
                  className="text-left text-[11px] bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 p-2 rounded-lg border border-slate-800/80 transition-colors truncate"
                >
                  "{sample}"
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleParseText}
            disabled={!inputText.trim() || isParsing}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl transition-all flex items-center justify-center space-x-2 shadow-md"
          >
            <Sparkles className={`w-4 h-4 text-amber-300 ${isParsing ? 'animate-spin' : ''}`} />
            <span>{isParsing ? 'Extraindo dados com Gemini...' : 'Extrair Lançamento com IA'}</span>
          </button>

          {parseError && (
            <div className="p-3 bg-rose-950/40 border border-rose-800/60 rounded-xl text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          {parsedResult && (
            <div className="bg-slate-950 border border-indigo-500/40 rounded-xl p-4 space-y-3 mt-2 animate-fade-in">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                  <Check className="w-4 h-4" /> Dados Extraídos com Sucesso
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    parsedResult.type === 'income'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  {parsedResult.type === 'income' ? 'Receita (+)' : 'Despesa (-)'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px]">Descrição:</span>
                  <strong className="text-slate-200">{parsedResult.description}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Valor:</span>
                  <strong className="text-emerald-400 font-bold">
                    {formatCurrency(parsedResult.amount)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Categoria:</span>
                  <span className="text-indigo-300 font-medium">{parsedResult.category}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Forma Pagamento:</span>
                  <span className="text-slate-300">{parsedResult.paymentMethod}</span>
                </div>
              </div>

              <button
                onClick={handleConfirmAndAdd}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2 rounded-xl transition-all flex items-center justify-center space-x-1 shadow-md"
              >
                <span>Confirmar e Adicionar Lançamento</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
