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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      calendar_events: {
        Row: {
          calendar_id: string
          created_at: string
          event_date: string
          id: string
          maps_url: string | null
          meeting_point: string | null
          note: string | null
          proposed_by: string | null
          status: string
          time_text: string | null
          title: string
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          calendar_id: string
          created_at?: string
          event_date: string
          id?: string
          maps_url?: string | null
          meeting_point?: string | null
          note?: string | null
          proposed_by?: string | null
          status?: string
          time_text?: string | null
          title: string
          venue?: string | null
        }
        Update: {
          calendar_id?: string
          created_at?: string
          event_date?: string
          id?: string
          maps_url?: string | null
          meeting_point?: string | null
          note?: string | null
          proposed_by?: string | null
          status?: string
          time_text?: string | null
          title?: string
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "calendar_events_calendar_id_fkey"
            columns: ["calendar_id"]
            isOneToOne: false
            referencedRelation: "calendars"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_proposed_by_fkey"
            columns: ["proposed_by"]
            isOneToOne: false
            referencedRelation: "guest_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      calendars: {
        Row: {
          created_at: string
          id: string
          is_public: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_public?: boolean
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          is_public?: boolean
          name?: string
        }
        Relationships: []
      }
      event_attendance: {
        Row: {
          created_at: string
          event_id: string
          guest_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          guest_id: string
          status: string
        }
        Update: {
          created_at?: string
          event_id?: string
          guest_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_attendance_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "calendar_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_attendance_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guest_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      face_edits: {
        Row: {
          created_at: string
          error: string | null
          id: string
          result_path: string | null
          source_hash: string
          source_path: string
          status: string
          variant: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          id?: string
          result_path?: string | null
          source_hash: string
          source_path: string
          status?: string
          variant: string
        }
        Update: {
          created_at?: string
          error?: string | null
          id?: string
          result_path?: string | null
          source_hash?: string
          source_path?: string
          status?: string
          variant?: string
        }
        Relationships: []
      }
      guest_accounts: {
        Row: {
          active: boolean
          can_propose: boolean
          code_hash: string
          created_at: string
          id: string
          join_mode: string
          name: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          can_propose?: boolean
          code_hash: string
          created_at?: string
          id?: string
          join_mode?: string
          name: string
        }
        Update: {
          active?: boolean
          can_propose?: boolean
          code_hash?: string
          created_at?: string
          id?: string
          join_mode?: string
          name?: string
        }
        Relationships: []
      }
      guest_calendar_access: {
        Row: {
          calendar_id: string
          guest_id: string
        }
        ComputedFields: never
        Insert: {
          calendar_id: string
          guest_id: string
        }
        Update: {
          calendar_id?: string
          guest_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guest_calendar_access_calendar_id_fkey"
            columns: ["calendar_id"]
            isOneToOne: false
            referencedRelation: "calendars"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guest_calendar_access_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guest_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      room_artwork_publication: {
        Row: {
          edit_id: string | null
          path: string
          updated_at: string
          variant: string
        }
        ComputedFields: never
        Insert: {
          edit_id?: string | null
          path: string
          updated_at?: string
          variant: string
        }
        Update: {
          edit_id?: string | null
          path?: string
          updated_at?: string
          variant?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_artwork_publication_edit_id_fkey"
            columns: ["edit_id"]
            isOneToOne: false
            referencedRelation: "face_edits"
            referencedColumns: ["id"]
          },
        ]
      }
      rsvps: {
        Row: {
          created_at: string
          full_name: string
          id: string
          notes: string
          pass_code: string
          plus_ones: number
          waypoints: string[]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name: string
          id?: string
          notes?: string
          pass_code: string
          plus_ones?: number
          waypoints?: string[]
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          notes?: string
          pass_code?: string
          plus_ones?: number
          waypoints?: string[]
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_face_edit: { Args: { p_id: string }; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
