import React, { useState } from 'react'
import { api } from '../api'

export default function Login({ onLogin }){
  const [email, setEmail] = useState('demo@example.com')
  const [password, setPassword] = useState('demo1234')
  const [mode, setMode] = useState('login')
  const [error, setError] = useState('')

  const submit = async (e)=>{
    e.preventDefault()
    setError('')
    try{
      if(mode==='register'){
        await api('/auth/register', { method:'POST', body:{ email, password } })
      }
      const { token } = await api('/auth/login', { method:'POST', body:{ email, password } })
      onLogin(token)
    }catch(err){
      setError('' + err)
    }
  }

  return (
    <div style={{maxWidth: 360, margin: '4rem auto', fontFamily: 'sans-serif'}}>
      <h1>QuickNotes</h1>
      <form onSubmit={submit}>
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="email" style={{width:'100%',padding:8,margin:'8px 0'}}/>
        <input value={password} type="password" onChange={e=>setPassword(e.target.value)} placeholder="password" style={{width:'100%',padding:8,margin:'8px 0'}}/>
        <button type="submit" style={{padding:10, width:'100%'}}>{mode==='login'?'Login':'Register & Login'}</button>
      </form>
      <button onClick={()=>setMode(mode==='login'?'register':'login')} style={{marginTop:8}}>
        {mode==='login'?'Create an account':'Have an account? Login'}
      </button>
      {error && <pre style={{color:'tomato'}}>{error}</pre>}
    </div>
  )
}
