// src/api/adminAi.ts
// Admin AI Operations Assistant — uses the separate `adminClient` JWT auth.
import adminClient from './adminClient';

export interface AdminAiQuickAction {
  id: string;
  label: { en: string; od: string };
  prompt: { en: string; od: string };
}

export interface AdminPendingCounts {
  members: number;
  activeToday: number;
  activeLast7Days: number;
  jobSubmissions: number;
  jobEditSuggestions: number;
  matrimonyApplications: number;
  songEntriesPending: number;
  aiFeedbackReports: number;
}

export interface AdminAiNavHint {
  route: string;
  label: string;
}

export interface AdminAiStatusResponse {
  success: boolean;
  configured: boolean;
  dailyLimit: number;
  usedToday: number;
  remainingToday: number;
  pendingCounts: AdminPendingCounts;
  quickActions: AdminAiQuickAction[];
}

export interface AdminAiChatResponse {
  success: boolean;
  source: 'ai' | 'snapshot';
  model?: string;
  answer: string;
  navigation: AdminAiNavHint | null;
  pendingCounts: AdminPendingCounts;
  remainingToday: number;
  dailyLimit: number;
}

export interface AdminAiFeedbackItem {
  id: number;
  membership_no: string;
  question_text: string;
  answer_text: string;
  reason?: string | null;
  status: 'pending' | 'reviewed';
  created_at: string;
}

export const fetchAdminAiStatus = async (): Promise<AdminAiStatusResponse> => {
  const res = await adminClient.get('/admin/ai/status');
  return res.data;
};

export const sendAdminAiMessage = async (params: {
  message: string;
  lang: 'en' | 'od';
  history: { role: 'user' | 'assistant'; text: string }[];
}): Promise<AdminAiChatResponse> => {
  const res = await adminClient.post('/admin/ai/chat', params, { timeout: 25000 });
  return res.data;
};

export const fetchAdminAiFeedback = async (status: 'pending' | 'reviewed' | 'all' = 'pending') => {
  const res = await adminClient.get('/admin/ai/feedback', { params: { status } });
  return res.data as { success: boolean; reports: AdminAiFeedbackItem[] };
};

export const resolveAdminAiFeedback = async (id: number) => {
  const res = await adminClient.patch(`/admin/ai/feedback/${id}`);
  return res.data as { success: boolean };
};
