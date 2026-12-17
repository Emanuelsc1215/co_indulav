import { describe, expect, it } from 'vitest'

import { mapDbError } from './db-errors.js'

describe('mapDbError', () => {
  it.each([
    ['P0002', 404],
    ['P0001', 409],
    ['22023', 400],
    ['XX000', 502],
  ])('SQLSTATE %s → HTTP %i', (code, status) => {
    expect(mapDbError({ code, message: 'x' }, 'probar')).toMatchObject({ status })
  })
})
