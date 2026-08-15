import React, { createContext, useContext, useState, useEffect } from 'react'
import { Connection, PublicKey } from '@solana/web3.js'

const WalletContext = createContext()

const SOLANA_RPC = 'https://mainnet.helius-rpc.com/?api-key=YOUR_HELIUS_KEY'
const connection = new Connection(SOLANA_RPC, 'confirmed')

export function WalletContextProvider({ children }) {
  const [walletAddress, setWalletAddress] = useState(null)
  const [balance, setBalance] = useState(0)
  const [tokens, setTokens] = useState([])
  const [loading, setLoading] = useState(false)

  const connectWallet = async () => {
    try {
      // Проверяем Phantom
      if (window.solana?.isPhantom) {
        const response = await window.solana.connect()
        const pubKey = response.publicKey.toString()
        setWalletAddress(pubKey)
        await fetchWalletData(pubKey)
      } else {
        // Проверяем Solflare
        if (window.solflare?.isSolflare) {
          const response = await window.solflare.connect()
          const pubKey = response.publicKey.toString()
          setWalletAddress(pubKey)
          await fetchWalletData(pubKey)
        } else {
          alert('Установи Phantom или Solflare кошелёк!')
        }
      }
    } catch (err) {
      console.error('Wallet connection error:', err)
    }
  }

  const disconnectWallet = () => {
    setWalletAddress(null)
    setBalance(0)
    setTokens([])
    if (window.solana?.isPhantom) window.solana.disconnect()
    if (window.solflare?.isSolflare) window.solflare.disconnect()
  }

  const fetchWalletData = async (address) => {
    setLoading(true)
    try {
      const pubKey = new PublicKey(address)

      // SOL баланс
      const solBalance = await connection.getBalance(pubKey)
      setBalance(solBalance / 1e9)

      // Токены (упрощённо - через наш бэкенд)
      const response = await fetch(`https://YOUR_BACKEND_URL/api/wallet/${address}/tokens`)
      if (response.ok) {
        const data = await response.json()
        setTokens(data.tokens || [])
      }
    } catch (err) {
      console.error('Fetch error:', err)
    }
    setLoading(false)
  }

  useEffect(() => {
    // Авто-подключение если уже был
    if (window.solana?.isPhantom && window.solana.isConnected) {
      connectWallet()
    }
  }, [])

  return (
    <WalletContext.Provider value={{
      walletAddress,
      balance,
      tokens,
      loading,
      connectWallet,
      disconnectWallet,
      fetchWalletData
    }}>
      {children}
    </WalletContext.Provider>
  )
}

export const useWallet = () => useContext(WalletContext)