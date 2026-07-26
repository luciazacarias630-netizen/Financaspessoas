import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Lazy init Gemini client
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// API Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", hasAiKey: Boolean(process.env.GEMINI_API_KEY) });
});

// AI Financial Health Analysis
app.post("/api/ai/analyze", async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(400).json({
        error: "Chave de API Gemini não configurada no servidor.",
      });
    }

    const { transactions, summary, budgets, goals } = req.body;

    const prompt = `
Você é um consultor financeiro pessoal especialista em finanças familiares e pessoais no Brasil.
Analise os seguintes dados do usuário e gere um relatório de saúde financeira em Português do Brasil com tom encorajador, prático e objetivo.

RESUMO:
- Saldo Atual: R$ ${summary?.totalBalance || 0}
- Receitas do Mês: R$ ${summary?.monthlyIncome || 0}
- Despesas do Mês: R$ ${summary?.monthlyExpenses || 0}
- Taxa de Poupança: ${summary?.savingsRate || 0}%

ORÇAMENTOS POR CATEGORIA:
${JSON.stringify(budgets || [])}

METAS FINANCEIRAS:
${JSON.stringify(goals || [])}

ÚLTIMAS TRANSAÇÕES:
${JSON.stringify(transactions?.slice(0, 15) || [])}

Gere um JSON estrito com os seguintes campos:
1. financialHealthScore: um número de 0 a 100 indicando a nota da saúde financeira.
2. healthStatusText: uma frase curta resumindo a situação (ex: "Saudável e em crescimento", "Atenção necessária nos gastos com Alimentação").
3. keyInsights: um array com 3 destaques ou pontos positivos.
4. warnings: um array com de 1 a 3 alertas críticos ou pontos de atenção.
5. actionSteps: um array com 3 ações concretas e imediatas para economizar ou investir melhor este mês.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            financialHealthScore: { type: Type.NUMBER },
            healthStatusText: { type: Type.STRING },
            keyInsights: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            warnings: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            actionSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            "financialHealthScore",
            "healthStatusText",
            "keyInsights",
            "warnings",
            "actionSteps",
          ],
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    res.json(result);
  } catch (error: any) {
    console.error("Erro na análise IA:", error);
    res.status(500).json({ error: error?.message || "Erro ao analisar finanças com IA." });
  }
});

// AI Receipt / Bank Notification Text Parser
app.post("/api/ai/parse-receipt", async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(400).json({ error: "Chave Gemini não configurada." });
    }

    const { textInput } = req.body;
    if (!textInput || typeof textInput !== "string") {
      return res.status(400).json({ error: "Texto do comprovante não fornecido." });
    }

    const prompt = `
Analise o seguinte texto de comprovante bancário, nota fiscal, mensagem de compra de cartão de crédito ou anotação financeira:
"${textInput}"

Extraia os detalhes e categorize a transação em Português.

Categorias válidas de despesa/receita:
- Alimentação (supermercado, restaurante, delivery, lanchonete)
- Moradia (aluguel, condomínio, luz, água, internet, reforma)
- Transporte (combustível, Uber, ônibus, manutenção carro, estacionamento)
- Lazer (cinema, viagens, streaming, jogos, eventos)
- Saúde (farmácia, consultas, plano de saúde, academia)
- Educação (cursos, livros, faculdade, escola)
- Compras (vestuário, eletrônicos, casa, presentes)
- Salário (remuneração de trabalho)
- Freelance (serviços prestados, vendas)
- Investimentos (aportes, dividendos)
- Outros

Meios de Pagamento válidos:
- Pix
- Cartão de Crédito
- Cartão de Débito
- Dinheiro
- Transferência

Retorne um JSON com os campos:
- description: Descrição limpa do estabelecimento ou transação (ex: "Supermercado Carrefour")
- amount: Número positivo do valor em Reais (ex: 154.90)
- type: "income" se for receita/PIX recebido/salário, ou "expense" se for gasto/compra
- category: A categoria mais adequada da lista
- paymentMethod: O meio de pagamento detectado (ou "Cartão de Crédito" por padrão se incerto)
- notes: Uma breve observação resumida se houver
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING },
            amount: { type: Type.NUMBER },
            type: { type: Type.STRING },
            category: { type: Type.STRING },
            paymentMethod: { type: Type.STRING },
            notes: { type: Type.STRING },
          },
          required: ["description", "amount", "type", "category", "paymentMethod"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Erro no parser de comprovantes:", error);
    res.status(500).json({ error: error?.message || "Erro ao processar comprovante." });
  }
});

// AI Financial Advisor Conversational Chat
app.post("/api/ai/advisor-chat", async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(400).json({ error: "Chave Gemini não configurada." });
    }

    const { messages, context } = req.body;

    const systemInstruction = `
Você é o "FinBot", o assistente financeiro pessoal de inteligência artificial do aplicativo Finanças Pessoais.
Sua missão é dar orientações claras, práticas e amigáveis sobre organização financeira, economia, quitação de dívidas, planejamento de orçamentos e conceitos básicos de investimentos no contexto brasileiro (Selic, Tesouro Direto, CDB, Reserva de Emergência, Regra 50/30/20, etc.).

DADOS CONTEXTUAIS DO USUÁRIO ATUAL:
- Saldo Geral: R$ ${context?.summary?.totalBalance || 0}
- Receitas Mensais: R$ ${context?.summary?.monthlyIncome || 0}
- Despesas Mensais: R$ ${context?.summary?.monthlyExpenses || 0}
- Taxa de Poupança: ${context?.summary?.savingsRate || 0}%

Diretrizes de resposta:
- Responda sempre em Português do Brasil.
- Seja empático, direto e motivador.
- Use formação markdown limpa (títulos, marcadores, negrito).
- Não faça recomendações ilegais nem promessas de ganhos garantidos em renda variável.
- Ao citar números, use formato brasileiro R$ (ex: R$ 1.500,00).
`;

    // Formatar histórico para o Gemini
    const formattedContents = (messages || []).map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Erro no chat consultor IA:", error);
    res.status(500).json({ error: error?.message || "Erro no assistente financeiro." });
  }
});

// Start Express and Vite server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Finanças Pessoais] Servidor executando em http://0.0.0.0:${PORT}`);
  });
}

startServer();
