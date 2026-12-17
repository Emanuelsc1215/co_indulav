import type { Category } from '../../shared/domain.js'
import { mapDbError } from '../lib/db-errors.js'
import type { Db } from '../lib/supabase.js'

export interface CategoryRepository {
  list(): Promise<Category[]>
}

export function createSupabaseCategoryRepository(db: Db): CategoryRepository {
  return {
    async list() {
      const { data, error } = await db
        .from('categories')
        .select('id, slug, name, code')
        .order('name')
      if (error) throw mapDbError(error, 'listar categorías')
      return data
    },
  }
}
