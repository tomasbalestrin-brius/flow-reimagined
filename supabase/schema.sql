-- ========================================
-- SISTEMA DE SUPORTE AUTOMATIZADO
-- Schema do Banco de Dados Supabase
-- ========================================

-- Habilitar extensões necessárias
create extension if not exists "uuid-ossp";

-- ========================================
-- TABELA: students (Alunos/Usuários)
-- ========================================
create table if not exists public.students (
  id uuid default uuid_generate_v4() primary key,
  email text unique not null,
  full_name text not null,
  phone text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  last_login timestamp with time zone,
  is_active boolean default true
);

-- ========================================
-- TABELA: categories (Categorias de Suporte)
-- ========================================
create table if not exists public.categories (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  description text,
  icon text, -- nome do ícone (ex: "Book", "Code", "HelpCircle")
  color text default '#3b82f6', -- cor hexadecimal para a categoria
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ========================================
-- TABELA: tickets (Chamados de Suporte)
-- ========================================
create type ticket_status as enum ('open', 'in_progress', 'waiting_response', 'resolved', 'closed');
create type ticket_priority as enum ('low', 'medium', 'high', 'urgent');

create table if not exists public.tickets (
  id uuid default uuid_generate_v4() primary key,
  ticket_number text unique not null, -- ex: "SUPP-2024-001"
  student_id uuid references public.students(id) on delete cascade not null,
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  description text not null,
  status ticket_status default 'open' not null,
  priority ticket_priority default 'medium' not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  resolved_at timestamp with time zone,
  closed_at timestamp with time zone,

  -- Metadados úteis
  attachments jsonb default '[]'::jsonb, -- array de URLs de arquivos anexados
  tags text[] default array[]::text[], -- tags para busca
  ai_summary text -- resumo gerado pela IA
);

-- ========================================
-- TABELA: messages (Mensagens do Chat)
-- ========================================
create type message_sender_type as enum ('student', 'ai', 'admin');

create table if not exists public.messages (
  id uuid default uuid_generate_v4() primary key,
  ticket_id uuid references public.tickets(id) on delete cascade not null,
  sender_type message_sender_type not null,
  sender_id uuid, -- ID do student ou admin (null se for IA)
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,

  -- Metadados da IA
  ai_model text, -- ex: "gpt-4", "gemini-pro"
  ai_tokens_used integer, -- tokens consumidos
  ai_confidence numeric(3,2), -- confiança da resposta (0.00 a 1.00)

  -- Anexos
  attachments jsonb default '[]'::jsonb,

  -- Controle
  is_edited boolean default false,
  edited_at timestamp with time zone
);

-- ========================================
-- TABELA: chat_sessions (Sessões de Chat Independentes)
-- ========================================
create table if not exists public.chat_sessions (
  id uuid default uuid_generate_v4() primary key,
  student_id uuid references public.students(id) on delete cascade not null,
  title text default 'Nova conversa',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  is_active boolean default true
);

-- ========================================
-- TABELA: chat_messages (Mensagens do Chat Independente)
-- ========================================
create table if not exists public.chat_messages (
  id uuid default uuid_generate_v4() primary key,
  session_id uuid references public.chat_sessions(id) on delete cascade not null,
  sender_type message_sender_type not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,

  -- Metadados da IA
  ai_model text,
  ai_tokens_used integer,
  ai_confidence numeric(3,2)
);

-- ========================================
-- TABELA: ticket_history (Histórico de Alterações)
-- ========================================
create table if not exists public.ticket_history (
  id uuid default uuid_generate_v4() primary key,
  ticket_id uuid references public.tickets(id) on delete cascade not null,
  changed_by uuid references public.students(id) on delete set null,
  change_type text not null, -- ex: "status_change", "priority_change", "assignment"
  old_value text,
  new_value text,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ========================================
-- TABELA: ai_knowledge_base (Base de Conhecimento da IA)
-- ========================================
create table if not exists public.ai_knowledge_base (
  id uuid default uuid_generate_v4() primary key,
  category_id uuid references public.categories(id) on delete set null,
  question text not null,
  answer text not null,
  keywords text[] default array[]::text[],
  usage_count integer default 0,
  helpful_count integer default 0,
  not_helpful_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  is_active boolean default true
);

-- ========================================
-- ÍNDICES para Performance
-- ========================================

-- Índices para students
create index idx_students_email on public.students(email);
create index idx_students_created_at on public.students(created_at desc);

-- Índices para tickets
create index idx_tickets_student_id on public.tickets(student_id);
create index idx_tickets_status on public.tickets(status);
create index idx_tickets_created_at on public.tickets(created_at desc);
create index idx_tickets_ticket_number on public.tickets(ticket_number);
create index idx_tickets_category_id on public.tickets(category_id);

-- Índices para messages
create index idx_messages_ticket_id on public.messages(ticket_id);
create index idx_messages_created_at on public.messages(created_at);

-- Índices para chat_sessions
create index idx_chat_sessions_student_id on public.chat_sessions(student_id);
create index idx_chat_sessions_created_at on public.chat_sessions(created_at desc);

-- Índices para chat_messages
create index idx_chat_messages_session_id on public.chat_messages(session_id);
create index idx_chat_messages_created_at on public.chat_messages(created_at);

-- Índices para ai_knowledge_base
create index idx_ai_knowledge_keywords on public.ai_knowledge_base using gin(keywords);
create index idx_ai_knowledge_category on public.ai_knowledge_base(category_id);

-- ========================================
-- FUNÇÕES E TRIGGERS
-- ========================================

-- Função para atualizar updated_at automaticamente
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

-- Triggers para updated_at
create trigger update_students_updated_at before update on public.students
  for each row execute function update_updated_at_column();

create trigger update_tickets_updated_at before update on public.tickets
  for each row execute function update_updated_at_column();

create trigger update_chat_sessions_updated_at before update on public.chat_sessions
  for each row execute function update_updated_at_column();

create trigger update_ai_knowledge_updated_at before update on public.ai_knowledge_base
  for each row execute function update_updated_at_column();

-- Função para gerar número do ticket
create or replace function generate_ticket_number()
returns trigger as $$
declare
  ticket_count integer;
  current_year text;
begin
  current_year := to_char(now(), 'YYYY');

  select count(*) into ticket_count
  from public.tickets
  where extract(year from created_at) = extract(year from now());

  new.ticket_number := 'SUPP-' || current_year || '-' || lpad((ticket_count + 1)::text, 4, '0');

  return new;
end;
$$ language plpgsql;

-- Trigger para gerar número do ticket
create trigger generate_ticket_number_trigger
  before insert on public.tickets
  for each row execute function generate_ticket_number();

-- Função para registrar histórico de mudanças
create or replace function log_ticket_changes()
returns trigger as $$
begin
  if old.status != new.status then
    insert into public.ticket_history (ticket_id, change_type, old_value, new_value, description)
    values (new.id, 'status_change', old.status::text, new.status::text, 'Status alterado');
  end if;

  if old.priority != new.priority then
    insert into public.ticket_history (ticket_id, change_type, old_value, new_value, description)
    values (new.id, 'priority_change', old.priority::text, new.priority::text, 'Prioridade alterada');
  end if;

  return new;
end;
$$ language plpgsql;

-- Trigger para log de mudanças
create trigger log_ticket_changes_trigger
  after update on public.tickets
  for each row execute function log_ticket_changes();

-- ========================================
-- ROW LEVEL SECURITY (RLS)
-- ========================================

-- Habilitar RLS nas tabelas
alter table public.students enable row level security;
alter table public.tickets enable row level security;
alter table public.messages enable row level security;
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;
alter table public.categories enable row level security;
alter table public.ai_knowledge_base enable row level security;

-- Políticas para students (aluno só vê seus próprios dados)
create policy "Students can view their own data"
  on public.students for select
  using (auth.uid()::text = id::text);

create policy "Students can update their own data"
  on public.students for update
  using (auth.uid()::text = id::text);

-- Políticas para tickets (aluno só vê seus próprios tickets)
create policy "Students can view their own tickets"
  on public.tickets for select
  using (auth.uid()::text = student_id::text);

create policy "Students can create their own tickets"
  on public.tickets for insert
  with check (auth.uid()::text = student_id::text);

create policy "Students can update their own tickets"
  on public.tickets for update
  using (auth.uid()::text = student_id::text);

-- Políticas para messages
create policy "Students can view messages from their tickets"
  on public.messages for select
  using (
    exists (
      select 1 from public.tickets
      where tickets.id = messages.ticket_id
      and tickets.student_id::text = auth.uid()::text
    )
  );

create policy "Students can create messages in their tickets"
  on public.messages for insert
  with check (
    exists (
      select 1 from public.tickets
      where tickets.id = messages.ticket_id
      and tickets.student_id::text = auth.uid()::text
    )
  );

-- Políticas para chat_sessions
create policy "Students can view their own chat sessions"
  on public.chat_sessions for select
  using (auth.uid()::text = student_id::text);

create policy "Students can create their own chat sessions"
  on public.chat_sessions for insert
  with check (auth.uid()::text = student_id::text);

-- Políticas para chat_messages
create policy "Students can view messages from their chat sessions"
  on public.chat_messages for select
  using (
    exists (
      select 1 from public.chat_sessions
      where chat_sessions.id = chat_messages.session_id
      and chat_sessions.student_id::text = auth.uid()::text
    )
  );

create policy "Students can create messages in their chat sessions"
  on public.chat_messages for insert
  with check (
    exists (
      select 1 from public.chat_sessions
      where chat_sessions.id = chat_messages.session_id
      and chat_sessions.student_id::text = auth.uid()::text
    )
  );

-- Políticas para categories (todos podem ver)
create policy "Anyone can view categories"
  on public.categories for select
  using (true);

-- Políticas para ai_knowledge_base (todos podem ver, mas só IA/admin pode modificar)
create policy "Anyone can view active knowledge base"
  on public.ai_knowledge_base for select
  using (is_active = true);

-- ========================================
-- DADOS INICIAIS (Seed Data)
-- ========================================

-- Inserir categorias padrão
insert into public.categories (name, description, icon, color) values
  ('Dúvidas Técnicas', 'Problemas técnicos com a plataforma', 'Code', '#3b82f6'),
  ('Conteúdo do Curso', 'Dúvidas sobre o conteúdo das aulas', 'Book', '#8b5cf6'),
  ('Acesso e Login', 'Problemas com acesso e autenticação', 'Lock', '#ef4444'),
  ('Certificados', 'Questões sobre certificados', 'Award', '#22c55e'),
  ('Financeiro', 'Dúvidas sobre pagamentos e faturas', 'CreditCard', '#f59e0b'),
  ('Sugestões', 'Sugestões de melhorias', 'Lightbulb', '#06b6d4'),
  ('Outros', 'Outras questões', 'HelpCircle', '#64748b')
on conflict do nothing;

-- Inserir base de conhecimento padrão
insert into public.ai_knowledge_base (category_id, question, answer, keywords) values
  (
    (select id from public.categories where name = 'Acesso e Login' limit 1),
    'Como faço para recuperar minha senha?',
    'Para recuperar sua senha, clique em "Esqueci minha senha" na tela de login. Você receberá um email com instruções para redefinir sua senha. Certifique-se de verificar a caixa de spam caso não receba o email em alguns minutos.',
    array['senha', 'recuperar', 'login', 'esqueci', 'acesso']
  ),
  (
    (select id from public.categories where name = 'Certificados' limit 1),
    'Quando recebo meu certificado?',
    'Você receberá seu certificado automaticamente após concluir 100% do curso e ser aprovado nas avaliações. O certificado fica disponível na área "Meus Certificados" do seu perfil.',
    array['certificado', 'conclusão', 'diploma', 'curso']
  ),
  (
    (select id from public.categories where name = 'Conteúdo do Curso' limit 1),
    'Posso baixar as aulas para assistir offline?',
    'Sim! As aulas podem ser baixadas através do aplicativo móvel. No navegador desktop, as aulas são apenas para streaming online.',
    array['download', 'offline', 'baixar', 'aulas', 'vídeo']
  )
on conflict do nothing;

-- ========================================
-- VIEWS ÚTEIS
-- ========================================

-- View para estatísticas de tickets por aluno
create or replace view student_ticket_stats as
select
  s.id as student_id,
  s.full_name,
  s.email,
  count(t.id) as total_tickets,
  count(case when t.status = 'open' then 1 end) as open_tickets,
  count(case when t.status = 'in_progress' then 1 end) as in_progress_tickets,
  count(case when t.status = 'resolved' then 1 end) as resolved_tickets,
  count(case when t.status = 'closed' then 1 end) as closed_tickets,
  avg(extract(epoch from (coalesce(t.resolved_at, now()) - t.created_at)) / 3600) as avg_resolution_time_hours
from public.students s
left join public.tickets t on s.id = t.student_id
group by s.id, s.full_name, s.email;

-- View para tickets com informações completas
create or replace view tickets_full as
select
  t.*,
  s.full_name as student_name,
  s.email as student_email,
  c.name as category_name,
  c.icon as category_icon,
  c.color as category_color,
  (select count(*) from public.messages m where m.ticket_id = t.id) as message_count,
  (select max(created_at) from public.messages m where m.ticket_id = t.id) as last_message_at
from public.tickets t
join public.students s on t.student_id = s.id
left join public.categories c on t.category_id = c.id;

-- ========================================
-- COMENTÁRIOS
-- ========================================

comment on table public.students is 'Tabela de alunos/usuários do sistema';
comment on table public.tickets is 'Tabela de tickets/chamados de suporte';
comment on table public.messages is 'Mensagens dos tickets';
comment on table public.chat_sessions is 'Sessões de chat independentes (sem ticket)';
comment on table public.chat_messages is 'Mensagens do chat independente';
comment on table public.categories is 'Categorias de suporte';
comment on table public.ai_knowledge_base is 'Base de conhecimento para respostas da IA';
comment on table public.ticket_history is 'Histórico de alterações dos tickets';
