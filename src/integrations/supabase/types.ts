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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          deposit_address: string | null
          id: number
          min_withdrawal: number
          tier_rates: Json | null
          updated_at: string
          withdrawal_fee_rate: number
        }
        Insert: {
          deposit_address?: string | null
          id: number
          min_withdrawal?: number
          tier_rates?: Json | null
          updated_at?: string
          withdrawal_fee_rate?: number
        }
        Update: {
          deposit_address?: string | null
          id?: number
          min_withdrawal?: number
          tier_rates?: Json | null
          updated_at?: string
          withdrawal_fee_rate?: number
        }
        Relationships: []
      }
      bonus_additions: {
        Row: {
          amount: number
          created_at: string
          id: string
          kind: string
          note: string | null
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          id?: string
          kind?: string
          note?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          kind?: string
          note?: string | null
          user_id?: string
        }
        Relationships: []
      }
      deposits: {
        Row: {
          amount: number
          created_at: string
          id: string
          network: string | null
          screenshot_url: string | null
          status: string
          txid: string | null
          user_id: string
        }
        Insert: {
          amount?: number
          created_at?: string
          id?: string
          network?: string | null
          screenshot_url?: string | null
          status?: string
          txid?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          network?: string | null
          screenshot_url?: string | null
          status?: string
          txid?: string | null
          user_id?: string
        }
        Relationships: []
      }
      early_withdrawal_grants: {
        Row: {
          created_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      email_verification_codes: {
        Row: {
          attempts: number
          code_hash: string
          created_at: string
          email: string
          expires_at: string
          id: string
        }
        Insert: {
          attempts?: number
          code_hash: string
          created_at?: string
          email: string
          expires_at: string
          id?: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          balance: number
          contact_email: string | null
          created_at: string
          dial_code: string | null
          full_name: string | null
          fund_password: string | null
          id: string
          invitation_code: string | null
          last_task_date: string | null
          my_code: string | null
          phone: string | null
          referral_rewards: number
          suspended: boolean
          task_count: number
          task_rewards: number
          tasks_completed_today: number
          tier: string
          today_earnings: number
          total_earnings: number
          wallet_address: string | null
          wallet_address_bep20: string | null
          withdraw_enabled: boolean
        }
        Insert: {
          balance?: number
          contact_email?: string | null
          created_at?: string
          dial_code?: string | null
          full_name?: string | null
          fund_password?: string | null
          id: string
          invitation_code?: string | null
          last_task_date?: string | null
          my_code?: string | null
          phone?: string | null
          referral_rewards?: number
          suspended?: boolean
          task_count?: number
          task_rewards?: number
          tasks_completed_today?: number
          tier?: string
          today_earnings?: number
          total_earnings?: number
          wallet_address?: string | null
          wallet_address_bep20?: string | null
          withdraw_enabled?: boolean
        }
        Update: {
          balance?: number
          contact_email?: string | null
          created_at?: string
          dial_code?: string | null
          full_name?: string | null
          fund_password?: string | null
          id?: string
          invitation_code?: string | null
          last_task_date?: string | null
          my_code?: string | null
          phone?: string | null
          referral_rewards?: number
          suspended?: boolean
          task_count?: number
          task_rewards?: number
          tasks_completed_today?: number
          tier?: string
          today_earnings?: number
          total_earnings?: number
          wallet_address?: string | null
          wallet_address_bep20?: string | null
          withdraw_enabled?: boolean
        }
        Relationships: []
      }
      referral_earnings: {
        Row: {
          amount: number
          created_at: string
          from_user_id: string | null
          id: string
          kind: string
          level: string | null
          user_id: string
        }
        Insert: {
          amount?: number
          created_at?: string
          from_user_id?: string | null
          id?: string
          kind?: string
          level?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          from_user_id?: string | null
          id?: string
          kind?: string
          level?: string | null
          user_id?: string
        }
        Relationships: []
      }
      task_completions: {
        Row: {
          completed_at: string
          id: string
          reward: number
          tier: string | null
          user_id: string
        }
        Insert: {
          completed_at?: string
          id?: string
          reward?: number
          tier?: string | null
          user_id: string
        }
        Update: {
          completed_at?: string
          id?: string
          reward?: number
          tier?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_machines: {
        Row: {
          expires_at: string
          id: string
          purchased_at: string
          tier: string
          user_id: string
        }
        Insert: {
          expires_at?: string
          id?: string
          purchased_at?: string
          tier: string
          user_id: string
        }
        Update: {
          expires_at?: string
          id?: string
          purchased_at?: string
          tier?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wallet_change_grants: {
        Row: {
          created_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      withdrawals: {
        Row: {
          address: string | null
          amount: number
          created_at: string
          fee: number
          id: string
          net_amount: number
          network: string | null
          status: string
          user_id: string
          wallet_type: string
        }
        Insert: {
          address?: string | null
          amount: number
          created_at?: string
          fee?: number
          id?: string
          net_amount?: number
          network?: string | null
          status?: string
          user_id: string
          wallet_type?: string
        }
        Update: {
          address?: string | null
          amount?: number
          created_at?: string
          fee?: number
          id?: string
          net_amount?: number
          network?: string | null
          status?: string
          user_id?: string
          wallet_type?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_add_addition: {
        Args: {
          _amount: number
          _kind: string
          _note?: string
          _user_id: string
        }
        Returns: undefined
      }
      admin_adjust_balance: {
        Args: { _delta: number; _user_id: string }
        Returns: undefined
      }
      admin_adjust_commission: {
        Args: { _delta: number; _user_id: string }
        Returns: undefined
      }
      admin_approve_deposit: {
        Args: { _deposit_id: string }
        Returns: undefined
      }
      admin_pay_withdrawal: { Args: { _id: string }; Returns: undefined }
      admin_reject_deposit: {
        Args: { _deposit_id: string }
        Returns: undefined
      }
      admin_reject_withdrawal: { Args: { _id: string }; Returns: undefined }
      admin_set_tier: {
        Args: { _tier: string; _user_id: string }
        Returns: undefined
      }
      admin_toggle_early_withdraw: {
        Args: { _user_id: string }
        Returns: boolean
      }
      admin_toggle_suspend: { Args: { _user_id: string }; Returns: undefined }
      admin_toggle_wallet_change: {
        Args: { _user_id: string }
        Returns: boolean
      }
      admin_toggle_withdraw: { Args: { _user_id: string }; Returns: undefined }
      complete_task:
        | { Args: { _reward: number }; Returns: undefined }
        | { Args: { _reward: number; _tier: string }; Returns: undefined }
      consume_wallet_grant: { Args: { _uid: string }; Returns: boolean }
      get_my_downline: {
        Args: never
        Returns: {
          created_at: string
          deposits_total: number
          id: string
          level: number
          phone: string
          tier: string
        }[]
      }
      get_my_team_report: {
        Args: never
        Returns: {
          commission_earned: number
          created_at: string
          deposits_total: number
          id: string
          level: number
          phone: string
          task_rewards_total: number
          tier: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      pay_referral_chain: {
        Args: { _base: number; _from: string; _kind: string }
        Returns: undefined
      }
      refund_my_expired_withdrawals: { Args: never; Returns: number }
      upgrade_tier: {
        Args: { _price: number; _tier: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
