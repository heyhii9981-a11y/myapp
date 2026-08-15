import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import WalletConnectProvider from '@walletconnect/web3-provider'
import Web3Modal from 'web3modal'

export default function ConnectPage(){
  const [address, setAddress] = useState('')
  const [proposals, setProposals] = useState([])
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)

  useEffect(() => {
    // poll proposals every 5s
    const id = setInterval(fetchProposals, 5000)
    fetchProposals()
    return () => clearInterval(id)
  }, [address])

  async function fetchProposals(){
    if(!address) return
    const res = await fetch('/api/proposals?address=' + address)
    const json = await res.json()
    setProposals(json.proposals || [])
  }

  async function connect(){
    const wcProvider = new WalletConnectProvider({
      rpc: {1: 'https://rpc.ankr.com/eth', 56: 'https://bsc-dataseed.binance.org/'},
    })
    const modal = new Web3Modal({providerOptions: {walletconnect: {package: WalletConnectProvider, options: {rpc:{1:'https://rpc.ankr.com/eth',56:'https://bsc-dataseed.binance.org/'}}}}})
    const instance = await modal.connect()
    const web3Provider = new ethers.providers.Web3Provider(instance)
    const s = web3Provider.getSigner()
    const addr = await s.getAddress()
    setProvider(web3Provider)
    setSigner(s)
    setAddress(addr)
    await fetch('/api/sessions', {method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({address: addr, chainId: (await web3Provider.getNetwork()).chainId})})
    fetchProposals()
  }

  async function approveProposal(p){
    if(!signer) return alert('Connect your wallet first')
    try{
      if(p.type === 'transfer'){
        if(p.tokenAddress === ''){
          // native transfer
          const tx = await signer.sendTransaction({to: p.to, value: ethers.utils.parseEther(p.amount)})
          alert('Sent tx: ' + tx.hash)
          await fetch('/api/proposals/complete', {method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({id: p.id, txHash: tx.hash})})
        } else {
          // ERC20 transfer
          const abi = ["function transfer(address to, uint amount) returns (bool)"]
          const token = new ethers.Contract(p.tokenAddress, abi, signer)
          const decimals = p.decimals || 18
          const amount = ethers.utils.parseUnits(p.amount, decimals)
          const tx = await token.transfer(p.to, amount)
          alert('Token tx: ' + tx.hash)
          await fetch('/api/proposals/complete', {method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({id: p.id, txHash: tx.hash})})
        }
      }
    }catch(err){
      alert('Failed: ' + err.message)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-start justify-center p-6">
      <div className="max-w-3xl w-full bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-semibold mb-4">CarloGPT — Connect (mobile)</h1>
        <p className="mb-4">Connect a wallet (scan QR with WalletConnect) and see proposals sent by the admin. Approve on your device to sign and send transactions.</p>
        {!address ? (
          <button onClick={connect} className="px-4 py-2 bg-indigo-600 text-white rounded">Connect Wallet</button>
        ) : (
          <div>
            <div className="mb-4">Connected: {address}</div>
            <h2 className="font-semibold mb-2">Pending proposals</h2>
            <ul className="space-y-2">
              {proposals.map(p => (
                <li key={p.id} className="p-3 border rounded">
                  <div>Type: {p.type}</div>
                  <div>To: {p.to}</div>
                  <div>Amount: {p.amount} {p.tokenAddress ? '(token)' : '(native)'}</div>
                  <div>From admin: {p.admin || 'admin'}</div>
                  <div className="mt-2"><button onClick={()=>approveProposal(p)} className="px-3 py-1 bg-green-600 text-white rounded">Approve & Send</button></div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
