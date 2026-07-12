-- ============================================================
-- CRIAR USUÁRIO ADMIN NO SUPABASE
-- Execute no SQL Editor do Supabase
-- ============================================================

-- Opção 1 (recomendada): via Authentication > Users no painel do Supabase
-- Clique em "Add user" → preencha e-mail e senha → confirme o e-mail manualmente

-- Opção 2: via SQL (substitua os valores abaixo)
-- ATENÇÃO: a senha deve ser forte (mín. 6 caracteres)

/*
INSERT INTO auth.users (
  id,
  instance_id,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  role,
  aud
)
VALUES (
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000',
  'admin@juniorstore.com',          -- ← troque pelo seu e-mail
  crypt('SuaSenhaForte123!', gen_salt('bf')),  -- ← troque pela sua senha
  NOW(),
  '{"provider":"email","providers":["email"]}',
  '{"role":"admin"}',
  NOW(),
  NOW(),
  'authenticated',
  'authenticated'
);
*/

-- ============================================================
-- VERIFICAR USUÁRIO CRIADO
-- ============================================================
SELECT id, email, email_confirmed_at, raw_user_meta_data, created_at
FROM auth.users
ORDER BY created_at DESC
LIMIT 5;
