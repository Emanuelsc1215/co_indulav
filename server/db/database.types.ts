// Tipos de la base de datos con el formato de `supabase gen types typescript`.
// Regenerar tras cambiar migraciones:  npm run db:types
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      categories: {
        Row: {
          code: string
          created_at: string
          id: string
          name: string
          slug: string
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          brand: string
          category_id: string
          compatibility: string[]
          created_at: string
          description: string
          id: string
          min_stock: number
          name: string
          price: number
          search_text: string | null
          sku: string
          stock: number
          updated_at: string
        }
        Insert: {
          brand: string
          category_id: string
          compatibility?: string[]
          created_at?: string
          description?: string
          id?: string
          min_stock?: number
          name: string
          price: number
          sku: string
          stock?: number
          updated_at?: string
        }
        Update: {
          brand?: string
          category_id?: string
          compatibility?: string[]
          created_at?: string
          description?: string
          id?: string
          min_stock?: number
          name?: string
          price?: number
          sku?: string
          stock?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'products_category_id_fkey'
            columns: ['category_id']
            isOneToOne: false
            referencedRelation: 'categories'
            referencedColumns: ['id']
          },
        ]
      }
      stock_movements: {
        Row: {
          created_at: string
          id: string
          product_id: string
          quantity: number
          reason: string
          stock_after: number
          stock_before: number
          type: Database['public']['Enums']['stock_movement_type']
        }
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          quantity: number
          reason: string
          stock_after: number
          stock_before: number
          type: Database['public']['Enums']['stock_movement_type']
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          quantity?: number
          reason?: string
          stock_after?: number
          stock_before?: number
          type?: Database['public']['Enums']['stock_movement_type']
        }
        Relationships: [
          {
            foreignKeyName: 'stock_movements_product_id_fkey'
            columns: ['product_id']
            isOneToOne: false
            referencedRelation: 'products'
            referencedColumns: ['id']
          },
        ]
      }
      assistant_logs: {
        Row: {
          answer: string
          created_at: string
          id: string
          latency_ms: number
          model: string
          question: string
          tool_calls: Json
        }
        Insert: {
          answer: string
          created_at?: string
          id?: string
          latency_ms: number
          model: string
          question: string
          tool_calls?: Json
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          latency_ms?: number
          model?: string
          question?: string
          tool_calls?: Json
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      adjust_stock: {
        Args: {
          p_product_id: string
          p_quantity: number
          p_reason: string
          p_type: Database['public']['Enums']['stock_movement_type']
        }
        Returns: {
          created_at: string
          id: string
          product_id: string
          quantity: number
          reason: string
          stock_after: number
          stock_before: number
          type: Database['public']['Enums']['stock_movement_type']
        }
      }
    }
    Enums: {
      stock_movement_type: 'entrada' | 'salida' | 'ajuste'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
