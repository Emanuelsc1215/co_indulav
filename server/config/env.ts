import { z } from 'zod'

const serverEnvSchema = z.object({
  SUPABASE_URL: z.url('SUPABASE_URL debe ser una URL'),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, 'Falta SUPABASE_SERVICE_ROLE_KEY'),
  GEMINI_API_KEY: z.string().min(1, 'Falta GEMINI_API_KEY'),
  GEMINI_MODEL: z.string().min(1).default('gemini-3.5-flash-lite'),
})

export type ServerEnv = z.infer<typeof serverEnvSchema>

let cached: ServerEnv | undefined

/**
 * Valida las variables de entorno la primera vez que se necesitan.
 * Si falta alguna, el error dice cuál en lugar de fallar más adelante
 * con un mensaje confuso de Supabase o Gemini.
 */
export function getServerEnv(): ServerEnv {
  if (cached) return cached
  const result = serverEnvSchema.safeParse(process.env)
  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => `- ${issue.path.join('.')}: ${issue.message}`)
      .join('\n')
    throw new Error(`Variables de entorno inválidas:\n${problems}\nRevisa .env.example`)
  }
  cached = result.data
  return cached
}
