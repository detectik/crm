import { useEffect, useState } from 'react'
import { Plus, Search, Lightbulb, X, Edit2, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import type { Idea } from '../types/database'
import { cn } from '../lib/utils'

const statusLabels: Record<string, string> = {
  inbox: 'Bandeja',
  exploring: 'Explorando',
  planned: 'Planificada',
  in_progress: 'En curso',
  done: 'Hecha',
  archived: 'Archivada',
}

const emptyForm = {
  title: '',
  description: '',
  category: '',
  status: 'inbox' as Idea['status'],
  priority: 'normal' as Idea['priority'],
}

export default function Ideas() {
  const { user } = useAuth()
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Idea | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    if (!user) return
    const { data } = await supabase
      .from('ideas')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setIdeas(data || [])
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

  const openEdit = (i: Idea) => {
    setEditing(i)
    setForm({
      title: i.title,
      description: i.description || '',
      category: i.category || '',
      status: i.status,
      priority: i.priority,
    })
    setModal(true)
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setSaving(true)

    const payload = {
      title: form.title,
      description: form.description || null,
      category: form.category || null,
      status: form.status,
      priority: form.priority,
      user_id: user.id,
      updated_at: new Date().toISOString(),
    }

    if (editing) {
      await supabase.from('ideas').update(payload).eq('id', editing.id)
    } else {
      await supabase.from('ideas').insert(payload)
    }

    setSaving(false)
    setModal(false)
    load()
  }

  const remove = async (id: string) => {
    if (!confirm('¿Eliminar esta idea?')) return
    await supabase.from('ideas').delete().eq('id', id)
    load()
  }

  const filtered = ideas.filter(
    (i) =>
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      (i.description || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-white">Ideas</h2>
          <p className="text-slate-400 text-sm">{ideas.length} registradas</p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition"
        >
          <Plus size={18} />
          Nueva idea
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar ideas..."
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
          <Lightbulb size={40} className="mx-auto mb-3 opacity-40" />
          <p>No hay ideas{search ? ' con ese filtro' : ''}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((i) => (
            <div
              key={i.id}
              className="flex items-center gap-3 bg-slate-900/60 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition"
            >
              <div className="p-2 rounded-lg bg-yellow-500/20 text-yellow-400">
                <Lightbulb size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-white truncate">{i.title}</p>
                <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                  <span className="px-1.5 py-0.5 rounded bg-slate-800">{statusLabels[i.status]}</span>
                  {i.category && <span>{i.category}</span>}
                  {i.priority === 'high' && <span className="text-amber-400">Alta prioridad</span>}
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(i)} className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-blue-400">
                  <Edit2 size={16} />
                </button>
                <button onClick={() => remove(i.id)} className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-red-400">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60">
          <div className="w-full sm:max-w-md bg-slate-900 border border-slate-800 rounded-t-2xl sm:rounded-2xl max-h-[90vh] overflow-auto">
            <div className="flex items-center justify-between p-4 border-b border-slate-800 sticky top-0 bg-slate-900">
              <h3 className="font-semibold text-white">{editing ? 'Editar idea' : 'Nueva idea'}</h3>
              <button onClick={() => setModal(false)} className="p-1 text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={save} className="p-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Título *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Descripción</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500 resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Categoría</label>
                  <input
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="Ej: App, Automatización"
                    className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Prioridad</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as Idea['priority'] })}
                    className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500"
                  >
                    <option value="low">Baja</option>
                    <option value="normal">Normal</option>
                    <option value="high">Alta</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Estado</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as Idea['status'] })}
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500"
                >
                  {Object.entries(statusLabels).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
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
