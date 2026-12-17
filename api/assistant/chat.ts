import { chatRequestSchema } from '../../shared/domain.js'
import { getAssistantService } from '../../server/container.js'
import { chatGlobalLimiter, chatLimiter, enforceRateLimit } from '../../server/lib/rate-limit.js'
import { json, readJsonBody, withErrorHandling } from '../../server/lib/http.js'

/** POST /api/assistant/chat  { messages: [{ role, content }] } */
export const POST = withErrorHandling(async (request) => {
  enforceRateLimit(request, chatLimiter, chatGlobalLimiter)
  const { messages } = await readJsonBody(request, chatRequestSchema)
  const response = await getAssistantService().chat(messages)
  return json({ data: response })
})
