import { describe, expect, it } from 'vitest'

import { RateLimitError } from './errors.js'
import { clientKey, createRateLimiter, enforceRateLimit } from './rate-limit.js'

describe('createRateLimiter', () => {
  it('permite hasta el límite y luego indica cuánto esperar', () => {
    let t = 0
    const limiter = createRateLimiter({ limit: 2, windowMs: 10_000, now: () => t })
    expect(limiter.hit('a')).toBe(0)
    t = 1_000
    expect(limiter.hit('a')).toBe(0)
    t = 2_000
    expect(limiter.hit('a')).toBe(8)
  })

  it('libera la ventana con el tiempo', () => {
    let t = 0
    const limiter = createRateLimiter({ limit: 1, windowMs: 5_000, now: () => t })
    expect(limiter.hit('a')).toBe(0)
    expect(limiter.hit('a')).toBeGreaterThan(0)
    t = 5_001
    expect(limiter.hit('a')).toBe(0)
  })

  it('cuenta cada cliente por separado', () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000 })
    expect(limiter.hit('a')).toBe(0)
    expect(limiter.hit('b')).toBe(0)
    expect(limiter.hit('a')).toBeGreaterThan(0)
  })

  it('no crece sin límite: expulsa la clave más antigua', () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000, maxKeys: 2 })
    limiter.hit('a')
    limiter.hit('b')
    limiter.hit('c') // expulsa 'a'
    expect(limiter.hit('a')).toBe(0)
  })
})

describe('enforceRateLimit', () => {
  it('lanza RateLimitError con los segundos de espera', () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 30_000 })
    const request = new Request('http://test/api', {
      headers: { 'x-forwarded-for': '1.2.3.4, 9.9.9.9' },
    })
    enforceRateLimit(request, limiter)
    expect(() => enforceRateLimit(request, limiter)).toThrow(RateLimitError)
  })

  it('usa la primera IP de x-forwarded-for', () => {
    const request = new Request('http://test/api', {
      headers: { 'x-forwarded-for': '1.2.3.4, 9.9.9.9' },
    })
    expect(clientKey(request)).toBe('1.2.3.4')
    expect(clientKey(new Request('http://test/api'))).toBe('local')
  })
})
