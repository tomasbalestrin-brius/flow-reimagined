import { createClient } from '@supabase/supabase-js';

// Validar variáveis de ambiente
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://cwluzpskecidagfjhveq.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN3bHV6cHNrZWNpZGFnZmpodmVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2NTkwNjYsImV4cCI6MjA3OTIzNTA2Nn0.0TuRXL4ZLNTGTosXyEM1GX8z9L1WPTEzIsT_C-WHH6U';

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    '❌ Variáveis de ambiente do Supabase não configuradas!\n' +
    'Por favor, configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env'
  );
}

// Tipos do banco de dados
export type Database = {
  public: {
    Tables: {
      students: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          phone: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
          last_login: string | null;
          is_active: boolean;
        };
        Insert: {
          id?: string;
          email: string;
          full_name: string;
          phone?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
          last_login?: string | null;
          is_active?: boolean;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          phone?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
          last_login?: string | null;
          is_active?: boolean;
        };
      };
      categories: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          icon: string | null;
          color: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          icon?: string | null;
          color?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          icon?: string | null;
          color?: string;
          created_at?: string;
        };
      };
      tickets: {
        Row: {
          id: string;
          ticket_number: string;
          student_id: string;
          category_id: string | null;
          title: string;
          description: string;
          status: 'open' | 'in_progress' | 'waiting_response' | 'resolved' | 'closed';
          priority: 'low' | 'medium' | 'high' | 'urgent';
          created_at: string;
          updated_at: string;
          resolved_at: string | null;
          closed_at: string | null;
          attachments: any[];
          tags: string[];
          ai_summary: string | null;
        };
        Insert: {
          id?: string;
          ticket_number?: string;
          student_id: string;
          category_id?: string | null;
          title: string;
          description: string;
          status?: 'open' | 'in_progress' | 'waiting_response' | 'resolved' | 'closed';
          priority?: 'low' | 'medium' | 'high' | 'urgent';
          created_at?: string;
          updated_at?: string;
          resolved_at?: string | null;
          closed_at?: string | null;
          attachments?: any[];
          tags?: string[];
          ai_summary?: string | null;
        };
        Update: {
          id?: string;
          ticket_number?: string;
          student_id?: string;
          category_id?: string | null;
          title?: string;
          description?: string;
          status?: 'open' | 'in_progress' | 'waiting_response' | 'resolved' | 'closed';
          priority?: 'low' | 'medium' | 'high' | 'urgent';
          created_at?: string;
          updated_at?: string;
          resolved_at?: string | null;
          closed_at?: string | null;
          attachments?: any[];
          tags?: string[];
          ai_summary?: string | null;
        };
      };
      messages: {
        Row: {
          id: string;
          ticket_id: string;
          sender_type: 'student' | 'ai' | 'admin';
          sender_id: string | null;
          content: string;
          created_at: string;
          ai_model: string | null;
          ai_tokens_used: number | null;
          ai_confidence: number | null;
          attachments: any[];
          is_edited: boolean;
          edited_at: string | null;
        };
        Insert: {
          id?: string;
          ticket_id: string;
          sender_type: 'student' | 'ai' | 'admin';
          sender_id?: string | null;
          content: string;
          created_at?: string;
          ai_model?: string | null;
          ai_tokens_used?: number | null;
          ai_confidence?: number | null;
          attachments?: any[];
          is_edited?: boolean;
          edited_at?: string | null;
        };
        Update: {
          id?: string;
          ticket_id?: string;
          sender_type?: 'student' | 'ai' | 'admin';
          sender_id?: string | null;
          content?: string;
          created_at?: string;
          ai_model?: string | null;
          ai_tokens_used?: number | null;
          ai_confidence?: number | null;
          attachments?: any[];
          is_edited?: boolean;
          edited_at?: string | null;
        };
      };
      chat_sessions: {
        Row: {
          id: string;
          student_id: string;
          title: string;
          created_at: string;
          updated_at: string;
          is_active: boolean;
        };
        Insert: {
          id?: string;
          student_id: string;
          title?: string;
          created_at?: string;
          updated_at?: string;
          is_active?: boolean;
        };
        Update: {
          id?: string;
          student_id?: string;
          title?: string;
          created_at?: string;
          updated_at?: string;
          is_active?: boolean;
        };
      };
      chat_messages: {
        Row: {
          id: string;
          session_id: string;
          sender_type: 'student' | 'ai' | 'admin';
          content: string;
          created_at: string;
          ai_model: string | null;
          ai_tokens_used: number | null;
          ai_confidence: number | null;
        };
        Insert: {
          id?: string;
          session_id: string;
          sender_type: 'student' | 'ai' | 'admin';
          content: string;
          created_at?: string;
          ai_model?: string | null;
          ai_tokens_used?: number | null;
          ai_confidence?: number | null;
        };
        Update: {
          id?: string;
          session_id?: string;
          sender_type?: 'student' | 'ai' | 'admin';
          content?: string;
          created_at?: string;
          ai_model?: string | null;
          ai_tokens_used?: number | null;
          ai_confidence?: number | null;
        };
      };
      ai_knowledge_base: {
        Row: {
          id: string;
          category_id: string | null;
          question: string;
          answer: string;
          keywords: string[];
          usage_count: number;
          helpful_count: number;
          not_helpful_count: number;
          created_at: string;
          updated_at: string;
          is_active: boolean;
        };
        Insert: {
          id?: string;
          category_id?: string | null;
          question: string;
          answer: string;
          keywords?: string[];
          usage_count?: number;
          helpful_count?: number;
          not_helpful_count?: number;
          created_at?: string;
          updated_at?: string;
          is_active?: boolean;
        };
        Update: {
          id?: string;
          category_id?: string | null;
          question?: string;
          answer?: string;
          keywords?: string[];
          usage_count?: number;
          helpful_count?: number;
          not_helpful_count?: number;
          created_at?: string;
          updated_at?: string;
          is_active?: boolean;
        };
      };
    };
    Views: {
      student_ticket_stats: {
        Row: {
          student_id: string;
          full_name: string;
          email: string;
          total_tickets: number;
          open_tickets: number;
          in_progress_tickets: number;
          resolved_tickets: number;
          closed_tickets: number;
          avg_resolution_time_hours: number;
        };
      };
      tickets_full: {
        Row: {
          id: string;
          ticket_number: string;
          student_id: string;
          student_name: string;
          student_email: string;
          category_id: string | null;
          category_name: string | null;
          category_icon: string | null;
          category_color: string | null;
          title: string;
          description: string;
          status: 'open' | 'in_progress' | 'waiting_response' | 'resolved' | 'closed';
          priority: 'low' | 'medium' | 'high' | 'urgent';
          created_at: string;
          updated_at: string;
          resolved_at: string | null;
          closed_at: string | null;
          attachments: any[];
          tags: string[];
          ai_summary: string | null;
          message_count: number;
          last_message_at: string | null;
        };
      };
    };
  };
};

