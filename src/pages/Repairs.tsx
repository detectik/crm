import { useEffect, useState } from 'react'
import { Plus, Search, Wrench, X, Edit2, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import type { Repair, Client } from '../types/database'
import { cn, formatCurrency, formatDate } from '../lib/utils';



const statusLabels: Record<string, string> = {
  received: 'Recibido',
  diagnosing: 'Diagnosticando',
  waiting_parts: 'Esperando piezas',
  in_progress: 'En progreso',
  ready: 'Listo',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
}

const statusColors: Record<string, string> = {
  received: 'bg-slate-500/20 text-slate-300',
  diagnosing: 'bg-blue-500/20 text-blue-400',
  waiting_parts: 'bg-amber-500/20 text-amber-400',
  in_progress: 'bg-violet-500/20 text-violet-400',
  ready: 'bg-green-500/20 text-green-400',
  delivered: 'bg-emerald-500/20 text-emerald-400',
  cancelled: 'bg-red-500/20 text-red-400',
}

const emptyForm = {
  client_id: '',
  equipment: '',
  brand: '',
  model: '',
  serial: '',
  problem: '',
  diagnosis: '',
  status: 'received' as Repair['status'],
  priority: 'normal' as Repair['priority'],
  estimated_cost: '',
  final_cost: '',
  notes: '',
}

export default function Repairs() {
  const { user } = useAuth()
  const [repairs, setRepairs] = useState<(Repair & { clients?: { name: string } })[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Repair | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    if (!user) return
    const [repRes, cliRes] = await Promise.all([
      supabase
        .from('repairs')
        .select('*, clients(name)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
      supabase.from('clients').select('*').eq('user_id', user.id).order('name'),
    ])
    setRepairs(repRes.data || [])
    setClients(cliRes.data || [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [user])

  const openNew = () => {
    setEditing(null)
    setForm(emptyForm)
    setModal(true)
  }

  const openEdit = (r: Repair) => {
    setEditing(r)
    setForm({
      client_id: r.client_id,
      equipment: r.equipment,
      brand: r.brand || '',
      model: r.model || '',
      serial: r.serial || '',
      problem: r.problem,
      diagnosis: r.diagnosis || '',
      status: r.status,
      priority: r.priority,
      estimated_cost: r.estimated_cost?.toString() || '',
      final_cost: r.final_cost?.toString() || '',
      notes: r.notes || '',
    })
    setModal(true)
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setSaving(true)

    const payload = {
      client_id: form.client_id,
      equipment: form.equipment,
      brand: form.brand || null,
      model: form.model || null,
      serial: form.serial || null,
      problem: form.problem,
      diagnosis: form.diagnosis || null,
      status: form.status,
      priority: form.priority,
      estimated_cost: form.estimated_cost ? Number(form.estimated_cost) : null,
      final_cost: form.final_cost ? Number(form.final_cost) : null,
      notes: form.notes || null,
      user_id: user.id,
      updated_at: new Date().toISOString(),
      delivered_at: form.status === 'delivered' ? new Date().toISOString() : null,
    }

    if (editing) {
      await supabase.from('repairs').update(payload).eq('id', editing.id)
    } else {
      await supabase.from('repairs').insert({ ...payload, received_at: new Date().toISOString() })
    }

    setSaving(false)
    setModal(false)
    load()
  }

  const remove = async (id: string) => {
    if (!confirm('¿Eliminar esta reparación?')) return
    await supabase.from('repairs').delete().eq('id', id)
    load()
  }

  const filtered = repairs.filter(
    (r) =>
      r.equipment.toLowerCase().includes(search.toLowerCase()) ||
      r.problem.toLowerCase().includes(search.toLowerCase()) ||
      (r.clients?.name || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-white">Reparaciones</h2>
          <p className="text-slate-400 text-sm">{repairs.length} total co</p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition"
        >
          <Plus size={18} />
          Nueva reparación
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar equipo, problema o cliente..."
          className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:border-blue-500 outline-none"
        />
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-slate-800/50 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          <Wrench size={40} className="mx-auto mb-3 opacity-40" />
          <p>No hay reparaciones{search ? ' con ese filtro' : ''}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((r) => (
            <div
              key={r.id}
              className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-white">{r.equipment}</p>
                    <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-medium', statusColors[r.status])}>
                      {statusLabels[r.status]}
                    </span>
                  </div>
                  <p className="text-sm text-slate-400 mt-0.5 truncate">{r.problem}</p>
                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-500 mt-1.5">
                    <span>{r.clients?.name || 'Sin cliente'}</span>
                    <span>{formatDate(r.received_at)}</span>
                    {r.estimated_cost != null && <span>Est: {formatCurrency(r.estimated_cost)}</span>}
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => openEdit(r)} className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-blue-400">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => remove(r.id)} className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-red-400">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60">
          <div className="w-full sm:max-w-lg bg-slate-900 border border-slate-800 rounded-t-2xl sm:rounded-2xl max-h-[90vh] overflow-auto">
            <div className="flex items-center justify-between p-4 border-b border-slate-800 sticky top-0 bg-slate-900">
              <h3 className="font-semibold text-white">{editing ? 'Editar reparación' : 'Nueva reparación'}</h3>
              <button onClick={() => setModal(false)} className="p-1 text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={save} className="p-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Cliente *</label>
                <select
                  required
                  value={form.client_id}
                  onChange={(e) => setForm({ ...form, client_id: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500"
                >
                  <option value="">Seleccionar...</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Equipo *</label>
                <input
                  required
                  value={form.equipment}
                  onChange={(e) => setForm({ ...form, equipment: e.target.value })}
                  placeholder="Ej: Notebook, PC, Impresora..."
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Marca</label>
                  <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Modelo</label>
                  <input value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Serie</label>
                  <input value={form.serial} onChange={(e) => setForm({ ...form, serial: e.target.value })} className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Problema *</label>
                <textarea
                  required
                  value={form.problem}
                  onChange={(e) => setForm({ ...form, problem: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500 resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Diagnóstico</label>
                <textarea
                  value={form.diagnosis}
                  onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500 resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Estado</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as Repair['status'] })}
                    className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500"
                  >
                    {Object.entries(statusLabels).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Prioridad</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as Repair['priority'] })}
                    className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500"
                  >
                    <option value="low">Baja</option>
                    <option value="normal">Normal</option>
                    <option value="high">Alta</option>
                    <option value="urgent">Urgente</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Costo estimado</label>
                  <input
                    type="number"
                    value={form.estimated_cost}
                    onChange={(e) => setForm({ ...form, estimated_cost: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Costo final</label>
                  <input
                    type="number"
                    value={form.final_cost}
                    onChange={(e) => setForm({ ...form, final_cost: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Notas</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500 resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium rounded-lg transition"
              >
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
