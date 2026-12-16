-- Migración v2 - Mejoras contextuales para CRM de técnico/emprendedor TI
-- Ejecutar en SQL Editor de Supabase

-- 1. Nuevos campos en clients
ALTER TABLE public.clients
  ADD COLUMN IF NOT EXISTS relationship text NOT NULL DEFAULT 'puntual'
    CHECK (relationship IN ('puntual', 'recurrente', 'contrato')),
  ADD COLUMN IF NOT EXISTS last_contact_at timestamptz;

-- 2. Ampliar tipos de proyecto (redes + soporte)
ALTER TABLE public.projects
  DROP CONSTRAINT IF EXISTS projects_type_check;

ALTER TABLE public.projects
  ADD CONSTRAINT projects_type_check
  CHECK (type IN ('website', 'app', 'pwa', 'automation', 'network', 'support', 'other'));

-- 3. Comentario
COMMENT ON COLUMN public.clients.relationship IS 'Tipo de relación comercial: puntual, recurrente o contrato';
COMMENT ON COLUMN public.clients.last_contact_at IS 'Última interacción registrada con el cliente';
