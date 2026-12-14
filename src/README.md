# IT CRM — PWA para Técnicos Informáticos

CRM centralizado, responsive y con login seguro para gestionar:

- Clientes (personas y empresas)
- Reparaciones (PC, notebooks, impresoras, software…)
- Proyectos (webs, apps, PWAs, automatizaciones)
- Ideas
- Pagos (efectivo, transferencia, Mercado Pago)

## Stack

- React + TypeScript + Vite
- Tailwind CSS 4
- Supabase (Auth + Postgres + RLS)
- Cloudflare Turnstile (captcha)
- PWA (instalable)

Hosting recomendado: **Cloudflare Pages** (gratis) o GitHub Pages / Vercel / Netlify.

## Setup rápido (5–10 min)

### 1. Supabase

1. Creá un proyecto gratis en [supabase.com](https://supabase.com)
2. En **SQL Editor** pegá y ejecutá todo el contenido de `supabase-schema.sql`
3. En **Project Settings → API** copiá:
   - Project URL → `VITE_SUPABASE_URL`
   - anon public key → `VITE_SUPABASE_ANON_KEY`

### 2. Turnstile (captcha — opcional pero recomendado)

1. [dash.cloudflare.com](https://dash.cloudflare.com) → Turnstile → Add site
2. Domain: tu dominio (o `localhost` para desarrollo)
3. Copiá el Site Key → `VITE_TURNSTILE_SITE_KEY`

### 3. Local

```bash
cd it-crm
cp .env.example .env
# Editá .env con tus claves
npm install
npm run dev
```

Abrí http://localhost:5173 y registrate.

### 4. Deploy en Cloudflare Pages (gratis)

1. Subí el repo a GitHub
2. Cloudflare Dashboard → Pages → Create project → Connect to Git
3. Build settings:
   - Framework preset: Vite
   - Build command: `npm run build`
   - Build output directory: `dist`
4. Environment variables: agregá las 3 variables `VITE_*`
5. Deploy

Tu app quedará en `https://tu-proyecto.pages.dev` (subdominio gratis).

Luego podés conectar un dominio propio cuando quieras.

## Uso diario

- **Panel**: resumen + pagos pendientes
- **Clientes / Reparaciones / Proyectos / Ideas / Pagos**: CRUD completo, búsqueda, filtros por estado
- En móvil: menú inferior + menú hamburguesa. Se instala como app.

## Seguridad

- Auth de Supabase (email/password)
- RLS: cada usuario solo ve sus datos
- Turnstile en login/registro
- HTTPS automático en Cloudflare

## Próximas mejoras posibles

- Fotos de equipos en reparaciones (Supabase Storage)
- Exportar reportes PDF
- Recordatorios por WhatsApp / email
- Integración real con Mercado Pago (webhooks)
- Multi-usuario / técnicos del taller

---

Hecho para uso personal / profesional de un técnico IT.
