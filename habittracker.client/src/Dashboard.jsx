import React from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import EntryModal from './EntryModal'

const API_URL = 'http://localhost:5154/api'
const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })
const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` })
const localDate = (d) => d.toLocaleDateString('en-CA') // yyyy-MM-dd in the user's own timezone

export default function Dashboard() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const [user, setUser] = React.useState(null)
  const [categories, setCategories] = React.useState([])
  const [data, setData] = React.useState({ items: [], total: 0, page: 1, pageSize: 20, totalAmount: 0 })
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [entriesLoading, setEntriesLoading] = React.useState(false)
  const [entriesError, setEntriesError] = React.useState("")
  const [modal, setModal] = React.useState(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  // ---- filters: the URL is the source of truth ----
  const now = new Date()
  const defaults = {
    from: localDate(new Date(now.getFullYear(), now.getMonth(), 1)),
    to: localDate(now),
    sortBy: 'date',
    sortDir: 'desc',
    page: '1',
    pageSize: '20',
  }
  const params = { ...defaults, ...Object.fromEntries(searchParams) }
  const queryString = new URLSearchParams(params).toString()

  const [searchText, setSearchText] = React.useState(params.search ?? '')

  const update = (changes, options) => {
    const next = { ...params, page: '1', ...changes }   // any filter change goes back to page 1
    const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== '' && v != null))
    setSearchParams(clean, options)
  }

  const toggleSort = (col) =>
    update({ sortBy: col, sortDir: params.sortBy === col && params.sortDir === 'asc' ? 'desc' : 'asc' })

  const sortHeader = (col, label, right = false) => (
    <th className={`px-4 py-3 font-medium ${right ? 'text-right' : ''}`}>
      <button onClick={() => toggleSort(col)} className="hover:text-gray-900">
        {label} {params.sortBy === col ? (params.sortDir === 'asc' ? '▲' : '▼') : ''}
      </button>
    </th>
  )

  const logout = () => {
    localStorage.removeItem("token")
    navigate("/", { replace: true })
  }

  // ---- user + categories: once ----
  React.useEffect(() => {
    const load = async () => {
      try {
        const [userRes, catRes] = await Promise.all([
          fetch(`${API_URL}/users/me`, { headers: authHeaders() }),
          fetch(`${API_URL}/categories`, { headers: authHeaders() }),
        ])
        if (userRes.status === 401 || catRes.status === 401) return logout()
        if (!userRes.ok || !catRes.ok) throw new Error()
        setUser(await userRes.json())
        setCategories(await catRes.json())
      } catch {
        setError("Could not load your data")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  React.useEffect(() => {
    const t = setTimeout(() => {
      const text = searchText.trim()
      if (text !== (params.search ?? '')) update ({search: text}, { replace: true})
    }, 400)
    return () => clearTimeout(t)
  }, [searchText])
  // ---- entries: every time the URL filters change (or after a save/delete) ----
  React.useEffect(() => {
    let cancelled = false
    const load = async () => {
      setEntriesLoading(true)
      setEntriesError("")
      try {
        const res = await fetch(`${API_URL}/entries/mine?${queryString}`, { headers: authHeaders() })
        if (res.status === 401) return logout()
        const body = await res.json().catch(() => ({}))
        if (cancelled) return
        if (!res.ok) {
          setEntriesError(body.message ?? Object.values(body.errors ?? {}).flat()[0] ?? "Could not load movements")
          return
        }
        setData(body)
      } catch {
        if (!cancelled) setEntriesError("Could not reach the server")
      } finally {
        if (!cancelled) setEntriesLoading(false)
      }
    }
    load()
    return () => { cancelled = true }   // ignore a slow response if the filters changed meanwhile
  }, [queryString, reloadKey])

  const remove = async (entry) => {
    if (!window.confirm(`Delete "${entry.commerce}"?`)) return
    const res = await fetch(`${API_URL}/entries/${entry.id}`, { method: "DELETE", headers: authHeaders() })
    if (res.status === 401) return logout()
    if (!res.ok) return
    // deleted the last row of a page > 1: step back one page
    if (data.items.length === 1 && data.page > 1) update({ page: String(data.page - 1) })
    else setReloadKey(k => k + 1)
  }

  const handleSaved = () => {
    setModal(null)
    setReloadKey(k => k + 1)
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.pageSize))

  if (loading) return <p className="p-8 text-gray-500">Loading...</p>
  if (error) return <p className="p-8 text-red-500">{error}</p>

  const fieldClass = "h-10 px-3 rounded-xl border border-gray-300 outline-none focus:border-indigo-500 bg-white"

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-lg font-medium text-gray-900">{user.firstName} {user.lastName}</p>
            <p className="text-sm text-gray-500">@{user.username}</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/profile")}
              className="px-5 h-10 rounded-full text-white bg-indigo-500 hover:opacity-90 transition-opacity">
              My profile
            </button>
            <button onClick={() => navigate("/categories")}
              className="px-5 h-10 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-100">
              Categories
            </button>
            <button onClick={logout}
              className="px-5 h-10 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-100">
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <p className="text-sm text-gray-500">Movements (filtered)</p>
            <p className="text-2xl font-medium text-gray-900">{data.total}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <p className="text-sm text-gray-500">Total (filtered)</p>
            <p className="text-2xl font-medium text-gray-900">{money.format(data.totalAmount)}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-end gap-3 mb-4">
          <label className="text-sm text-gray-500">From
            <input type="date" value={params.from} max={params.to}
              onChange={(e) => update({ from: e.target.value })} className={`${fieldClass} block mt-1`} />
          </label>
          <label className="text-sm text-gray-500">To
            <input type="date" value={params.to} min={params.from}
              onChange={(e) => update({ to: e.target.value })} className={`${fieldClass} block mt-1`} />
          </label>
          <label className="text-sm text-gray-500">Category
            <select value={params.categoryId ?? ''} onChange={(e) => update({ categoryId: e.target.value })}
              className={`${fieldClass} block mt-1`}>
              <option value="">All</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <form onSubmit={(e) => { e.preventDefault(); update({ search: searchText.trim() }) }}
            className="flex gap-2 flex-1 min-w-64">
            <input value={searchText} onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search commerce or notes"
              className={`${fieldClass} flex-1 min-w-0`} />
            <button type="submit"
              className="px-4 h-10 rounded-xl border border-gray-300 hover:bg-gray-100 shrink-0 whitespace-nowrap">
              Search
            </button>
          </form>
          <button onClick={() => { setSearchText(''); setSearchParams({}) }}
            className="px-4 h-10 text-gray-500 hover:text-gray-900 shrink-0 whitespace-nowrap">
            Reset
          </button>
          <button onClick={() => setModal({ entry: null })}
            className="px-5 h-10 rounded-full text-white bg-indigo-500 hover:opacity-90 transition-opacity">
            + Add movement
          </button>
        </div>

        {entriesError && <p className="text-sm text-red-500 mb-3">{entriesError}</p>}

        <div className={`bg-white border border-gray-200 rounded-2xl overflow-x-auto ${entriesLoading ? 'opacity-60' : ''}`}>
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                {sortHeader('date', 'Date')}
                {sortHeader('commerce', 'Commerce')}
                {sortHeader('category', 'Category')}
                {sortHeader('amount', 'Amount', true)}
                <th className="px-4 py-3 font-medium">Notes</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-10 text-center text-gray-400">
                    {entriesLoading ? "Loading..." : "No movements match these filters"}
                  </td>
                </tr>
              ) : data.items.map(e => (
                <tr key={e.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap">
                    {new Date(e.date).toLocaleDateString(undefined, { timeZone: 'UTC' })}
                  </td>
                  <td className="px-4 py-3">{e.commerce}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs">{e.category}</span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">{money.format(e.amount)}</td>
                  <td className="px-4 py-3 text-gray-500">{e.notes}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button onClick={() => setModal({ entry: e })} className="text-indigo-500 hover:underline mr-3">Edit</button>
                    <button onClick={() => remove(e)} className="text-red-500 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
          <label>Rows per page{' '}
            <select value={params.pageSize} onChange={(e) => update({ pageSize: e.target.value })}
              className="h-8 px-2 rounded-lg border border-gray-300 bg-white">
              {[10, 20, 50].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <div className="flex items-center gap-3">
            <button disabled={data.page <= 1} onClick={() => update({ page: String(data.page - 1) })}
              className="px-4 h-9 rounded-full border border-gray-300 disabled:opacity-40 hover:bg-gray-100">Previous</button>
            <span>Page {data.page} of {totalPages}</span>
            <button disabled={data.page >= totalPages} onClick={() => update({ page: String(data.page + 1) })}
              className="px-4 h-9 rounded-full border border-gray-300 disabled:opacity-40 hover:bg-gray-100">Next</button>
          </div>
        </div>
      </main>

      {modal && (
        <EntryModal
          entry={modal.entry}
          categories={categories}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
          onCategoryCreated={(c) =>
            setCategories(prev => [...prev, c].sort((a, b) => a.name.localeCompare(b.name)))}
        />
      )}
    </div>
  )
}