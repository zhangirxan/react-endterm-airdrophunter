import { useCallback, useMemo } from 'react'
import { useUserData } from '../context/UserDataContext.jsx'
import { createWallet, deleteWallet, updateWallet } from '../services/userDataService.js'
import { getWalletBalances } from '../services/huntLogic.js'

// Wallets CRUD + how much budget every wallet has left
export default function useWallets() {
  const { uid, wallets, hunts, loading, error } = useUserData()

  const balances = useMemo(() => getWalletBalances(wallets, hunts), [wallets, hunts])

  const create = useCallback((values) => createWallet(uid, values), [uid])

  const update = useCallback(
    (id, values) => {
      // the budget can't go below what was already spent
      const spent = balances[id]?.spent || 0
      if (Number(values.budgetUsd) < spent) {
        return Promise.reject(new Error(`This wallet already spent $${spent}, the budget can't be lower.`))
      }
      return updateWallet(uid, id, values)
    },
    [uid, balances]
  )

  const remove = useCallback(
    (id) => {
      if (balances[id]?.active) {
        return Promise.reject(new Error('This wallet has active hunts. Finish or drop them first.'))
      }
      return deleteWallet(uid, id)
    },
    [uid, balances]
  )

  return { wallets, balances, loading, error, create, update, remove }
}
