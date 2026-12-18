import { describe, expect, it, vi } from 'vitest'

import { makeProduct } from '../../tests/fixtures.js'
import { NotFoundError } from '../lib/errors.js'
import type { GenerateResult, LanguageModel } from '../lib/gemini.js'
import { createAssistantService } from './assistant.service.js'
import type { CatalogService } from './catalog.service.js'

function fakeModel(results: GenerateResult[]): LanguageModel & { calls: number } {
  const model = {
    name: 'fake-model',
    calls: 0,
    generate: vi.fn(() => {
      const result = results[Math.min(model.calls, results.length - 1)]!
      model.calls++
      return Promise.resolve(result)
    }),
  }
  return model
}

function fakeCatalog(): CatalogService {
  return {
    listProducts: vi.fn(() => Promise.resolve([makeProduct()])),
    getProductBySku: vi.fn(() => Promise.resolve(makeProduct())),
    listCategories: vi.fn(() => Promise.resolve([])),
  }
}

const userAsks = (content: string) => [{ role: 'user' as const, content }]

describe('AssistantService', () => {
  it('ejecuta la herramienta pedida por el modelo y devuelve la respuesta final', async () => {
    const model = fakeModel([
      {
        text: '',
        toolCalls: [{ name: 'search_products', args: { query: 'empaque' } }],
        modelTurn: { role: 'model', parts: [{ functionCall: { name: 'search_products' } }] },
      },
      { text: 'Tenemos IL-PTA-001 a $420.000.', toolCalls: [], modelTurn: undefined },
    ])
    const catalog = fakeCatalog()
    const logs = { save: vi.fn(() => Promise.resolve()) }
    const service = createAssistantService({ model, catalog, logs })

    const response = await service.chat(userAsks('¿Tienen empaque de puerta?'))

    expect(catalog.listProducts).toHaveBeenCalledWith({ q: 'empaque', category: undefined })
    expect(response).toEqual({
      reply: 'Tenemos IL-PTA-001 a $420.000.',
      referencedSkus: ['IL-PTA-001'],
    })
    expect(logs.save).toHaveBeenCalledWith(
      expect.objectContaining({ question: '¿Tienen empaque de puerta?', model: 'fake-model' }),
    )
  })

  it('limita las vueltas de herramientas para no entrar en bucle', async () => {
    const model = fakeModel([
      { text: '', toolCalls: [{ name: 'list_categories', args: {} }], modelTurn: undefined },
    ])
    const service = createAssistantService({
      model,
      catalog: fakeCatalog(),
      logs: { save: vi.fn(() => Promise.resolve()) },
    })

    const response = await service.chat(userAsks('hola'))

    expect(model.calls).toBe(5)
    expect(response.reply).toMatch(/reformular/)
  })

  it('devuelve el error de negocio al modelo en lugar de fallar', async () => {
    const catalog = fakeCatalog()
    vi.mocked(catalog.getProductBySku).mockRejectedValue(new NotFoundError('No existe IL-XXX-000'))
    const model = fakeModel([
      {
        text: '',
        toolCalls: [{ name: 'get_product', args: { sku: 'IL-XXX-000' } }],
        modelTurn: undefined,
      },
      { text: 'Esa referencia no existe.', toolCalls: [], modelTurn: undefined },
    ])
    const service = createAssistantService({
      model,
      catalog,
      logs: { save: vi.fn(() => Promise.resolve()) },
    })

    const response = await service.chat(userAsks('¿IL-XXX-000?'))

    expect(response.reply).toBe('Esa referencia no existe.')
    const secondCall = vi.mocked(model.generate).mock.calls[1]![0]
    expect(JSON.stringify(secondCall.contents.at(-1))).toContain('No existe IL-XXX-000')
  })

  it('añade al prompt la ficha que el usuario está viendo', async () => {
    const model = fakeModel([{ text: 'Sí, le sirve.', toolCalls: [], modelTurn: undefined }])
    const catalog = fakeCatalog()
    const logs = { save: vi.fn(() => Promise.resolve()) }
    const service = createAssistantService({ model, catalog, logs })

    await service.chat(userAsks('¿Sirve para mi equipo?'), { sku: 'IL-PTA-001' })

    expect(catalog.getProductBySku).toHaveBeenCalledWith('IL-PTA-001')
    const { systemInstruction } = vi.mocked(model.generate).mock.calls[0]![0]
    expect(systemInstruction).toContain('Contexto de la pantalla')
    expect(systemInstruction).toContain('IL-PTA-001')
  })

  it('ignora el contexto si la referencia ya no existe', async () => {
    const model = fakeModel([{ text: 'Hola.', toolCalls: [], modelTurn: undefined }])
    const catalog = fakeCatalog()
    vi.mocked(catalog.getProductBySku).mockRejectedValueOnce(new NotFoundError('no existe'))
    const service = createAssistantService({
      model,
      catalog,
      logs: { save: vi.fn(() => Promise.resolve()) },
    })

    await expect(service.chat(userAsks('Hola'), { sku: 'IL-XXX-999' })).resolves.toBeDefined()
    const { systemInstruction } = vi.mocked(model.generate).mock.calls[0]![0]
    expect(systemInstruction).not.toContain('Contexto de la pantalla')
  })
})
