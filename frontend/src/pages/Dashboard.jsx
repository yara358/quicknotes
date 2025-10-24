import React, { useEffect, useState } from 'react'
import { api } from '../api'
import NoteForm from '../components/NoteForm'

export default function Dashboard({ token, onLogout }){
  const [notes, setNotes] = useState([])
  const [tag, setTag] = useState('')

  const load = async ()=>{
    const data = await api(`/notes${tag?`?tag=${encodeURIComponent(tag)}`:''}`, { token })
    setNotes(data.items)
  }
  useEffect(() => { load() }, [tag])

  return (
    <div style={{maxWidth: 800, margin:'2rem auto', fontFamily:'sans-serif'}}>
      <header style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h2>Your Notes</h2>
        <button onClick={onLogout}>Logout</button>
      </header>
      <div style={{margin:'1rem 0'}}>
        <input placeholder="Filter by tag (press Enter)"
               value={tag} onChange={e=>setTag(e.target.value)}
               onKeyDown={e=>{ if(e.key==='Enter'){ load() } }}
               style={{padding:8,width:'100%'}}/>
      </div>

      <NoteForm token={token} onSaved={load} />

      <ul>
        {notes.map(n => (
          <li key={n.id} style={{border:'1px solid #ddd', padding:12, margin:'8px 0'}}>
            <strong>{n.title}</strong>
            <div style={{whiteSpace:'pre-wrap', margin:'6px 0'}}>{n.content}</div>
            <small>tags: {(n.tags||[]).join(', ')}</small>
            <div style={{marginTop:6}}>
              <NoteForm token={token} initial={n} onSaved={load} />
              <button onClick={async()=>{ await api(`/notes/${n.id}`, { method:'DELETE', token }); load() }}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
