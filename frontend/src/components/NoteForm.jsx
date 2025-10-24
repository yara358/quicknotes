import React, { useState } from 'react'
import { api } from '../api'

export default function NoteForm({ token, onSaved, initial }){
  const [title, setTitle] = useState(initial?.title || '')
  const [content, setContent] = useState(initial?.content || '')
  const [tags, setTags] = useState((initial?.tags || []).join(','))
  const isEdit = !!initial

  const submit = async (e)=>{
    e.preventDefault()
    const payload = { title, content, tags: tags.split(',').map(t=>t.trim()).filter(Boolean) }
    if(isEdit){
      await api(`/notes/${initial.id}`, { method:'PUT', body: payload, token })
    }else{
      await api('/notes', { method:'POST', body: payload, token })
      setTitle(''); setContent(''); setTags('')
    }
    onSaved && onSaved()
  }

  return (
    <form onSubmit={submit} style={{display:'flex', gap:8, flexDirection:'column', border:'1px solid #eee', padding:12, margin:'12px 0'}}>
      <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Title" />
      <textarea value={content} onChange={e=>setContent(e.target.value)} placeholder="Content" rows={4}/>
      <input value={tags} onChange={e=>setTags(e.target.value)} placeholder="tags (comma separated)"/>
      <button type="submit">{isEdit ? 'Save' : 'Add note'}</button>
    </form>
  )
}
