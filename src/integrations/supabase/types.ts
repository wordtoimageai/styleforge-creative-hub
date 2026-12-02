export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      brands: {
        Row: {
          api_key: string | null
          business_name: string
          contact_name: string | null
          created_at: string
          custom_domain: string | null
          email: string
          font_family: string | null
          id: string
          license_accepted_at: string | null
          logo_url: string | null
          monthly_limit: number
          phone: string | null
          plan: Database["public"]["Enums"]["brand_plan"]
          primary_color: string | null
          secondary_color: string | null
          status: Database["public"]["Enums"]["brand_status"]
          subdomain: string
          terms_accepted_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          api_key?: string | null
          business_name: string
          contact_name?: string | null
          created_at?: string
          custom_domain?: string | null
          email: string
          font_family?: string | null
          id?: string
          license_accepted_at?: string | null
          logo_url?: string | null
          monthly_limit?: number
          phone?: string | null
          plan?: Database["public"]["Enums"]["brand_plan"]
          primary_color?: string | null
          secondary_color?: string | null
          status?: Database["public"]["Enums"]["brand_status"]
          subdomain: string
          terms_accepted_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          api_key?: string | null
          business_name?: string
          contact_name?: string | null
          created_at?: string
          custom_domain?: string | null
          email?: string
          font_family?: string | null
          id?: string
          license_accepted_at?: string | null
          logo_url?: string | null
          monthly_limit?: number
          phone?: string | null
          plan?: Database["public"]["Enums"]["brand_plan"]
          primary_color?: string | null
          secondary_color?: string | null
          status?: Database["public"]["Enums"]["brand_status"]
          subdomain?: string
          terms_accepted_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          brand_id: string
          buy_link: string | null
          category: string | null
          colors: string[] | null
          created_at: string
          currency: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          name_bn: string | null
          price: number
          sizes: string[] | null
          sku: string | null
          stock_status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand_id: string
          buy_link?: string | null
          category?: string | null
          colors?: string[] | null
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          name_bn?: string | null
          price?: number
          sizes?: string[] | null
          sku?: string | null
          stock_status?: string | null
          updated_at?: string
        }
        Update: {
          brand_id?: string
          buy_link?: string | null
          category?: string | null
          colors?: string[] | null
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          name_bn?: string | null
          price?: number
          sizes?: string[] | null
          sku?: string | null
          stock_status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
        ]
      }
      usage_logs: {
        Row: {
          brand_id: string
          error_message: string | null
          event_type: string
          id: string
          processing_time_ms: number | null
          product_id: string | null
          session_id: string | null
          success: boolean | null
          timestamp: string
          user_country: string | null
          user_device: string | null
        }
        ComputedFields: never
        Insert: {
          brand_id: string
          error_message?: string | null
          event_type: string
          id?: string
          processing_time_ms?: number | null
          product_id?: string | null
          session_id?: string | null
          success?: boolean | null
          timestamp?: string
          user_country?: string | null
          user_device?: string | null
        }
        Update: {
          brand_id?: string
          error_message?: string | null
          event_type?: string
          id?: string
          processing_time_ms?: number | null
          product_id?: string | null
          session_id?: string | null
          success?: boolean | null
          timestamp?: string
          user_country?: string | null
          user_device?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "usage_logs_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "usage_logs_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      brand_plan: "starter" | "growth" | "pro" | "enterprise"
      brand_status: "trial" | "active" | "suspended"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      brand_plan: ["starter", "growth", "pro", "enterprise"],
      brand_status: ["trial", "active", "suspended"],
    },
  },
} as const
