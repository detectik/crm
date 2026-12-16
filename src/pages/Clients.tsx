import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, User, Building2, Phone, Mail, Trash2, Edit2, X, ChevronRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import type { Client } from '../types/database'
import { cn } from '../lib/utils'

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  document: '',
  address: '',
  notes: '',
  type: 'individual' as 'individual' | 'business',
  relationship: 'puntual' as 'puntual' | 'recurrente' | 'contrato',
}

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

export default function Clients() {
  const { user } = useAuth()
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Client | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    if (!user) return
    const { data } = await supabase
      .from('clients')
      .select('*')
      .eq('user_id', user.id)
      .order('name')
    setClients(data || [])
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

  const openEdit = (c: Client, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setEditing(c)
    setForm({
      name: c.name,
      email: c.email || '',
      phone: c.phone || '',
      document: c.document || '',
      address: c.address || '',
      notes: c.notes || '',
      type: c.type,
      relationship: c.relationship || 'puntual',
    })
    setModal(true)
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setSaving(true)

    const payload = {
      name: form.name,
      email: form.email || null,
      phone: form.phone || null,
      document: form.document || null,
      address: form.address || null,
      notes: form.notes || null,
      type: form.type,
      relationship: form.relationship,
      user_id: user.id,
      updated_at: new Date().toISOString(),
    }

    if (editing) {
      await supabase.from('clients').update(payload).eq('id', editing.id)
    } else {
      await supabase.from('clients').insert(payload)
    }

    setSaving(false)
    setModal(false)
    load()
  }

  const remove = async (id: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!confirm('¿Eliminar este cliente y todo su historial asociado?')) return
    await supabase.from('clients').delete().eq('id', id)
    load()
  }

  const filtered = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.email || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.phone || '').includes(search)
  )

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-white">Clientes</h2>
          <p className="text-slate-400 text-sm">{clients.length} registrados</p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition"
        >
          <Plus size={18} />
          Nuevo cliente
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre, email o teléfono..."
          className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:border-blue-500 outline-none"
        />
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-xl bg-slate-800/50 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          <User size={40} className="mx-auto mb-3 opacity-40" />
          <p>No hay clientes{search ? ' con ese filtro' : ''}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((c) => (
            <Link
              key={c.id}
              to={`/clientes/${c.id}`}
              className="flex items-center gap-3 bg-slate-900/60 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition group"
            >
              <div
                className={cn(
                  'p-2 rounded-lg',
                  c.type === 'business' ? 'bg-violet-500/20 text-violet-400' : 'bg-blue-500/20 text-blue-400'
                )}
              >
                {c.type === 'business' ? <Building2 size={18} /> : <User size={18} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-medium text-white truncate">{c.name}</p>
                  <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full font-medium', relationshipColors[c.relationship || 'puntual'])}>
                    {relationshipLabels[c.relationship || 'puntual']}
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                  {c.phone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone size={12} /> {c.phone}
                    </span>
                  )}
                  {c.email && (
                    <span className="inline-flex items-center gap-1 truncate">
                      <Mail size={12} /> {c.email}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => openEdit(c, e)}
                  className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-blue-400 transition opacity-0 group-hover:opacity-100"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={(e) => remove(c.id, e)}
                  className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-red-400 transition opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={16} />
                </button>
                <ChevronRight size={18} className="text-slate-600 group-hover:text-slate-400" />
              </div>
            </Link>
          ))}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60">
          <div className="w-full sm:max-w-md bg-slate-900 border border-slate-800 rounded-t-2xl sm:rounded-2xl max-h-[90vh] overflow-auto">
            <div className="flex items-center justify-between p-4 border-b border-slate-800 sticky top-0 bg-slate-900">
              <h3 className="font-semibold text-white">{editing ? 'Editar cliente' : 'Nuevo cliente'}</h3>
              <button onClick={() => setModal(false)} className="p-1 text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={save} className="p-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Tipo</label>
                <div className="flex gap-2">
                  {(['individual', 'business'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setForm({ ...form, type: t })}
                      className={cn(
                        'flex-1 py-2 rounded-lg text-sm font-medium border transition',
                        form.type === t
                          ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                          : 'border-slate-700 text-slate-400 hover:border-slate-600'
                      )}
                    >
                      {t === 'individual' ? 'Persona' : 'Empresa'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Relación comercial</label>
                <div className="flex gap-2">
                  {(['puntual', 'recurrente', 'contrato'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setForm({ ...form, relationship: r })}
                      className={cn(
                        'flex-1 py-2 rounded-lg text-sm font-medium border transition',
                        form.relationship === r
                          ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                          : 'border-slate-700 text-slate-400 hover:border-slate-600'
                      )}
                    >
                      {relationshipLabels[r]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Nombre *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Teléfono</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Documento</label>
                  <input
                    value={form.document}
                    onChange={(e) => setForm({ ...form, document: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Dirección</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500"
                />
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
