export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      clients: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          user_id: string
          name: string
          email: string | null
          phone: string | null
          document: string | null
          address: string | null
          notes: string | null
          type: 'individual' | 'business'
          relationship: 'puntual' | 'recurrente' | 'contrato'
          last_contact_at: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id: string
          name: string
          email?: string | null
          phone?: string | null
          document?: string | null
          address?: string | null
          notes?: string | null
          type?: 'individual' | 'business'
          relationship?: 'puntual' | 'recurrente' | 'contrato'
          last_contact_at?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id?: string
          name?: string
          email?: string | null
          phone?: string | null
          document?: string | null
          address?: string | null
          notes?: string | null
          type?: 'individual' | 'business'
          relationship?: 'puntual' | 'recurrente' | 'contrato'
          last_contact_at?: string | null
        }
      }
      repairs: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          user_id: string
          client_id: string
          equipment: string
          brand: string | null
          model: string | null
          serial: string | null
          problem: string
          diagnosis: string | null
          status: 'received' | 'diagnosing' | 'waiting_parts' | 'in_progress' | 'ready' | 'delivered' | 'cancelled'
          priority: 'low' | 'normal' | 'high' | 'urgent'
          estimated_cost: number | null
          final_cost: number | null
          notes: string | null
          received_at: string
          delivered_at: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id: string
          client_id: string
          equipment: string
          brand?: string | null
          model?: string | null
          serial?: string | null
          problem: string
          diagnosis?: string | null
          status?: 'received' | 'diagnosing' | 'waiting_parts' | 'in_progress' | 'ready' | 'delivered' | 'cancelled'
          priority?: 'low' | 'normal' | 'high' | 'urgent'
          estimated_cost?: number | null
          final_cost?: number | null
          notes?: string | null
          received_at?: string
          delivered_at?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id?: string
          client_id?: string
          equipment?: string
          brand?: string | null
          model?: string | null
          serial?: string | null
          problem?: string
          diagnosis?: string | null
          status?: 'received' | 'diagnosing' | 'waiting_parts' | 'in_progress' | 'ready' | 'delivered' | 'cancelled'
          priority?: 'low' | 'normal' | 'high' | 'urgent'
          estimated_cost?: number | null
          final_cost?: number | null
          notes?: string | null
          received_at?: string
          delivered_at?: string | null
        }
      }
      projects: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          user_id: string
          client_id: string | null
          title: string
          description: string | null
          type: 'website' | 'app' | 'pwa' | 'automation' | 'network' | 'support' | 'other'
          status: 'idea' | 'quoted' | 'in_progress' | 'review' | 'completed' | 'cancelled'
          budget: number | null
          deadline: string | null
          notes: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id: string
          client_id?: string | null
          title: string
          description?: string | null
          type?: 'website' | 'app' | 'pwa' | 'automation' | 'network' | 'support' | 'other'
          status?: 'idea' | 'quoted' | 'in_progress' | 'review' | 'completed' | 'cancelled'
          budget?: number | null
          deadline?: string | null
          notes?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id?: string
          client_id?: string | null
          title?: string
          description?: string | null
          type?: 'website' | 'app' | 'pwa' | 'automation' | 'network' | 'support' | 'other'
          status?: 'idea' | 'quoted' | 'in_progress' | 'review' | 'completed' | 'cancelled'
          budget?: number | null
          deadline?: string | null
          notes?: string | null
        }
      }
      ideas: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          user_id: string
          title: string
          description: string | null
          category: string | null
          status: 'inbox' | 'exploring' | 'planned' | 'in_progress' | 'done' | 'archived'
          priority: 'low' | 'normal' | 'high'
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id: string
          title: string
          description?: string | null
          category?: string | null
          status?: 'inbox' | 'exploring' | 'planned' | 'in_progress' | 'done' | 'archived'
          priority?: 'low' | 'normal' | 'high'
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id?: string
          title?: string
          description?: string | null
          category?: string | null
          status?: 'inbox' | 'exploring' | 'planned' | 'in_progress' | 'done' | 'archived'
          priority?: 'low' | 'normal' | 'high'
        }
      }
      payments: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          user_id: string
          client_id: string
          repair_id: string | null
          project_id: string | null
          amount: number
          method: 'cash' | 'transfer' | 'mercadopago' | 'other'
          status: 'pending' | 'paid' | 'partial' | 'cancelled'
          paid_at: string | null
          notes: string | null
          reference: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id: string
          client_id: string
          repair_id?: string | null
          project_id?: string | null
          amount: number
          method?: 'cash' | 'transfer' | 'mercadopago' | 'other'
          status?: 'pending' | 'paid' | 'partial' | 'cancelled'
          paid_at?: string | null
          notes?: string | null
          reference?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id?: string
          client_id?: string
          repair_id?: string | null
          project_id?: string | null
          amount?: number
          method?: 'cash' | 'transfer' | 'mercadopago' | 'other'
          status?: 'pending' | 'paid' | 'partial' | 'cancelled'
          paid_at?: string | null
          notes?: string | null
          reference?: string | null
        }
      }
    }
  }
}

export type Client = Database['public']['Tables']['clients']['Row']
export type Repair = Database['public']['Tables']['repairs']['Row']
export type Project = Database['public']['Tables']['projects']['Row']
export type Idea = Database['public']['Tables']['ideas']['Row']
export type Payment = Database['public']['Tables']['payments']['Row']
