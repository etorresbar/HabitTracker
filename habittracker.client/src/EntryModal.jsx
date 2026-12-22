import React from 'react'

const API_URL = 'http://localhost:5154/api'
const NEW_CATEGORY = '__new__'
const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
})

export default function EntryModal({ entry, categories, onClose, onSaved, onCategoryCreated }) {
  const isEdit = Boolean(entry)
  const [error, setError] = React.useState("")
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState({
    commerce: entry?.commerce ?? '',
    amount: entry?.amount ?? '',
    categoryId: entry?.categoryId ?? '',
    date: entry ? entry.date.slice(0, 10) : new Date().toLocaleDateString('en-CA'),
    notes: entry?.notes ?? '',
  })

  // new category sub-modal
  const [showNewCat, setShowNewCat] = React.useState(false)
  const [catName, setCatName] = React.useState("")
  const [catError, setCatError] = React.useState("")
  const [catSaving, setCatSaving] = React.useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === "categoryId" && value === NEW_CATEGORY) {
      setCatName("")
      setCatError("")
      setShowNewCat(true)
      return                       // keep the previous selection until the category is created
    }
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const createCategory = async () => {
    const name = catName.trim()
    if (name.length < 2) {
      setCatError("Name must be at least 2 characters")
      return
    }

    setCatError("")
    setCatSaving(true)
    try {
      const res = await fetch(`${API_URL}/categories`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ name }),
      })

      if (res.status === 401) {
        setCatError("Your session expired. Please log in again.")
        return
      }

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        const firstValidation = data.errors && Object.values(data.errors).flat()[0]
        setCatError(data.message ?? firstValidation ?? "Something went wrong")
        return
      }

      onCategoryCreated(data)                                   // add to the list in Dashboard
      setForm(prev => ({ ...prev, categoryId: data.id }))       // select it
      setShowNewCat(false)
    } catch {
      setCatError("Could not reach the server")
    } finally {
      setCatSaving(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setSaving(true)

    try {
      const res = await fetch(isEdit ? `${API_URL}/entries/${entry.id}` : `${API_URL}/entries`, {
        method: isEdit ? "PUT" : "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          commerce: form.commerce,
          amount: Number(form.amount),
          categoryId: Number(form.categoryId),
          date: form.date,
          notes: form.notes || null,
        }),
      })

      if (res.status === 401) {
        setError("Your session expired. Please log in again.")
        return
      }

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        const firstValidation = data.errors && Object.values(data.errors).flat()[0]
        setError(data.message ?? firstValidation ?? "Something went wrong")
        return
      }

      onSaved()
    } catch {
      setError("Could not reach the server")
    } finally {
      setSaving(false)
    }
  }

  const inputClass = "w-full h-11 px-4 rounded-xl border border-gray-300 outline-none focus:border-indigo-500"

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
        <form onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()}
          className="bg-white w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl p-6 space-y-4">
          <h2 className="text-xl font-medium text-gray-900">{isEdit ? "Edit movement" : "New movement"}</h2>

          <input name="commerce" value={form.commerce} onChange={handleChange}
            placeholder="Commerce" className={inputClass} required maxLength={100} />

          <div className="grid grid-cols-2 gap-3">
            <input name="amount" type="number" step="0.01" min="0.01" value={form.amount}
              onChange={handleChange} placeholder="Amount" className={inputClass} required />
            <input name="date" type="date" value={form.date}
              onChange={handleChange} className={inputClass} required />
          </div>

          <select name="categoryId" value={form.categoryId} onChange={handleChange}
            className={inputClass} required>
            <option value="" disabled>Select a category</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            <option value={NEW_CATEGORY}>+ New category...</option>
          </select>

          <textarea name="notes" value={form.notes} onChange={handleChange}
            placeholder="Notes (optional)" rows={3} maxLength={500}
            className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:border-indigo-500" />

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="px-5 h-10 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-100">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="px-5 h-10 rounded-full text-white bg-indigo-500 hover:opacity-90 disabled:opacity-60">
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>

      {showNewCat && (
        <div className="fixed inset-0 z-60 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setShowNewCat(false)}>
          <div onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-sm rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-medium text-gray-900">New category</h3>

            <input autoFocus value={catName} onChange={(e) => setCatName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); createCategory() } }}
              placeholder="Category name" maxLength={50} className={inputClass} />

            {catError && <p className="text-sm text-red-500">{catError}</p>}

            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setShowNewCat(false)}
                className="px-5 h-10 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-100">
                Cancel
              </button>
              <button type="button" onClick={createCategory} disabled={catSaving}
                className="px-5 h-10 rounded-full text-white bg-indigo-500 hover:opacity-90 disabled:opacity-60">
                {catSaving ? "Creating..." : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}