// src/api/ai.ts
// Member Helper Bot — FAQ/navigation shortcuts (0 API calls) + Gemini free tier
// routed through the backend so API keys never ship inside the mobile app.
import client from './client';

export interface AiQuickFaq {
  id: string;
  label: { en: string; od: string };
  question: { en: string; od: string };
}

export interface AiNavigationHint {
  route: string;
  label: string;
}

export interface AiChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface AiStatusResponse {
  success: boolean;
  configured: boolean;
  dailyLimit: number;
  usedToday: number;
  remainingToday: number;
  faqs: AiQuickFaq[];
}

export interface AiChatResponse {
  success: boolean;
  source: 'faq' | 'ai';
  model?: string;
  answer: string;
  navigation: AiNavigationHint | null;
  remainingToday: number;
  dailyLimit: number;
}

export const fetchAiStatus = async (): Promise<AiStatusResponse> => {
  const res = await client.get('/portal/ai/status');
  return res.data;
};

export const sendAiMessage = async (params: {
  message: string;
  lang: 'en' | 'od';
  history: AiChatTurn[];
}): Promise<AiChatResponse> => {
  const res = await client.post('/portal/ai/chat', params, { timeout: 25000 });
  return res.data;
};

export const reportAiResponse = async (params: {
  questionText: string;
  answerText: string;
  reason?: string;
}) => {
  const res = await client.post('/portal/ai/report', params);
  return res.data as { success: boolean };
};
