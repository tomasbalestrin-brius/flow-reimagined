# 🗄️ Configuração do Banco de Dados Supabase

## 📋 Passo a Passo

### 1. Criar Projeto no Supabase

1. Acesse [https://supabase.com](https://supabase.com)
2. Faça login ou crie uma conta
3. Clique em "New Project"
4. Preencha:
   - **Name**: Sistema Suporte IA
   - **Database Password**: (crie uma senha forte)
   - **Region**: escolha a mais próxima
5. Aguarde a criação do projeto (1-2 minutos)

### 2. Executar o Schema

1. No painel do Supabase, vá em **SQL Editor**
2. Clique em **New Query**
3. Copie todo o conteúdo do arquivo `schema.sql`
4. Cole no editor e clique em **Run**
5. Aguarde a execução (deve aparecer "Success")

### 3. Configurar Autenticação

1. Vá em **Authentication** > **Providers**
2. Habilite **Email** provider
3. Configure:
   - ✅ Enable Email provider
   - ✅ Confirm email (opcional, mas recomendado)
   - ✅ Enable Email OTP (One-Time Password)

4. Em **URL Configuration**, adicione:
   - **Site URL**: `http://localhost:5173` (para desenvolvimento)
   - **Redirect URLs**: `http://localhost:5173/**`

### 4. Obter Credenciais

1. Vá em **Settings** > **API**
2. Copie:
   - **Project URL** (anon key)
   - **anon/public key** (API Key)
3. Cole no arquivo `.env` do projeto

### 5. Estrutura do Banco Criada

✅ **Tabelas:**
- `students` - Alunos/Usuários
- `tickets` - Chamados de suporte
- `messages` - Mensagens dos tickets
- `chat_sessions` - Sessões de chat independentes
- `chat_messages` - Mensagens do chat
- `categories` - Categorias de suporte
- `ai_knowledge_base` - Base de conhecimento da IA
- `ticket_history` - Histórico de alterações

✅ **Recursos:**
- Row Level Security (RLS) configurado
- Índices para performance
- Triggers automáticos
- Views para consultas
- Dados iniciais (categorias e conhecimento base)

### 6. Verificar Instalação

Execute no SQL Editor:

```sql
-- Verificar categorias criadas
SELECT * FROM categories;

-- Verificar base de conhecimento
SELECT * FROM ai_knowledge_base;

-- Verificar políticas RLS
SELECT schemaname, tablename, policyname
FROM pg_policies
WHERE schemaname = 'public';
```

## 🔐 Segurança

- ✅ RLS ativado em todas as tabelas
- ✅ Alunos só veem seus próprios dados
- ✅ Políticas de acesso granulares
- ✅ Triggers para auditoria

## 📊 Estatísticas e Views

```sql
-- Ver estatísticas de um aluno
SELECT * FROM student_ticket_stats WHERE student_id = 'UUID_DO_ALUNO';

-- Ver tickets completos
SELECT * FROM tickets_full ORDER BY created_at DESC;
```

## 🚀 Próximos Passos

Após configurar o Supabase:
1. Configure as variáveis de ambiente no projeto
2. Instale o cliente Supabase: `npm install @supabase/supabase-js`
3. Configure a integração com IA (OpenAI ou Gemini)
