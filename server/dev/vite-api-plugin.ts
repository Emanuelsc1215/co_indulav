import { existsSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import path from 'node:path'
import type { Plugin, ViteDevServer } from 'vite'

/**
 * Sirve las funciones de `/api` durante `npm run dev`, con la misma
 * convención de archivos que Vercel (`api/foo.ts` → `/api/foo`,
 * `api/foo/index.ts` → `/api/foo`) y la misma firma de handler
 * (`export function GET(request: Request): Promise<Response>`).
 *
 * Así el entorno local no depende de la CLI de Vercel y el código
 * que se ejecuta en desarrollo es exactamente el que se despliega.
 */
export function vercelApiDevPlugin(): Plugin {
  return {
    name: 'indulav:vercel-api-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next()
        handle(server, req, res).catch(next)
      })
    },
  }
}

const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const

async function handle(server: ViteDevServer, req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? '/', 'http://localhost')
  const file = resolveHandlerFile(server.config.root, url.pathname)

  if (!file) {
    return send(
      res,
      Response.json(
        { error: { code: 'NOT_FOUND', message: 'Ruta no encontrada' } },
        { status: 404 },
      ),
    )
  }

  const mod = (await server.ssrLoadModule(file)) as Record<string, unknown>
  const method = (req.method ?? 'GET').toUpperCase()
  const handler = mod[method]

  if (typeof handler !== 'function') {
    const allow = HTTP_METHODS.filter((m) => typeof mod[m] === 'function').join(', ')
    return send(
      res,
      Response.json(
        { error: { code: 'METHOD_NOT_ALLOWED', message: `Método ${method} no permitido` } },
        { status: 405, headers: { Allow: allow } },
      ),
    )
  }

  const request = await toWebRequest(req, url)
  const response = await (handler as (r: Request) => Promise<Response>)(request)
  await send(res, response)
}

function resolveHandlerFile(root: string, pathname: string): string | null {
  const relative = pathname.replace(/^\/+/, '').replace(/\/+$/, '')
  // Evita salir de la carpeta /api con rutas tipo /api/../secreto
  if (relative.split('/').some((segment) => segment === '..' || segment === '')) return null

  const candidates = [path.join(root, `${relative}.ts`), path.join(root, relative, 'index.ts')]
  return candidates.find((candidate) => existsSync(candidate)) ?? null
}

async function toWebRequest(req: IncomingMessage, url: URL): Promise<Request> {
  const headers = new Headers()
  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) value.forEach((v) => headers.append(key, v))
    else if (value !== undefined) headers.set(key, value)
  }

  const hasBody = req.method !== 'GET' && req.method !== 'HEAD'
  const chunks: Buffer[] = []
  if (hasBody) for await (const chunk of req) chunks.push(chunk as Buffer)

  return new Request(url, {
    method: req.method,
    headers,
    body: hasBody ? Buffer.concat(chunks) : undefined,
  })
}

async function send(res: ServerResponse, response: Response) {
  res.statusCode = response.status
  response.headers.forEach((value, key) => res.setHeader(key, value))
  res.end(Buffer.from(await response.arrayBuffer()))
}
