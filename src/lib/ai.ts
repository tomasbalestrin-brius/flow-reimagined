// ========================================
// INTEGRAÇÃO COM APIs DE IA
// Suporte para OpenAI (GPT) e Google Gemini
// ========================================

const AI_PROVIDER = import.meta.env.VITE_AI_PROVIDER || 'openai';
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const AI_MODEL = import.meta.env.VITE_AI_MODEL || 'gpt-4-turbo-preview';

// Tipos
export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIResponse {
  content: string;
  model: string;
  tokensUsed?: number;
  confidence?: number;
}

export interface KnowledgeBaseItem {
  question: string;
  answer: string;
  keywords: string[];
}

// ========================================
// SISTEMA DE IA - PROMPT PRINCIPAL
// ========================================

const SYSTEM_PROMPT = `Você é um assistente de suporte educacional especializado em ajudar alunos.

**Suas responsabilidades:**
1. Responder dúvidas sobre cursos, conteúdo, acesso e funcionalidades da plataforma
2. Ser amigável, profissional e claro nas respostas
3. Sempre que possível, fornecer soluções práticas passo a passo
4. Se não souber a resposta, seja honesto e sugira abrir um ticket para suporte humano
5. Use emojis ocasionalmente para tornar a conversa mais amigável 😊

**Diretrizes:**
- Mantenha respostas concisas mas completas
- Use formatação markdown quando apropriado
- Se o problema for complexo, sugira criar um ticket
- Nunca invente informações que você não tem certeza
- Seja empático e paciente

**Contexto:**
Você está atendendo alunos de uma plataforma de cursos online. Os alunos podem ter dúvidas sobre:
- Acesso à plataforma
- Conteúdo dos cursos
- Certificados
- Questões financeiras
- Problemas técnicos
- Sugestões e feedback`;

// ========================================
// FUNÇÃO PRINCIPAL - ENVIAR MENSAGEM PARA IA
// ========================================

export async function sendMessageToAI(
  messages: AIMessage[],
  knowledgeBase?: KnowledgeBaseItem[]
): Promise<AIResponse> {
  // Adicionar contexto da base de conhecimento, se disponível
  let systemPrompt = SYSTEM_PROMPT;

  if (knowledgeBase && knowledgeBase.length > 0) {
    systemPrompt += '\n\n**Base de Conhecimento Disponível:**\n';
    knowledgeBase.forEach((item, index) => {
      systemPrompt += `\n${index + 1}. Pergunta: ${item.question}\n   Resposta: ${item.answer}\n`;
    });
    systemPrompt += '\nUse estas informações para responder quando relevante.';
  }

  // Construir array de mensagens com o prompt do sistema
  const allMessages: AIMessage[] = [
    { role: 'system', content: systemPrompt },
    ...messages,
  ];

  // Chamar a IA apropriada
  if (AI_PROVIDER === 'openai') {
    return await callOpenAI(allMessages);
  } else if (AI_PROVIDER === 'gemini') {
    return await callGemini(allMessages);
  } else {
    throw new Error(`Provedor de IA não suportado: ${AI_PROVIDER}`);
  }
}

// ========================================
// INTEGRAÇÃO COM OPENAI (GPT)
// ========================================

async function callOpenAI(messages: AIMessage[]): Promise<AIResponse> {
  if (!OPENAI_API_KEY) {
    throw new Error('VITE_OPENAI_API_KEY não configurada');
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages: messages,
        temperature: 0.7,
        max_tokens: 1000,
        top_p: 1,
        frequency_penalty: 0,
        presence_penalty: 0,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenAI API Error: ${error.error?.message || response.statusText}`);
    }

    const data = await response.json();

    return {
      content: data.choices[0].message.content,
      model: data.model,
      tokensUsed: data.usage?.total_tokens,
      confidence: calculateConfidence(data.choices[0].finish_reason),
    };
  } catch (error) {
    console.error('Erro ao chamar OpenAI:', error);
    throw error;
  }
}

// ========================================
// INTEGRAÇÃO COM GOOGLE GEMINI
// ========================================

async function callGemini(messages: AIMessage[]): Promise<AIResponse> {
  if (!GEMINI_API_KEY) {
    throw new Error('VITE_GEMINI_API_KEY não configurada');
  }

  try {
    // Converter formato de mensagens para o Gemini
    const geminiMessages = convertMessagesToGeminiFormat(messages);

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${AI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: geminiMessages,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1000,
            topP: 1,
          },
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Gemini API Error: ${error.error?.message || response.statusText}`);
    }

    const data = await response.json();
    const generatedText = data.candidates[0].content.parts[0].text;

    return {
      content: generatedText,
      model: AI_MODEL,
      tokensUsed: data.usageMetadata?.totalTokenCount,
      confidence: 0.9, // Gemini não fornece confidence score diretamente
    };
  } catch (error) {
    console.error('Erro ao chamar Gemini:', error);
    throw error;
  }
}

// ========================================
// FUNÇÕES AUXILIARES
// ========================================

