import { getStore } from '../../server/store'

export default function handler(req, res){
  const store = getStore()
  if(req.method === 'GET'){
    const address = req.query.address
    if(address){
      const proposals = store.proposals.filter(p => p.target === address || p.target === 'any' || !p.target)
      return res.json({ proposals })
    }
    return res.json({ proposals: store.proposals })
  }
  if(req.method === 'POST'){
    const body = req.body
    store.proposals.push(body)
    return res.json({ok:true})
  }
  if(req.method === 'POST' && req.url.endsWith('/complete')){
    // not used here
  }
  return res.status(405).json({error:'method'})
}
