import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, User, Building2, Phone, Mail, MapPin, FileText,
  Wrench, FolderKanban, CreditCard, Plus, Edit2
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import type { Client, Repair, Project, Payment } from '../types/database'
import { cn, formatCurrency, formatDate } from '../lib/utils'

const relationshipLabels: Record<string, string> = {
  puntual: 'Puntual',
  recurrente: 'Recurrente',
  contrato: 'Contrato',
}

const relationshipColors: Record<string, string> = {
  puntual: 'bg-slate-500/20 text-slate-300',
  recurrente: 'bg-blue-500/20 text-blue-400',
  contrato: 'bg-emerald-500/20 text-emerald-400',
}

const repairStatus: Record<string, string> = {
  received: 'Recibido',
  diagnosing: 'Diagnosticando',
  waiting_parts: 'Esperando piezas',
  in_progress: 'En progreso',
  ready: 'Listo',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
}

const projectStatus: Record<string, string> = {
  idea: 'Idea',
  quoted: 'Presupuestado',
  in_progress: 'En progreso',
  review: 'Revisión',
  completed: 'Completado',
  cancelled: 'Cancelado',
}

const paymentStatus: Record<string, string> = {
  pending: 'Pendiente',
  paid: 'Pagado',
  partial: 'Parcial',
  cancelled: 'Cancelado',
}

