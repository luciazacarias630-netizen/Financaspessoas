import React, { useState } from 'react';
import {
  Sparkles,
  Bot,
  Send,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  RefreshCw,
  Lightbulb,
  ShieldCheck,
  User,
  Zap,
} from 'lucide-react';
import {
  AiAnalysis,
  ChatMessage,
  FinancialSummary,
  Transaction,
  Budget,
  FinancialGoal,
} from '../types';
import { formatCurrency } from '../utils/formatters';

interface AiAdvisorViewProps {
  summary: FinancialSummary;
  transactions: Transaction[];
  budgets: Budget[];
  goals: FinancialGoal[];
}

export const AiAdvisorView: React.FC<AiAdvisorViewProps> = ({
  summary,
  transactions,
  budgets,
  goals,
}) => {
  const [analysis, setAnalysis] = useState<AiAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      role: 'assistant',
      content:
        'Olá! Sou o FinBot, seu assistente pessoal de inteligência financeira. Como posso ajudar a organizar suas contas, criar orçamentos ou planejar seus investimentos hoje?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Trigger Gemini AI Analysis
  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          summary,
          transactions,
          budgets,
          goals,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Erro ao realizar diagnóstico financeiro.');
      }

      const data = await response.json();
      setAnalysis({
        ...data,
        lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    } catch (err: any) {
      console.error(err);
      setAnalysisError(
        err.message || 'Certifique-se de que a chave GEMINI_API_KEY está configurada nos segredos.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Send message to AI Advisor Chat
  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || isSending) return;

    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputMessage('');
    setIsSending(true);

    try {
      const response = await fetch('/api/ai/advisor-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          context: { summary, budgets, goals },
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Erro na resposta do assistente.');
      }

      const data = await response.json();
      const assistantMsg: ChatMessage = {
        id: `msg-assistant-${Date.now()}`,
        role: 'assistant',
        content: data.reply || 'Desculpe, não consegui processar a resposta.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: `msg-err-${Date.now()}`,
        role: 'assistant',
        content: `⚠️ Não foi possível consultar o FinBot no momento: ${err.message}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const quickPrompts = [
    'Como montar minha reserva de emergência?',
    'Dicas para economizar com mercado e restaurantes',
    'Explique a regra 50/30/20 de orçamento',
    'Qual a melhor estratégia para pagar faturas de cartão?',
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Bot className="w-5 h-5 text-indigo-400" />
            Assistente Financeiro IA - FinBot
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Diagnóstico inteligente e consultoria em tempo real com modelo Gemini 3.6 Flash
          </p>
        </div>

        <button
          onClick={handleRunAnalysis}
          disabled={isAnalyzing}
          className="flex items-center space-x-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-md shadow-indigo-950/50"
        >
          <Sparkles className={`w-4 h-4 text-amber-300 ${isAnalyzing ? 'animate-spin' : ''}`} />
          <span>{isAnalyzing ? 'Analisando...' : 'Gerar Diagnóstico IA'}</span>
        </button>
      </div>

      {/* Financial Health Scorecard / Analysis Output */}
      {analysisError && (
        <div className="p-4 bg-rose-950/40 border border-rose-800/60 rounded-2xl text-xs text-rose-300 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{analysisError}</span>
        </div>
      )}

      {analysis && (
        <div className="bg-slate-900 border border-indigo-800/60 rounded-2xl p-6 space-y-6 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex flex-col items-center justify-center text-white shadow-md">
                <span className="text-2xl font-black">{analysis.financialHealthScore}</span>
                <span className="text-[9px] uppercase tracking-wider font-semibold opacity-80">
                  Pontos
                </span>
              </div>

              <div>
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                  Saúde Financeira
                </span>
                <h3 className="text-base font-bold text-slate-100">
                  {analysis.healthStatusText}
                </h3>
                {analysis.lastUpdated && (
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Atualizado às {analysis.lastUpdated}
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={handleRunAnalysis}
              className="text-xs text-indigo-400 hover:underline font-semibold flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reanalisar
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Insights */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-emerald-400 uppercase flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Pontos Positivos
              </h4>
              <ul className="space-y-1.5">
                {analysis.keyInsights?.map((item, idx) => (
                  <li
                    key={idx}
                    className="text-xs text-slate-300 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80 leading-relaxed"
                  >
                    • {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Warnings */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-amber-400 uppercase flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Alertas & Riscos
              </h4>
              <ul className="space-y-1.5">
                {analysis.warnings?.map((item, idx) => (
                  <li
                    key={idx}
                    className="text-xs text-slate-300 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80 leading-relaxed"
                  >
                    • {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Steps */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-indigo-400 uppercase flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-300" /> Recomendações
              </h4>
              <ul className="space-y-1.5">
                {analysis.actionSteps?.map((item, idx) => (
                  <li
                    key={idx}
                    className="text-xs text-slate-300 bg-indigo-950/30 p-2.5 rounded-xl border border-indigo-800/40 leading-relaxed font-medium"
                  >
                    {idx + 1}. {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Chat Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col h-[500px]">
        <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-100">
                FinBot - Consultor de Finanças
              </h3>
              <p className="text-[10px] text-slate-400">
                Pergunte sobre economia, investimentos ou dicas para organizar seu dinheiro
              </p>
            </div>
          </div>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 no-scrollbar">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start space-x-2.5 ${
                  isUser ? 'justify-end' : 'justify-start'
                }`}
              >
                {!isUser && (
                  <div className="w-7 h-7 rounded-lg bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 flex items-center justify-center shrink-0 mt-0.5 text-xs">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}

                <div
                  className={`max-w-[80%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                    isUser
                      ? 'bg-emerald-500 text-slate-950 font-medium rounded-tr-none'
                      : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none whitespace-pre-wrap'
                  }`}
                >
                  <p>{msg.content}</p>
                  <span
                    className={`text-[9px] block text-right mt-1.5 opacity-60 ${
                      isUser ? 'text-slate-900' : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>

                {isUser && (
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0 mt-0.5 text-xs">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            );
          })}

          {isSending && (
            <div className="flex items-center space-x-2 text-xs text-indigo-400 p-2">
              <Sparkles className="w-4 h-4 animate-spin text-amber-300" />
              <span>FinBot está analisando sua pergunta...</span>
            </div>
          )}
        </div>

        {/* Quick Suggestion Pills */}
        <div className="p-2.5 bg-slate-950/60 border-t border-slate-800/80 overflow-x-auto no-scrollbar flex items-center space-x-2 text-[11px]">
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(prompt)}
              className="px-3 py-1 bg-slate-800/80 hover:bg-slate-800 text-indigo-300 rounded-lg border border-slate-700/80 whitespace-nowrap transition-colors shrink-0"
            >
              ✨ {prompt}
            </button>
          ))}
        </div>

        {/* Message Input Box */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center space-x-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Digite sua dúvida financeira (ex: Como diminuir gastos com comida?)..."
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputMessage.trim() || isSending}
            className="p-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