// Criar cliente Supabase
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

// Helpers de autenticação
export const auth = {
  // Registrar novo aluno
  signUp: async (email: string, password: string, fullName: string) => {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) throw authError;
    if (!authData.user) throw new Error('Erro ao criar usuário');

    // Criar registro na tabela students
    const { error: studentError } = await supabase
      .from('students')
      .insert({
        id: authData.user.id,
        email,
        full_name: fullName,
      });

    if (studentError) throw studentError;

    return authData;
  },

  // Fazer login
  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    // Atualizar last_login
    if (data.user) {
      await supabase
        .from('students')
        .update({ last_login: new Date().toISOString() })
        .eq('id', data.user.id);
    }

    return data;
  },

  // Fazer logout
  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  // Recuperar senha
  resetPassword: async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  },

  // Obter usuário atual
  getCurrentUser: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: student } = await supabase
      .from('students')
      .select('*')
      .eq('id', user.id)
      .single();

    return student;
  },
};

// Helpers para tickets
export const tickets = {
  // Criar novo ticket
  create: async (data: Database['public']['Tables']['tickets']['Insert']) => {
    const { data: ticket, error } = await supabase
      .from('tickets')
      .insert(data)
      .select()
      .single();

    if (error) throw error;
    return ticket;
  },

  // Listar tickets do aluno
  list: async (studentId: string) => {
    const { data, error } = await supabase
      .from('tickets')
      .select(`
        *,
        category:categories(*),
        messages(count)
      `)
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  // Obter ticket específico
  get: async (ticketId: string) => {
    const { data, error } = await supabase
      .from('tickets')
      .select(`
        *,
        category:categories(*),
        messages(*)
      `)
      .eq('id', ticketId)
      .single();

    if (error) throw error;
    return data;
  },

  // Atualizar ticket
  update: async (ticketId: string, data: Database['public']['Tables']['tickets']['Update']) => {
    const { data: ticket, error } = await supabase
      .from('tickets')
      .update(data)
      .eq('id', ticketId)
      .select()
      .single();

    if (error) throw error;
    return ticket;
  },
};

// Helpers para mensagens
export const messages = {
  // Adicionar mensagem a um ticket
  add: async (data: Database['public']['Tables']['messages']['Insert']) => {
    const { data: message, error } = await supabase
      .from('messages')
      .insert(data)
      .select()
      .single();

    if (error) throw error;
    return message;
  },

  // Listar mensagens de um ticket
  list: async (ticketId: string) => {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
  },

  // Subscribe a novas mensagens (real-time)
  subscribe: (ticketId: string, callback: (message: any) => void) => {
    return supabase
      .channel(`messages:${ticketId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `ticket_id=eq.${ticketId}`,
        },
        (payload) => callback(payload.new)
      )
      .subscribe();
  },
};

// Helpers para chat
export const chat = {
  // Criar nova sessão de chat
  createSession: async (studentId: string, title?: string) => {
    const { data, error } = await supabase
      .from('chat_sessions')
      .insert({
        student_id: studentId,
        title: title || 'Nova conversa',
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Listar sessões do aluno
  listSessions: async (studentId: string) => {
    const { data, error } = await supabase
      .from('chat_sessions')
      .select('*, chat_messages(count)')
      .eq('student_id', studentId)
      .eq('is_active', true)
      .order('updated_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  // Adicionar mensagem ao chat
  addMessage: async (data: Database['public']['Tables']['chat_messages']['Insert']) => {
    const { data: message, error } = await supabase
      .from('chat_messages')
      .insert(data)
      .select()
      .single();

    if (error) throw error;

    // Atualizar updated_at da sessão
    await supabase
      .from('chat_sessions')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', data.session_id);

    return message;
  },

  // Listar mensagens de uma sessão
  listMessages: async (sessionId: string) => {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
  },
};

// Helpers para categorias
export const categories = {
  // Listar todas as categorias
  list: async () => {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name');

    if (error) throw error;
    return data;
  },
};

// Export default
export default supabase;
