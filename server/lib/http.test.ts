import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'

import { ConflictError, NotFoundError, RateLimitError } from './errors.js'
import { errorResponse, parseWith, readJsonBody, withErrorHandling } from './http.js'

describe('errorResponse', () => {
  it('traduce errores de aplicación a su código HTTP', async () => {
    const response = errorResponse(new ConflictError('Stock insuficiente'))
    expect(response.status).toBe(409)
    expect(await response.json()).toEqual({
      error: { code: 'CONFLICT', message: 'Stock insuficiente' },
    })
  })

  it('oculta el detalle de errores inesperados', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const response = errorResponse(new Error('password=secreto'))
    expect(response.status).toBe(500)
    expect(JSON.stringify(await response.json())).not.toContain('secreto')
  })
})

describe('withErrorHandling', () => {
  it('captura errores lanzados por el handler', async () => {
    const handler = withErrorHandling(() => Promise.reject(new NotFoundError('No existe')))
    const response = await handler(new Request('http://test/api'))
    expect(response.status).toBe(404)
  })
})

describe('parseWith / readJsonBody', () => {
  const schema = z.object({ name: z.string().min(2, 'Nombre muy corto') })

  it('devuelve detalle por campo', () => {
    try {
      parseWith(schema, { name: 'a' })
      expect.unreachable()
    } catch (error) {
      expect(error).toMatchObject({ status: 400, details: { name: ['Nombre muy corto'] } })
    }
  })

  it('rechaza JSON mal formado con 400', async () => {
    const request = new Request('http://test/api', { method: 'POST', body: '{nope' })
    await expect(readJsonBody(request, schema)).rejects.toMatchObject({ status: 400 })
  })
})

describe('readJsonBody · tamaño', () => {
  const schema = z.object({ a: z.string() })

  it('rechaza cuerpos por encima del máximo con 413', async () => {
    const big = JSON.stringify({ a: 'x'.repeat(40 * 1024) })
    const request = new Request('http://test/api', { method: 'POST', body: big })
    await expect(readJsonBody(request, schema)).rejects.toMatchObject({ status: 413 })
  })

  it('acepta cuerpos normales', async () => {
    const request = new Request('http://test/api', { method: 'POST', body: '{"a":"ok"}' })
    await expect(readJsonBody(request, schema)).resolves.toEqual({ a: 'ok' })
  })
})

describe('errorResponse · límite de uso', () => {
  it('devuelve 429 con Retry-After', () => {
    const response = errorResponse(new RateLimitError(12))
    expect(response.status).toBe(429)
    expect(response.headers.get('Retry-After')).toBe('12')
  })
})
