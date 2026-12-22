import React from 'react'
import { useNavigate } from 'react-router-dom'
import EntryModal from './EntryModal'

const API_URL = 'http://localhost:5154/api'
const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })
const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` })

export default function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = React.useState(null)
  const [entries, setEntries] = React.useState([])
  const [categories, setCategories] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [modal, setModal] = React.useState(null) // null = closed, { entry: null } = add, { entry } = edit

  const logout = () => {
    localStorage.removeItem("token")
    navigate("/", { replace: true })
  }

  const refreshEntries = async () => {
    const res = await fetch(`${API_URL}/entries/mine`, { headers: authHeaders() })
    if (res.status === 401) return logout()
    if (res.ok) setEntries(await res.json())
  }

  React.useEffect(() => {
    const load = async () => {
      try {
        const [userRes, entriesRes, catRes] = await Promise.all([
          fetch(`${API_URL}/users/me`, { headers: authHeaders() }),
          fetch(`${API_URL}/entries/mine`, { headers: authHeaders() }),
          fetch(`${API_URL}/categories`, { headers: authHeaders() }),
        ])

        if ([userRes, entriesRes, catRes].some(r => r.status === 401)) {
          logout()
          return
        }
        if (!userRes.ok || !entriesRes.ok || !catRes.ok) throw new Error()

        setUser(await userRes.json())
        setEntries(await entriesRes.json())
        setCategories(await catRes.json())
      } catch {
        setError("Could not load your data")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const remove = async (entry) => {
    if (!window.confirm(`Delete "${entry.commerce}"?`)) return
    const res = await fetch(`${API_URL}/entries/${entry.id}`, {
      method: "DELETE",
      headers: authHeaders(),
    })
    if (res.status === 401) return logout()
    if (res.ok) refreshEntries()
  }

  const handleSaved = () => {
    setModal(null)
    refreshEntries()
  }

  const total = entries.reduce((sum, e) => sum + e.amount, 0)

  if (loading) return <p className="p-8 text-gray-500">Loading...</p>
  if (error) return <p className="p-8 text-red-500">{error}</p>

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
            <p className="text-sm text-gray-500">Movements</p>
            <p className="text-2xl font-medium text-gray-900">{entries.length}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <p className="text-sm text-gray-500">Total</p>
            <p className="text-2xl font-medium text-gray-900">{money.format(total)}</p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-medium text-gray-900">Movements</h2>
          <button onClick={() => setModal({ entry: null })}
            className="px-5 h-10 rounded-full text-white bg-indigo-500 hover:opacity-90 transition-opacity">
            + Add movement
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Commerce</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium text-right">Amount</th>
                <th className="px-4 py-3 font-medium">Notes</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {entries.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-10 text-center text-gray-400">No movements yet</td>
                </tr>
              ) : entries.map(e => (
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
      </main>

      {modal && (
        <EntryModal
          entry={modal.entry}
          categories={categories}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
          onCategoryCreated={(c) => 
            setCategories(prev => [...prev, c].sort((a, b) => a.name.localeCompare(b.name)))
          }
        />
      )}
    </div>
  )
}