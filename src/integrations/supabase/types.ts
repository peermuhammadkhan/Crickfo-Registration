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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admin_users: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string
          password_hash: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          name: string
          password_hash: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string
          password_hash?: string
          updated_at?: string
        }
        Relationships: []
      }
      institutions: {
        Row: {
          contact_number: string
          contact_person_name: string
          created_at: string
          full_address: string
          id: string
          institution_name: string
          institution_type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          contact_number: string
          contact_person_name: string
          created_at?: string
          full_address: string
          id?: string
          institution_name: string
          institution_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          contact_number?: string
          contact_person_name?: string
          created_at?: string
          full_address?: string
          id?: string
          institution_name?: string
          institution_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      matches: {
        Row: {
          best_bowler: string | null
          created_at: string
          group_id: string | null
          id: string
          margin: string | null
          match_date: string
          match_time: string
          match_type: string | null
          match_no: number | null
          stage: string | null
          status: string
          team1_id: string
          team1_overs: number | null
          team1_runs: number | null
          team1_wickets: number | null
          team2_id: string
          team2_overs: number | null
          team2_runs: number | null
          team2_wickets: number | null
          top_scorer: string | null
          tournament_id: string | null
          updated_at: string
          venue: string | null
          winner_team_id: string | null
        }
        Insert: {
          best_bowler?: string | null
          created_at?: string
          group_id?: string | null
          id?: string
          margin?: string | null
          match_date: string
          match_time: string
          match_type?: string | null
          match_no?: number | null
          stage?: string | null
          status?: string
          team1_id: string
          team1_overs?: number | null
          team1_runs?: number | null
          team1_wickets?: number | null
          team2_id: string
          team2_overs?: number | null
          team2_runs?: number | null
          team2_wickets?: number | null
          top_scorer?: string | null
          tournament_id?: string | null
          updated_at?: string
          venue?: string | null
          winner_team_id?: string | null
        }
        Update: {
          best_bowler?: string | null
          created_at?: string
          group_id?: string | null
          id?: string
          margin?: string | null
          match_date?: string
          match_time?: string
          match_type?: string | null
          match_no?: number | null
          stage?: string | null
          status?: string
          team1_id?: string
          team1_overs?: number | null
          team1_runs?: number | null
          team1_wickets?: number | null
          team2_id?: string
          team2_overs?: number | null
          team2_runs?: number | null
          team2_wickets?: number | null
          top_scorer?: string | null
          tournament_id?: string | null
          updated_at?: string
          venue?: string | null
          winner_team_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "matches_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "tournament_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_team1_id_fkey"
            columns: ["team1_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_team2_id_fkey"
            columns: ["team2_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      players: {
        Row: {
          age: number | null
          created_at: string
          id: string
          is_captain: boolean | null
          jersey_number: number | null
          photo_url: string | null
          name: string
          role: string
          team_id: string
          updated_at: string
          matches_played: number | null
          total_runs: number | null
          total_wickets: number | null
        }
        Insert: {
          age?: number | null
          created_at?: string
          id?: string
          is_captain?: boolean | null
          jersey_number?: number | null
          photo_url?: string | null
          name: string
          role: string
          team_id: string
          updated_at?: string
          matches_played?: number | null
          total_runs?: number | null
          total_wickets?: number | null
        }
        Update: {
          age?: number | null
          created_at?: string
          id?: string
          is_captain?: boolean | null
          jersey_number?: number | null
          photo_url?: string | null
          name?: string
          role?: string
          team_id?: string
          updated_at?: string
          matches_played?: number | null
          total_runs?: number | null
          total_wickets?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "players_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          created_at: string
          id: string
          institution_id: string
          logo_url: string | null
          team_name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          institution_id: string
          logo_url?: string | null
          team_name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          institution_id?: string
          logo_url?: string | null
          team_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "teams_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      tournament_teams: {
        Row: {
          created_at: string
          id: string
          team_id: string
          tournament_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          team_id: string
          tournament_id: string
        }
        Update: {
          created_at?: string
          id?: string
          team_id?: string
          tournament_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tournament_teams_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_teams_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      tournaments: {
        Row: {
          created_at: string
          description: string | null
          end_date: string
          format: string | null
          id: string
          logo_url: string | null
          name: string
          overs_per_innings: number | null
          location: string | null
          organizer: string | null
          start_date: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          end_date: string
          format?: string | null
          id?: string
          logo_url?: string | null
          name: string
          overs_per_innings?: number | null
          location?: string | null
          organizer?: string | null
          start_date: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          end_date?: string
          format?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          overs_per_innings?: number | null
          location?: string | null
          organizer?: string | null
          start_date?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      tournament_groups: {
        Row: {
          id: string
          tournament_id: string
          name: string
          stage: string
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tournament_id: string
          name: string
          stage?: string
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          tournament_id?: string
          name?: string
          stage?: string
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tournament_groups_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          }
        ]
      }
      tournament_group_teams: {
        Row: {
          id: string
          tournament_id: string
          group_id: string | null
          team_id: string
          created_at: string
        }
        Insert: {
          id?: string
          tournament_id: string
          group_id?: string | null
          team_id: string
          created_at?: string
        }
        Update: {
          id?: string
          tournament_id?: string
          group_id?: string | null
          team_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tournament_group_teams_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "tournament_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_group_teams_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_group_teams_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          }
        ]
      }
      tournament_standings: {
        Row: {
          id: string
          tournament_id: string
          group_id: string | null
          team_id: string
          matches_played: number
          wins: number
          losses: number
          ties: number
          no_results: number
          points: number
          runs_scored: number
          overs_faced: number
          runs_conceded: number
          overs_bowled: number
          net_run_rate: number
          updated_at: string
        }
        Insert: {
          id?: string
          tournament_id: string
          group_id?: string | null
          team_id: string
          matches_played?: number
          wins?: number
          losses?: number
          ties?: number
          no_results?: number
          points?: number
          runs_scored?: number
          overs_faced?: number
          runs_conceded?: number
          overs_bowled?: number
          net_run_rate?: number
          updated_at?: string
        }
        Update: {
          id?: string
          tournament_id?: string
          group_id?: string | null
          team_id?: string
          matches_played?: number
          wins?: number
          losses?: number
          ties?: number
          no_results?: number
          points?: number
          runs_scored?: number
          overs_faced?: number
          runs_conceded?: number
          overs_bowled?: number
          net_run_rate?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tournament_standings_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "tournament_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_standings_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_standings_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      setup_test_institution: {
        Args: {
          p_contact_number?: string
          p_contact_person_name?: string
          p_full_address?: string
          p_institution_name?: string
          p_institution_type?: string
          p_user_id: string
        }
        Returns: string
      }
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
    Enums: {},
  },
} as const
