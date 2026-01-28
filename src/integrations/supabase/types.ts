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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      chat_messages: {
        Row: {
          created_at: string
          id: string
          is_read: boolean | null
          message: string
          project_id: string
          receiver_id: string
          sender_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          message: string
          project_id: string
          receiver_id: string
          sender_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          message?: string
          project_id?: string
          receiver_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      email_notifications: {
        Row: {
          body: string
          created_at: string
          email_type: string
          id: string
          metadata: Json | null
          sent_at: string | null
          subject: string
          user_id: string
        }
        Insert: {
          body: string
          created_at?: string
          email_type: string
          id?: string
          metadata?: Json | null
          sent_at?: string | null
          subject: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          email_type?: string
          id?: string
          metadata?: Json | null
          sent_at?: string | null
          subject?: string
          user_id?: string
        }
        Relationships: []
      }
      investor_interests: {
        Row: {
          created_at: string | null
          id: string
          interest_level: string | null
          investor_id: string
          notes: string | null
          project_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          interest_level?: string | null
          investor_id: string
          notes?: string | null
          project_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          interest_level?: string | null
          investor_id?: string
          notes?: string | null
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "investor_interests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean | null
          message: string | null
          project_id: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          message?: string | null
          project_id?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          message?: string | null
          project_id?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      projects: {
        Row: {
          auto_accept_testers: boolean | null
          category: string | null
          created_at: string | null
          description: string | null
          founder_id: string
          id: string
          is_community_unlocked: boolean | null
          is_export_unlocked: boolean | null
          is_investor_unlocked: boolean | null
          mint_score: number | null
          name: string
          progress_percentage: number | null
          project_type: Database["public"]["Enums"]["project_type"]
          stage: string | null
          updated_at: string | null
        }
        Insert: {
          auto_accept_testers?: boolean | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          founder_id: string
          id?: string
          is_community_unlocked?: boolean | null
          is_export_unlocked?: boolean | null
          is_investor_unlocked?: boolean | null
          mint_score?: number | null
          name: string
          progress_percentage?: number | null
          project_type?: Database["public"]["Enums"]["project_type"]
          stage?: string | null
          updated_at?: string | null
        }
        Update: {
          auto_accept_testers?: boolean | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          founder_id?: string
          id?: string
          is_community_unlocked?: boolean | null
          is_export_unlocked?: boolean | null
          is_investor_unlocked?: boolean | null
          mint_score?: number | null
          name?: string
          progress_percentage?: number | null
          project_type?: Database["public"]["Enums"]["project_type"]
          stage?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      reward_redemptions: {
        Row: {
          fulfilled_at: string | null
          id: string
          redeemed_at: string | null
          reward_id: string
          score_spent: number
          status: string | null
          user_id: string
        }
        Insert: {
          fulfilled_at?: string | null
          id?: string
          redeemed_at?: string | null
          reward_id: string
          score_spent: number
          status?: string | null
          user_id: string
        }
        Update: {
          fulfilled_at?: string | null
          id?: string
          redeemed_at?: string | null
          reward_id?: string
          score_spent?: number
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reward_redemptions_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "rewards"
            referencedColumns: ["id"]
          },
        ]
      }
      rewards: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          name: string
          quantity_available: number | null
          reward_type: Database["public"]["Enums"]["reward_type"]
          score_cost: number
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name: string
          quantity_available?: number | null
          reward_type: Database["public"]["Enums"]["reward_type"]
          score_cost: number
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name?: string
          quantity_available?: number | null
          reward_type?: Database["public"]["Enums"]["reward_type"]
          score_cost?: number
        }
        Relationships: []
      }
      sprint_tasks: {
        Row: {
          ai_assistance: string | null
          category: string
          completed_at: string | null
          created_at: string | null
          description: string | null
          estimated_time: string | null
          founder_notes: string | null
          id: string
          order_index: number | null
          project_id: string
          review_status: string | null
          reviewed_at: string | null
          reviewer_feedback: string | null
          status: Database["public"]["Enums"]["task_status"] | null
          submitted_at: string | null
          submitted_for_review: boolean | null
          title: string
          updated_at: string | null
        }
        Insert: {
          ai_assistance?: string | null
          category: string
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          estimated_time?: string | null
          founder_notes?: string | null
          id?: string
          order_index?: number | null
          project_id: string
          review_status?: string | null
          reviewed_at?: string | null
          reviewer_feedback?: string | null
          status?: Database["public"]["Enums"]["task_status"] | null
          submitted_at?: string | null
          submitted_for_review?: boolean | null
          title: string
          updated_at?: string | null
        }
        Update: {
          ai_assistance?: string | null
          category?: string
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          estimated_time?: string | null
          founder_notes?: string | null
          id?: string
          order_index?: number | null
          project_id?: string
          review_status?: string | null
          reviewed_at?: string | null
          reviewer_feedback?: string | null
          status?: Database["public"]["Enums"]["task_status"] | null
          submitted_at?: string | null
          submitted_for_review?: boolean | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sprint_tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      task_submissions: {
        Row: {
          ai_assistance: string | null
          created_at: string | null
          founder_id: string
          founder_notes: string | null
          id: string
          project_id: string
          reviewed_at: string | null
          reviewer_feedback: string | null
          status: string | null
          submission_content: string | null
          submitted_at: string | null
          task_id: string
          updated_at: string | null
        }
        Insert: {
          ai_assistance?: string | null
          created_at?: string | null
          founder_id: string
          founder_notes?: string | null
          id?: string
          project_id: string
          reviewed_at?: string | null
          reviewer_feedback?: string | null
          status?: string | null
          submission_content?: string | null
          submitted_at?: string | null
          task_id: string
          updated_at?: string | null
        }
        Update: {
          ai_assistance?: string | null
          created_at?: string | null
          founder_id?: string
          founder_notes?: string | null
          id?: string
          project_id?: string
          reviewed_at?: string | null
          reviewer_feedback?: string | null
          status?: string | null
          submission_content?: string | null
          submitted_at?: string | null
          task_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "task_submissions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_submissions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "sprint_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      test_applications: {
        Row: {
          accepted_at: string | null
          applied_at: string | null
          completed_at: string | null
          id: string
          project_id: string
          score_earned: number | null
          status: Database["public"]["Enums"]["test_status"] | null
          tester_id: string
        }
        Insert: {
          accepted_at?: string | null
          applied_at?: string | null
          completed_at?: string | null
          id?: string
          project_id: string
          score_earned?: number | null
          status?: Database["public"]["Enums"]["test_status"] | null
          tester_id: string
        }
        Update: {
          accepted_at?: string | null
          applied_at?: string | null
          completed_at?: string | null
          id?: string
          project_id?: string
          score_earned?: number | null
          status?: Database["public"]["Enums"]["test_status"] | null
          tester_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_applications_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      test_reviews: {
        Row: {
          application_id: string
          bugs_found: string[] | null
          created_at: string | null
          feedback: string | null
          id: string
          project_id: string
          rating: number | null
          suggestions: string | null
          tester_id: string
          usability_score: number | null
        }
        Insert: {
          application_id: string
          bugs_found?: string[] | null
          created_at?: string | null
          feedback?: string | null
          id?: string
          project_id: string
          rating?: number | null
          suggestions?: string | null
          tester_id: string
          usability_score?: number | null
        }
        Update: {
          application_id?: string
          bugs_found?: string[] | null
          created_at?: string | null
          feedback?: string | null
          id?: string
          project_id?: string
          rating?: number | null
          suggestions?: string | null
          tester_id?: string
          usability_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "test_reviews_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "test_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "test_reviews_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      tester_scores: {
        Row: {
          bugs_reported: number | null
          created_at: string | null
          id: string
          level: string | null
          reviews_submitted: number | null
          tests_completed: number | null
          total_score: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          bugs_reported?: number | null
          created_at?: string | null
          id?: string
          level?: string | null
          reviews_submitted?: number | null
          tests_completed?: number | null
          total_score?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          bugs_reported?: number | null
          created_at?: string | null
          id?: string
          level?: string | null
          reviews_submitted?: number | null
          tests_completed?: number | null
          total_score?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      leaderboard_profiles: {
        Row: {
          avatar_url: string | null
          bugs_reported: number | null
          full_name: string | null
          id: string | null
          level: string | null
          reviews_submitted: number | null
          tests_completed: number | null
          total_score: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      get_tester_level: { Args: { score: number }; Returns: string }
      queue_email_notification: {
        Args: {
          p_body: string
          p_email_type: string
          p_metadata?: Json
          p_subject: string
          p_user_id: string
        }
        Returns: string
      }
    }
    Enums: {
      project_type: "new_idea" | "stuck_product"
      reward_type:
        | "cash"
        | "merch"
        | "internship"
        | "gift_card"
        | "exclusive_access"
        | "badge"
      task_status: "pending" | "in_progress" | "completed"
      test_status:
        | "applied"
        | "accepted"
        | "in_progress"
        | "completed"
        | "rejected"
      user_role: "founder" | "tester" | "investor" | "admin"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      project_type: ["new_idea", "stuck_product"],
      reward_type: [
        "cash",
        "merch",
        "internship",
        "gift_card",
        "exclusive_access",
        "badge",
      ],
      task_status: ["pending", "in_progress", "completed"],
      test_status: [
        "applied",
        "accepted",
        "in_progress",
        "completed",
        "rejected",
      ],
      user_role: ["founder", "tester", "investor", "admin"],
    },
  },
} as const
