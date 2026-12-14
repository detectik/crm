import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, Wrench, FolderKanban, CreditCard, Lightbulb, ArrowRight, AlertCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { formatCurrency } from '../lib/utils'

interface Stats {
  clients: number
  openRepairs: number
  activeProjects: number
  pendingPayments: number
  pendingAmount: number
  ideas: number
}

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<Stats>({
    clients: 0,
    openRepairs: 0,
    activeProjects: 0,
    pendingPayments: 0,
    pendingAmount: 0,
    ideas: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return

    async function load() {
      const uid = user!.id

      const [clientsRes, repairsRes, projectsRes, paymentsRes, ideasRes] = await Promise.all([
        supabase.from('clients').select('id', { count: 'exact', head: true }).eq('user_id', uid),
        supabase
          .from('repairs')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', uid)
          .not('status', 'in', '("delivered","cancelled")'),
        supabase
          .from('projects')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', uid)
          .in('status', ['quoted', 'in_progress', 'review']),
        supabase
          .from('payments')
          .select('amount')
          .eq('user_id', uid)
          .in('status', ['pending', 'partial']),
        supabase
          .from('ideas')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', uid)
          .neq('status', 'archived'),
      ])

      const pendingAmount = (paymentsRes.data || []).reduce((s, p) => s + (p.amount || 0), 0)

      setStats({
        clients: clientsRes.count || 0,
        openRepairs: repairsRes.count || 0,
        activeProjects: projectsRes.count || 0,
        pendingPayments: paymentsRes.data?.length || 0,
        pendingAmount,
        ideas: ideasRes.count || 0,
      })
      setLoading(false)
    }

    load()
  }, [user])

  const cards = [
    { label: 'Clientes', value: stats.clients, icon: Users, to: '/clientes', color: 'text-blue-400' },
    { label: 'Reparaciones abiertas', value: stats.openRepairs, icon: Wrench, to: '/reparaciones', color: 'text-amber-400' },
    { label: 'Proyectos activos', value: stats.activeProjects, icon: FolderKanban, to: '/proyectos', color: 'text-violet-400' },
    { label: 'Ideas', value: stats.ideas, icon: Lightbulb, to: '/ideas', color: 'text-yellow-400' },
  ]

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-white">Panel</h2>
        <p className="text-slate-400 text-sm mt-1">Resumen de tu actividad</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-xl bg-slate-800/50 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {cards.map((c) => (
              <Link
                key={c.to}
                to={c.to}
                className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition group"
              >
                <div className="flex items-center justify-between mb-3">
                  <c.icon className={c.color} size={20} />
                  <ArrowRight size={16} className="text-slate-600 group-hover:text-slate-400 transition" />
                </div>
                <p className="text-2xl font-bold text-white">{c.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{c.label}</p>
              </Link>
            ))}
          </div>

          {stats.pendingPayments > 0 && (
            <Link
              to="/pagos"
              className="flex items-center gap-4 bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 hover:bg-amber-500/15 transition"
            >
              <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
                <AlertCircle size={22} />
              </div>
              <div className="flex-1">
                <p className="font-medium text-amber-200">
                  {stats.pendingPayments} pago{stats.pendingPayments > 1 ? 's' : ''} pendiente{stats.pendingPayments > 1 ? 's' : ''}
                </p>
                <p className="text-sm text-amber-400/80">
                  Total: {formatCurrency(stats.pendingAmount)}
                </p>
              </div>
              <CreditCard className="text-amber-400/60" size={20} />
            </Link>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
              <h3 className="font-semibold text-white mb-3">Acciones rápidas</h3>
              <div className="space-y-2">
                <Link
                  to="/reparaciones"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-slate-800/50 hover:bg-slate-800 text-sm text-slate-300 transition"
                >
                  <Wrench size={16} className="text-amber-400" />
                  Nueva reparación
                </Link>
                <Link
                  to="/clientes"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-slate-800/50 hover:bg-slate-800 text-sm text-slate-300 transition"
                >
                  <Users size={16} className="text-blue-400" />
                  Nuevo cliente
                </Link>
                <Link
                  to="/proyectos"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-slate-800/50 hover:bg-slate-800 text-sm text-slate-300 transition"
                >
                  <FolderKanban size={16} className="text-violet-400" />
                  Nuevo proyecto
                </Link>
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
              <h3 className="font-semibold text-white mb-3">Estado del sistema</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  Autenticación activa
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  Base de datos conectada
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  PWA lista para instalar
                </li>
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
