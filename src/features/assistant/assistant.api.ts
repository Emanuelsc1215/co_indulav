import type { ChatMessage, ChatResponse } from '@shared/domain'

import { api } from '@/lib/api-client'

export const assistantApi = {
  chat: (messages: ChatMessage[], sku?: string) =>
    api.post<ChatResponse>('/assistant/chat', { messages, context: sku ? { sku } : undefined }),
}
