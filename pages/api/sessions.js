import { getStore } from '../../server/store'

export default function handler(req, res){
  const store = getStore()
  if(req.method === 'GET'){
    return res.json({ sessions: store.sessions })
  }
  if(req.method === 'POST'){
    const { address, chainId } = req.body
    const idx = store.sessions.findIndex(s=>s.address === address)
    const now = new Date().toISOString()
    if(idx === -1){
      store.sessions.push({address, chainId, connectedAt: now, lastSeen: now})
    } else {
      store.sessions[idx].lastSeen = now
    }
    return res.json({ok:true})
  }
  return res.status(405).json({error:'method'})
}
