import React, { useEffect, useState } from 'react'

const API = 'http://localhost:4000/api'

export default function App() {
  const [items, setItems] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchItems()
  }, [])

  async function fetchItems() {
    setLoading(true)
    try {
      const res = await fetch(`${API}/items`)
      const data = await res.json()
      setItems(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function addItem(e) {
    e.preventDefault()
    if (!title.trim()) return
    const payload = { title, description }
    try {
      const res = await fetch(`${API}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const created = await res.json()
      setItems(prev => [...prev, created])
      setTitle('')
      setDescription('')
    } catch (err) {
      console.error(err)
    }
  }

  async function removeItem(id) {
    if (!confirm('Delete this item?')) return
    try {
      await fetch(`${API}/items/${id}`, { method: 'DELETE' })
      setItems(prev => prev.filter(i => i.id !== id))
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="container">
      <h1>CodeRoad Marketplace</h1>

      <form onSubmit={addItem} className="form">
        <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
        <input placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} />
        <button type="submit">Add</button>
      </form>

      {loading ? (
        <p>Loading…</p>
      ) : (
        <ul className="list">
          {items.map(item => (
            <li key={item.id} className="item">
              <div>
                <strong>{item.title}</strong>
                <p>{item.description}</p>
              </div>
              <div>
                <button onClick={() => removeItem(item.id)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}