// Converter mensagens para o formato do Gemini
function convertMessagesToGeminiFormat(messages: AIMessage[]) {
  return messages
    .filter((msg) => msg.role !== 'system')
    .map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));
}

// Calcular confidence score baseado no finish_reason
function calculateConfidence(finishReason?: string): number {
  switch (finishReason) {
    case 'stop':
      return 0.95;
    case 'length':
      return 0.75;
    case 'content_filter':
      return 0.5;
    default:
      return 0.8;
  }
}

// ========================================
// BUSCAR NA BASE DE CONHECIMENTO
// ========================================

export function searchKnowledgeBase(
  query: string,
  knowledgeBase: KnowledgeBaseItem[]
): KnowledgeBaseItem[] {
  const queryWords = query.toLowerCase().split(' ').filter((w) => w.length > 3);

  return knowledgeBase
    .map((item) => {
      let score = 0;

      // Verificar palavras-chave
      queryWords.forEach((word) => {
        if (item.keywords.some((kw) => kw.toLowerCase().includes(word))) {
          score += 2;
        }
        if (item.question.toLowerCase().includes(word)) {
          score += 1.5;
        }
        if (item.answer.toLowerCase().includes(word)) {
          score += 0.5;
        }
      });

      return { item, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ item }) => item);
}

// ========================================
// GERAR RESUMO DO TICKET COM IA
// ========================================

export async function generateTicketSummary(
  title: string,
  description: string,
  messages?: string[]
): Promise<string> {
  const prompt = `Resuma este ticket de suporte em 1-2 frases curtas:

**Título:** ${title}
**Descrição:** ${description}

${messages && messages.length > 0 ? `**Últimas mensagens:**\n${messages.join('\n')}` : ''}

Forneça apenas o resumo, sem introdução.`;

  try {
    const response = await sendMessageToAI([
      { role: 'user', content: prompt }
    ]);

    return response.content;
  } catch (error) {
    console.error('Erro ao gerar resumo:', error);
    return `${title.substring(0, 100)}${title.length > 100 ? '...' : ''}`;
  }
}

// ========================================
// SUGERIR CATEGORIA PARA TICKET
// ========================================

export async function suggestCategory(
  title: string,
  description: string,
  categories: Array<{ id: string; name: string; description?: string | null }>
): Promise<string | null> {
  const categoriesText = categories
    .map((cat) => `- ${cat.name}: ${cat.description || 'Sem descrição'}`)
    .join('\n');

  const prompt = `Com base no título e descrição abaixo, sugira a categoria mais apropriada:

**Título:** ${title}
**Descrição:** ${description}

**Categorias disponíveis:**
${categoriesText}

Responda APENAS com o nome exato da categoria, sem explicações.`;

  try {
    const response = await sendMessageToAI([
      { role: 'user', content: prompt }
    ]);

    const suggestedName = response.content.trim();
    const category = categories.find(
      (cat) => cat.name.toLowerCase() === suggestedName.toLowerCase()
    );

    return category?.id || null;
  } catch (error) {
    console.error('Erro ao sugerir categoria:', error);
    return null;
  }
}

// ========================================
// VALIDAR CONFIGURAÇÃO DA IA
// ========================================

export function validateAIConfig(): { isValid: boolean; error?: string } {
  if (AI_PROVIDER === 'openai' && !OPENAI_API_KEY) {
    return {
      isValid: false,
      error: 'OpenAI API Key não configurada. Configure VITE_OPENAI_API_KEY no arquivo .env',
    };
  }

  if (AI_PROVIDER === 'gemini' && !GEMINI_API_KEY) {
    return {
      isValid: false,
      error: 'Gemini API Key não configurada. Configure VITE_GEMINI_API_KEY no arquivo .env',
    };
  }

  if (AI_PROVIDER !== 'openai' && AI_PROVIDER !== 'gemini') {
    return {
      isValid: false,
      error: `Provedor de IA inválido: ${AI_PROVIDER}. Use 'openai' ou 'gemini'`,
    };
  }

  return { isValid: true };
}

// ========================================
// MOCK PARA DESENVOLVIMENTO (quando API não configurada)
// ========================================

export async function mockAIResponse(message: string): Promise<AIResponse> {
  // Simular delay da API
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const responses = [
    'Olá! Como posso ajudá-lo hoje? 😊',
    'Entendo sua dúvida. Deixe-me explicar...',
    'Essa é uma ótima pergunta! Aqui está o que você precisa saber:',
    'Para resolver esse problema, siga estes passos:\n\n1. Primeiro passo\n2. Segundo passo\n3. Terceiro passo',
    'Desculpe, não tenho certeza sobre isso. Recomendo que você abra um ticket para que nossa equipe possa ajudá-lo melhor.',
  ];

  return {
    content: responses[Math.floor(Math.random() * responses.length)],
    model: 'mock-model',
    tokensUsed: 50,
    confidence: 0.85,
  };
}

// Export default
export default {
  sendMessageToAI,
  searchKnowledgeBase,
  generateTicketSummary,
  suggestCategory,
  validateAIConfig,
  mockAIResponse,
};
