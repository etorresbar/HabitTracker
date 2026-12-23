import React from 'react'
import { useNavigate } from 'react-router-dom'
import { API_URL } from './config' 

const CATEGORIES_URL = `${API_URL}/categories`

const headers = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('token')}`,
})
const errorText = (d) => d.message ?? Object.values(d.errors ?? {}).flat()[0] ?? 'Something went wrong'

async function api(path, options = {}) 
{
    const res = await fetch(`${CATEGORIES_URL}${path}`, { ...options, headers: headers() })    
    const data = await res.json().catch( () => ({}))
    return { ok: res.ok, status: res.status, data}
}

export default function Categories() {
  const navigate = useNavigate()
  const [categories, setCategories] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')
  const [busy, setBusy] = React.useState(false)

  const [newName, setNewName] = React.useState('')
  const [editingId, setEditingId] = React.useState(null)
  const [editName, setEditName] = React.useState('')
  const [toDelete, setToDelete] = React.useState(null)
  const [reassignTo, setReassignTo] = React.useState('')

  // returns { ok, data }, or null after redirecting on an expired session
//   const request = async (path, options = {}) => {
//     const res = await fetch(`${API_URL}${path}`, { ...options, headers: headers() })
//     if (res.status === 401) {
//       localStorage.removeItem('token')
//       navigate('/', { replace: true })
//       return null
//     }
//     const data = await res.json().catch(() => ({}))
//     return { ok: res.ok, data }
//   }

//   const load = async () => {
//     try {
//       const r = await request('/manage')
//       if (!r) return
//       if (!r.ok) throw new Error()
//       setCategories(r.data)
//     } catch {
//       setError('Could not load categories')
//     } finally {
//       setLoading(false)
//     }
//   }

//   React.useEffect(() => { load() }, [])

const [reloadKey, setReloadKey] = React.useState(0)
const reload = () => setReloadKey(k => k + 1)

// handles an expired session; returns true if it redirected
const expired = (r) => {
  if (r.status !== 401) return false
  localStorage.removeItem('token')
  navigate('/', { replace: true })
  return true
}

React.useEffect(() => {
  let cancelled = false

  api('/manage')
    .then(r => {
      if (cancelled) return
      if (r.status === 401) {
        localStorage.removeItem('token')
        navigate('/', { replace: true })
        return
      }
      if (!r.ok) throw new Error()
      setCategories(r.data)
    })
    .catch(() => { if (!cancelled) setError('Could not load categories') })
    .finally(() => { if (!cancelled) setLoading(false) })

  return () => { cancelled = true }
}, [reloadKey, navigate])

  // shared by create / rename / delete
  const run = async (action) => {
    setError('')
    setBusy(true)
    try {
      return await action()
    } catch {
      setError('Could not reach the server')
    } finally {
      setBusy(false)
    }
  }

  const create = (e) => {
    e.preventDefault()
    return run(async () => {
      const r = await api('', { method: 'POST', body: JSON.stringify({ name: newName }) })
      if (expired(r)) return
      if (!r.ok) return setError(errorText(r.data))
      setNewName('')
      reload()
    })
  }

  const startEdit = (c) => { setEditingId(c.id); setEditName(c.name); setError('') }

  const saveEdit = (e) => {
    e.preventDefault()
    return run(async () => {
      const r = await api(`/${editingId}`, { method: 'PUT', body: JSON.stringify({ name: editName }) })
      if (expired(r)) return
      if (!r.ok) return setError(errorText(r.data))
      setEditingId(null)
      reload()
    })
  }

  const openDelete = (c) => { setToDelete(c); setReassignTo(''); setError('') }

  const confirmDelete = () =>
    run(async () => {
      const query = reassignTo ? `?reassignTo=${reassignTo}` : ''
      const r = await api(`/${toDelete.id}${query}`, { method: 'DELETE' })
      if (expired(r)) return
      if (!r.ok) return setError(errorText(r.data))
      setToDelete(null)
      reload()
    })

  const inputClass = 'h-10 px-3 rounded-xl border border-gray-300 outline-none focus:border-indigo-500 bg-white'

  if (loading) return <p className="p-8 text-gray-500">Loading...</p>

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-medium text-gray-900">Categories</h1>
          <button onClick={() => navigate('/dashboard')}
            className="px-5 h-10 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-100">
            ← Back to dashboard
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 text-left">
        <form onSubmit={create} className="flex gap-3 mb-4">
          <input value={newName} onChange={(e) => setNewName(e.target.value)}
            placeholder="New category name" maxLength={50} required className={`${inputClass} flex-1 min-w-0`} />
          <button type="submit" disabled={busy}
            className="px-5 h-10 rounded-full text-white bg-indigo-500 hover:opacity-90 disabled:opacity-60 shrink-0">
            + Add
          </button>
        </form>

        {error && <p className="text-sm text-red-500 mb-3">{error}</p>}

        <div className="bg-white border border-gray-200 rounded-2xl divide-y divide-gray-100">
          {categories.length === 0 && (
            <p className="px-4 py-10 text-center text-gray-400">No categories yet</p>
          )}

          {categories.map(c => (
            <div key={c.id} className="px-4 py-3 flex items-center justify-between gap-3">
              {editingId === c.id ? (
                <form onSubmit={saveEdit} className="flex gap-2 flex-1">
                  <input autoFocus value={editName} onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Escape' && setEditingId(null)}
                    maxLength={50} required className={`${inputClass} flex-1 min-w-0`} />
                  <button type="submit" disabled={busy} className="text-indigo-500 hover:underline">Save</button>
                  <button type="button" onClick={() => setEditingId(null)} className="text-gray-500 hover:underline">Cancel</button>
                </form>
              ) : (
                <>
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-gray-900 truncate">{c.name}</span>
                    {c.isDefault && (
                      <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 text-xs">Default</span>
                    )}
                    <span className="text-sm text-gray-400 whitespace-nowrap">
                      {c.entryCount} {c.entryCount === 1 ? 'movement' : 'movements'}
                    </span>
                  </div>
                  {!c.isDefault && (
                    <div className="whitespace-nowrap">
                      <button onClick={() => startEdit(c)} className="text-indigo-500 hover:underline mr-3">Rename</button>
                      <button onClick={() => openDelete(c)} className="text-red-500 hover:underline">Delete</button>
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      </main>

      {toDelete && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setToDelete(null)}>
          <div onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-sm rounded-2xl p-6 space-y-4 text-left">
            <h3 className="text-lg font-medium text-gray-900">Delete "{toDelete.name}"?</h3>

            {toDelete.entryCount > 0 ? (
              <>
                <p className="text-sm text-gray-600">
                  {toDelete.entryCount} {toDelete.entryCount === 1 ? 'movement uses' : 'movements use'} this
                  category. Move {toDelete.entryCount === 1 ? 'it' : 'them'} to:
                </p>
                <select value={reassignTo} onChange={(e) => setReassignTo(e.target.value)}
                  className={`${inputClass} w-full`}>
                  <option value="" disabled>Select a category</option>
                  {categories.filter(c => c.id !== toDelete.id).map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </>
            ) : (
              <p className="text-sm text-gray-600">This can't be undone.</p>
            )}

            {error && <p className="text-sm text-red-500">{error}</p>}

            <div className="flex justify-end gap-3">
              <button onClick={() => setToDelete(null)}
                className="px-5 h-10 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-100">
                Cancel
              </button>
              <button onClick={confirmDelete}
                disabled={busy || (toDelete.entryCount > 0 && !reassignTo)}
                className="px-5 h-10 rounded-full text-white bg-red-500 hover:opacity-90 disabled:opacity-60">
                {busy ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}