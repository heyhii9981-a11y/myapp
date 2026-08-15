const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Carlo@2026'

export default async function handler(req, res){
  if(req.method !== 'POST') return res.status(405).json({error:'method'})
  const { password } = req.body
  if(password === ADMIN_PASSWORD){
    // set a simple cookie
    res.setHeader('Set-Cookie', 'carlo_admin=1; Path=/; HttpOnly')
    return res.json({ok:true})
  }
  return res.json({ok:false})
}
