import { useEffect, useState } from 'react'
import { Plus, Search, CreditCard, X, Edit2, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import type { Payment, Client } from '../types/database'
import { cn, formatCurrency, formatDate } from '../lib/utils';



const methodLabels: Record<string, string> = {
  cash: 'Efectivo',
  transfer: 'Transferencia',
  mercadopago: 'Mercado Pago',
  other: 'Otro',
}

const statusLabels: Record<string, string> = {
  pending: 'Pendiente',
  paid: 'Pagado',
  partial: 'Parcial',
  cancelled: 'Cancelado',
}

const statusColors: Record<string, string> = {
  pending: 'bg-amber-500/20 text-amber-400',
  paid: 'bg-green-500/20 text-green-400',
  partial: 'bg-blue-500/20 text-blue-400',
  cancelled: 'bg-red-500/20 text-red-400',
}

const emptyForm = {
  client_id: '',
  amount: '',
  method: 'transfer' as Payment['method'],
  status: 'pending' as Payment['status'],
  notes: '',
  reference: '',
  paid_at: '',
}

export default function Payments() {
  const { user } = useAuth()
  const [payments, setPayments] = useState<(Payment & { clients?: { name: string } })[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Payment | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    if (!user) return
    const [payRes, cliRes] = await Promise.all([
      supabase
        .from('payments')
        .select('*, clients(name)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
      supabase.from('clients').select('*').eq('user_id', user.id).order('name'),
    ])
    setPayments(payRes.data || [])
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

  const openEdit = (p: Payment) => {
    setEditing(p)
    setForm({
      client_id: p.client_id,
      amount: p.amount.toString(),
      method: p.method,
      status: p.status,
      notes: p.notes || '',
      reference: p.reference || '',
      paid_at: p.paid_at ? p.paid_at.slice(0, 10) : '',
    })
    setModal(true)
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setSaving(true)

    const payload = {
      client_id: form.client_id,
      amount: Number(form.amount),
      method: form.method,
      status: form.status,
      notes: form.notes || null,
      reference: form.reference || null,
      paid_at: form.status === 'paid' ? (form.paid_at || new Date().toISOString()) : null,
      user_id: user.id,
      updated_at: new Date().toISOString(),
    }

    if (editing) {
      await supabase.from('payments').update(payload).eq('id', editing.id)
    } else {
      await supabase.from('payments').insert(payload)
    }

    setSaving(false)
    setModal(false)
    load()
  }

  const remove = async (id: string) => {
    if (!confirm('¿Eliminar este pago?')) return
    await supabase.from('payments').delete().eq('id', id)
    load()
  }

  const filtered = payments.filter(
    (p) =>
      (p.clients?.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.reference || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.notes || '').toLowerCase().includes(search.toLowerCase())
  )

  const totalPending = payments
    .filter((p) => p.status === 'pending' || p.status === 'partial')
    .reduce((s, p) => s + p.amount, 0)

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-white">Pagos</h2>
          <p className="text-slate-400 text-sm">
            {payments.length} registros
            {totalPending > 0 && (
              <span className="text-amber-400 ml-2">· {formatCurrency(totalPending)} pendiente</span>
            )}
          </p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition"
        >
          <Plus size={18} />
          Nuevo pago
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por cliente, referencia o notas..."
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
          <CreditCard size={40} className="mx-auto mb-3 opacity-40" />
          <p>No hay pagos{search ? ' con ese filtro' : ''}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-3 bg-slate-900/60 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-medium text-white">{formatCurrency(p.amount)}</p>
                  <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-medium', statusColors[p.status])}>
                    {statusLabels[p.status]}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-700 text-slate-300">
                    {methodLabels[p.method]}
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-500 mt-1">
                  <span>{p.clients?.name || 'Sin cliente'}</span>
                  <span>{formatDate(p.created_at)}</span>
                  {p.reference && <span>Ref: {p.reference}</span>}
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(p)} className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-blue-400">
                  <Edit2 size={16} />
                </button>
                <button onClick={() => remove(p.id)} className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-red-400">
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
              <h3 className="font-semibold text-white">{editing ? 'Editar pago' : 'Nuevo pago'}</h3>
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
                <label className="block text-xs font-medium text-slate-400 mb-1">Monto *</label>
                <input
                  required
                  type="number"
                  min="0"
                  step="1"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Método</label>
                  <select
                    value={form.method}
                    onChange={(e) => setForm({ ...form, method: e.target.value as Payment['method'] })}
                    className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500"
                  >
                    {Object.entries(methodLabels).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Estado</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as Payment['status'] })}
                    className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-blue-500"
                  >
                    {Object.entries(statusLabels).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Referencia / Comprobante</label>
                <input
                  value={form.reference}
                  onChange={(e) => setForm({ ...form, reference: e.target.value })}
                  placeholder="Nº de transferencia, ID MP, etc."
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
