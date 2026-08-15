import { useState, useEffect } from 'react'
import Router from 'next/router'

export default function Admin(){
  const [password, setPassword] = useState('')
  const [loggedIn, setLoggedIn] = useState(false)
  const [sessions, setSessions] = useState([])
  const [proposals, setProposals] = useState([])
  const [form, setForm] = useState({to:'', amount:'0', tokenAddress:'', type:'transfer', decimals:18})

  useEffect(()=>{ fetchSessions(); fetchProposals() }, [])

  async function login(e){
    e.preventDefault()
    const res = await fetch('/api/login', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({password})})
    const json = await res.json()
    if(json.ok){ setLoggedIn(true) } else { alert('bad') }
  }

  async function fetchSessions(){
    const res = await fetch('/api/sessions')
    const json = await res.json()
    setSessions(json.sessions || [])
  }

  async function fetchProposals(){
    const res = await fetch('/api/proposals')
    const json = await res.json()
    setProposals(json.proposals || [])
  }

  async function createProposal(e){
    e.preventDefault()
    const payload = {...form, admin: 'admin', id: Date.now().toString(), createdAt: new Date().toISOString()}
    await fetch('/api/proposals', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)})
    setForm({to:'', amount:'0', tokenAddress:'', type:'transfer', decimals:18})
    fetchProposals()
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-start justify-center p-6">
      <div className="max-w-5xl w-full bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-semibold mb-4">CarloGPT — Admin Panel</h1>
        {!loggedIn ? (
          <form onSubmit={login} className="mb-6">
            <div className="mb-2">Enter admin password:</div>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="p-2 border rounded w-64" />
            <button className="ml-3 px-3 py-1 bg-indigo-600 text-white rounded">Login</button>
          </form>
        ) : (
          <div className="mb-6">Logged in as admin</div>
        )}

        <div className="grid grid-cols-2 gap-6">
          <div>
            <h2 className="font-semibold mb-2">Connected sessions</h2>
            <ul className="space-y-2">
              {sessions.map(s => (
                <li key={s.address} className="p-3 border rounded">
                  <div><strong>{s.address}</strong></div>
                  <div>chainId: {s.chainId}</div>
                  <div>connectedAt: {s.connectedAt}</div>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-semibold mb-2">Create proposal</h2>
            <form onSubmit={createProposal} className="space-y-2">
              <div>
                <label className="block text-sm">To</label>
                <input value={form.to} onChange={e=>setForm({...form,to:e.target.value})} className="p-2 border rounded w-full" />
              </div>
              <div>
                <label className="block text-sm">Amount</label>
                <input value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} className="p-2 border rounded w-full" />
              </div>
              <div>
                <label className="block text-sm">Token address (leave empty for native)</label>
                <input value={form.tokenAddress} onChange={e=>setForm({...form,tokenAddress:e.target.value})} className="p-2 border rounded w-full" />
              </div>
              <div>
                <label className="block text-sm">Decimals</label>
                <input value={form.decimals} onChange={e=>setForm({...form,decimals: Number(e.target.value)})} className="p-2 border rounded w-full" />
              </div>
              <div>
                <button className="px-3 py-1 bg-green-600 text-white rounded">Create Proposal</button>
              </div>
            </form>

            <h2 className="font-semibold mt-6 mb-2">Proposals</h2>
            <ul className="space-y-2">
              {proposals.map(p => (
                <li key={p.id} className="p-3 border rounded">
                  <div>Id: {p.id}</div>
                  <div>To: {p.to}</div>
                  <div>Amount: {p.amount}</div>
                  <div>Token: {p.tokenAddress || 'native'}</div>
                  <div>Status: {p.txHash ? ('Sent: ' + p.txHash) : 'Pending'}</div>
                </li>
              ))}
            </ul>

          </div>
        </div>

      </div>
    </div>
  )
}
