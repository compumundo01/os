
import { GoogleGenAI } from "@google/genai";
import { ServiceOrder } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTechnicalDiagnosis = async (equipment: string, problem: string): Promise<string> => {
  try {
    const prompt = `
      Atue como um técnico especialista sênior.
      Equipamento: ${equipment}
      Problema relatado: ${problem}
      
      Por favor, forneça uma análise técnica concisa que inclua:
      1. Causas prováveis (liste 3 possibilidades).
      2. Passos recomendados para diagnóstico.
      3. Estimativa de complexidade (Baixa/Média/Alta).
      
      Mantenha a resposta formatada em Markdown, profissional e direta.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Não foi possível gerar o diagnóstico.";
  } catch (error) {
    console.error("Erro ao chamar Gemini:", error);
    return "Erro ao consultar a IA. Verifique sua chave de API ou conexão.";
  }
};

export const generateClientMessage = async (order: ServiceOrder): Promise<string> => {
  try {
    const prompt = `
      Escreva uma mensagem curta e educada de WhatsApp para o cliente ${order.clientName}.
      O status do serviço do equipamento ${order.equipment} mudou para: ${order.status}.
      
      Detalhes técnicos (se houver): ${order.technicalReport || "Diagnóstico em andamento."}
      Orçamento (se houver): ${order.costEstimate ? `R$ ${order.costEstimate}` : "Ainda sob análise"}
      
      Não invente informações não fornecidas. Seja cordial e profissional.
      Finalize a mensagem obrigatoriamente com:
      
      Atenciosamente,
      INOGAMMA
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Erro ao gerar mensagem.";
  } catch (error) {
    console.error("Erro ao gerar mensagem:", error);
    return "Erro ao gerar mensagem.";
  }
};

export const generateFinalTechnicalReport = async (order: Partial<ServiceOrder>): Promise<string> => {
  try {
    const prompt = `
      Atue como um técnico redigindo o RELATÓRIO TÉCNICO FINAL de uma Ordem de Serviço concluída.
      
      Dados da OS:
      - Equipamento: ${order.equipment}
      - Problema Inicial: ${order.problemDescription}
      - Diagnóstico Prévio (IA): ${order.aiDiagnosis || "N/A"}
      - Peças Solicitadas: ${order.partsNeeded || "Nenhuma peça específica listada"}
      
      Crie um texto profissional, técnico e direto (sem saudações) descrevendo:
      1. O serviço que foi realizado para corrigir o problema.
      2. Peças substituídas (se aplicável baseada no contexto).
      3. Testes efetuados para garantir o funcionamento.
      
      O texto deve estar pronto para ser salvo no histórico do equipamento.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Erro ao gerar relatório técnico.";
  } catch (error) {
    console.error("Erro ao gerar relatório:", error);
    return "Erro ao gerar relatório com IA.";
  }
};
