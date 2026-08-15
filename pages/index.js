import { useEffect, useState } from 'react'
import Web3Modal from 'web3modal'
import WalletConnectProvider from '@walletconnect/web3-provider'
import { ethers } from 'ethers'

export default function Home() {
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [address, setAddress] = useState('')
  const [chainId, setChainId] = useState(null)
  const [sessions, setSessions] = useState([])

  useEffect(() => {
    // fetch sessions for demo
    fetch('/api/sessions')
      .then(r => r.json())
      .then(d => setSessions(d.sessions || []))
  }, [])

  async function connectWallet() {
    try {
      const wcProvider = new WalletConnectProvider({
        rpc: {
          1: 'https://rpc.ankr.com/eth',
          56: 'https://bsc-dataseed.binance.org/',
        },
        // You can set infuraId/projectId here for WalletConnect v1
      })

      const modal = new Web3Modal({
        cacheProvider: false,
        providerOptions: {
          walletconnect: {
            package: WalletConnectProvider,
            options: {
              rpc: {
                1: 'https://rpc.ankr.com/eth',
                56: 'https://bsc-dataseed.binance.org/',
              }
            }
          }
        }
      })

      const instance = await modal.connect()
      const web3Provider = new ethers.providers.Web3Provider(instance)
      const signer = web3Provider.getSigner()
      const addr = await signer.getAddress()
      const network = await web3Provider.getNetwork()
      setProvider(web3Provider)
      setSigner(signer)
      setAddress(addr)
      setChainId(network.chainId)

      // register session on server
      await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: addr, chainId: network.chainId })
      })

      alert('Connected: ' + addr)
    } catch (err) {
      console.error(err)
      alert('Connection failed: ' + err.message)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-start justify-center p-6">
      <div className="max-w-4xl w-full bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-semibold mb-4">CarloGPT — Connect Wallet</h1>
        <p className="mb-4">Connect with MetaMask or WalletConnect. After connecting, your session will be visible in the admin panel.</p>
        <div className="flex gap-3 mb-6">
          <button onClick={connectWallet} className="px-4 py-2 bg-indigo-600 text-white rounded">Connect Wallet</button>
          <a href="/connect" className="px-4 py-2 bg-gray-200 rounded">Open connect page</a>
          <a href="/admin" className="px-4 py-2 bg-gray-200 rounded">Admin panel</a>
        </div>

        {address && (
          <div className="mb-6">
            <div>Address: {address}</div>
            <div>ChainId: {chainId}</div>
          </div>
        )}

        <h2 className="text-xl font-semibold mb-2">Known sessions (server-side)</h2>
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
    </div>
  )
}
