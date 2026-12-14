import { useAuth } from '../contexts/AuthContext'
import { User, Shield, Smartphone, Database, ExternalLink } from 'lucide-react'

export default function Settings() {
  const { user, signOut } = useAuth()

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-white">Configuración</h2>
        <p className="text-slate-400 text-sm mt-1">Cuenta y preferencias</p>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-blue-500/20 text-blue-400">
            <User size={20} />
          </div>
          <div>
            <p className="font-medium text-white">Cuenta</p>
            <p className="text-sm text-slate-400">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={() => signOut()}
          className="w-full py-2.5 border border-red-500/40 text-red-400 hover:bg-red-500/10 rounded-lg text-sm font-medium transition"
        >
          Cerrar sesión
        </button>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-green-500/20 text-green-400">
            <Shield size={20} />
          </div>
          <div>
            <p className="font-medium text-white">Seguridad</p>
            <p className="text-sm text-slate-400">Autenticación de Supabase + Turnstile (captcha)</p>
          </div>
        </div>
        <ul className="text-sm text-slate-400 space-y-1.5 pl-1">
          <li>• Sesión persistente y tokens renovados automáticamente</li>
          <li>• Row Level Security (RLS) en todas las tablas</li>
          <li>• Captcha en login/registro (configurar site key)</li>
        </ul>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-violet-500/20 text-violet-400">
            <Smartphone size={20} />
          </div>
          <div>
            <p className="font-medium text-white">PWA</p>
            <p className="text-sm text-slate-400">Instalable en móvil y escritorio</p>
          </div>
        </div>
        <p className="text-sm text-slate-400">
          En el navegador del teléfono o PC: menú → "Agregar a pantalla de inicio" o "Instalar aplicación".
        </p>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-amber-500/20 text-amber-400">
            <Database size={20} />
          </div>
          <div>
            <p className="font-medium text-white">Backend</p>
            <p className="text-sm text-slate-400">Supabase (free tier)</p>
          </div>
        </div>
        <p className="text-sm text-slate-400">
          Creá un proyecto en{' '}
          <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-blue-400 inline-flex items-center gap-1">
            supabase.com <ExternalLink size={12} />
          </a>
          , ejecutá el SQL de esquema y configurá las variables de entorno.
        </p>
      </div>
    </div>
  )
}