export default function ClientDetail() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [client, setClient] = useState<Client | null>(null)
  const [repairs, setRepairs] = useState<Repair[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user || !id) return

    async function load() {
      const [clientRes, repairsRes, projectsRes, paymentsRes] = await Promise.all([
        supabase.from('clients').select('*').eq('id', id).eq('user_id', user!.id).single(),
        supabase.from('repairs').select('*').eq('client_id', id).eq('user_id', user!.id).order('created_at', { ascending: false }),
        supabase.from('projects').select('*').eq('client_id', id).eq('user_id', user!.id).order('created_at', { ascending: false }),
        supabase.from('payments').select('*').eq('client_id', id).eq('user_id', user!.id).order('created_at', { ascending: false }),
      ])

      if (clientRes.data) setClient(clientRes.data)
      setRepairs(repairsRes.data || [])
      setProjects(projectsRes.data || [])
      setPayments(paymentsRes.data || [])
      setLoading(false)
    }

    load()
  }, [user, id])

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="h-8 w-48 bg-slate-800 rounded animate-pulse" />
        <div className="h-40 bg-slate-800/50 rounded-xl animate-pulse" />
      </div>
    )
  }

  if (!client) {
    return (
      <div className="text-center py-16 text-slate-500">
        <p>Cliente no encontrado</p>
        <Link to="/clientes" className="text-blue-400 mt-2 inline-block">Volver a clientes</Link>
      </div>
    )
  }

  const pendingAmount = payments
    .filter((p) => p.status === 'pending' || p.status === 'partial')
    .reduce((s, p) => s + p.amount, 0)

  const openRepairs = repairs.filter((r) => !['delivered', 'cancelled'].includes(r.status)).length
  const activeProjects = projects.filter((p) => ['quoted', 'in_progress', 'review'].includes(p.status)).length

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <button
          onClick={() => navigate('/clientes')}
          className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition mt-0.5"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-2xl font-bold text-white truncate">{client.name}</h2>
            <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', relationshipColors[client.relationship || 'puntual'])}>
              {relationshipLabels[client.relationship || 'puntual']}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-700 text-slate-300">
              {client.type === 'business' ? 'Empresa' : 'Persona'}
            </span>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-400 mt-1.5">
            {client.phone && (
              <span className="inline-flex items-center gap-1.5">
                <Phone size={14} /> {client.phone}
              </span>
            )}
            {client.email && (
              <span className="inline-flex items-center gap-1.5">
                <Mail size={14} /> {client.email}
              </span>
            )}
            {client.address && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={14} /> {client.address}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Stats rápidas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <p className="text-xs text-slate-500">Reparaciones abiertas</p>
          <p className="text-xl font-bold text-amber-400 mt-0.5">{openRepairs}</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <p className="text-xs text-slate-500">Proyectos activos</p>
          <p className="text-xl font-bold text-violet-400 mt-0.5">{activeProjects}</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <p className="text-xs text-slate-500">Por cobrar</p>
          <p className="text-xl font-bold text-amber-400 mt-0.5">{formatCurrency(pendingAmount)}</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <p className="text-xs text-slate-500">Total trabajos</p>
          <p className="text-xl font-bold text-white mt-0.5">{repairs.length + projects.length}</p>
        </div>
      </div>

      {/* Acciones rápidas */}
      <div className="flex flex-wrap gap-2">
        <Link
          to={`/reparaciones?client=${client.id}`}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/15 text-amber-400 text-sm font-medium hover:bg-amber-500/25 transition"
        >
          <Plus size={16} /> Nueva reparación
        </Link>
        <Link
          to={`/proyectos?client=${client.id}`}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-violet-500/15 text-violet-400 text-sm font-medium hover:bg-violet-500/25 transition"
        >
          <Plus size={16} /> Nuevo proyecto
        </Link>
        <Link
          to={`/pagos?client=${client.id}`}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-green-500/15 text-green-400 text-sm font-medium hover:bg-green-500/25 transition"
        >
          <Plus size={16} /> Registrar pago
        </Link>
      </div>

      {/* Notas */}
      {client.notes && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
            <FileText size={16} /> Notas
          </div>
          <p className="text-sm text-slate-400 whitespace-pre-wrap">{client.notes}</p>
        </div>
      )}

      {/* Historial de reparaciones */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <Wrench size={18} className="text-amber-400" /> Reparaciones
          </h3>
          <span className="text-xs text-slate-500">{repairs.length}</span>
        </div>
        {repairs.length === 0 ? (
          <p className="text-sm text-slate-500 py-3">Sin reparaciones registradas</p>
        ) : (
          <div className="space-y-2">
            {repairs.map((r) => (
              <div key={r.id} className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-white text-sm">{r.equipment}</p>
                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{r.problem}</p>
                    <div className="flex gap-2 mt-1.5 text-xs text-slate-500">
                      <span>{formatDate(r.received_at)}</span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-800">{repairStatus[r.status]}</span>
                      {r.final_cost != null && <span>{formatCurrency(r.final_cost)}</span>}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Historial de proyectos */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <FolderKanban size={18} className="text-violet-400" /> Proyectos
          </h3>
          <span className="text-xs text-slate-500">{projects.length}</span>
        </div>
        {projects.length === 0 ? (
          <p className="text-sm text-slate-500 py-3">Sin proyectos registrados</p>
        ) : (
          <div className="space-y-2">
            {projects.map((p) => (
              <div key={p.id} className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5">
                <p className="font-medium text-white text-sm">{p.title}</p>
                <div className="flex gap-2 mt-1.5 text-xs text-slate-500">
                  <span className="px-1.5 py-0.5 rounded bg-slate-800">{projectStatus[p.status]}</span>
                  {p.budget != null && <span>{formatCurrency(p.budget)}</span>}
                  {p.deadline && <span>Entrega: {formatDate(p.deadline)}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Historial de pagos */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <CreditCard size={18} className="text-green-400" /> Pagos
          </h3>
          <span className="text-xs text-slate-500">{payments.length}</span>
        </div>
        {payments.length === 0 ? (
          <p className="text-sm text-slate-500 py-3">Sin pagos registrados</p>
        ) : (
          <div className="space-y-2">
            {payments.map((p) => (
              <div key={p.id} className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
                <div>
                  <p className="font-medium text-white text-sm">{formatCurrency(p.amount)}</p>
                  <div className="flex gap-2 mt-1 text-xs text-slate-500">
                    <span>{formatDate(p.created_at)}</span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-800">{paymentStatus[p.status]}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
