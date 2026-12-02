import { useCallback, useMemo } from 'react'
import { useUserData } from '../context/UserDataContext.jsx'
import { createHunt, deleteHunt, updateHunt } from '../services/userDataService.js'
import { buildHunt, checkCanStart, claimAirdrop, completeTask, getWalletBalances } from '../services/huntLogic.js'

// The main feature: put a wallet on a project, do its tasks (spends budget), claim the airdrop.
export default function useHunts() {
  const { uid, wallets, hunts, loading, error } = useUserData()

  const balances = useMemo(() => getWalletBalances(wallets, hunts), [wallets, hunts])

  const getStartError = useCallback(
    (project, walletId) => {
      const wallet = wallets.find((w) => w.id === walletId)
      return checkCanStart(project, wallet, balances[walletId], hunts)
    },
    [wallets, balances, hunts]
  )

  const start = useCallback(
    async (project, walletId) => {
      const problem = getStartError(project, walletId)
      if (problem) throw new Error(problem)
      const wallet = wallets.find((w) => w.id === walletId)
      const ref = await createHunt(uid, buildHunt(project, wallet))
      return ref.id
    },
    [uid, wallets, getStartError]
  )

  const doTask = useCallback(
    (hunt, taskId) => {
      const left = balances[hunt.walletId]?.left ?? 0
      // completeTask throws if the wallet can't pay - the page shows that error
      return updateHunt(uid, hunt.id, completeTask(hunt, taskId, left))
    },
    [uid, balances]
  )

  const claim = useCallback(
    async (hunt) => {
      const result = claimAirdrop(hunt)
      await updateHunt(uid, hunt.id, result)
      return result
    },
    [uid]
  )

  // nothing spent -> the hunt is simply deleted; otherwise it stays in history as "dropped",
  // because the gas is already gone from the wallet
  const drop = useCallback(
    (hunt) =>
      hunt.spentUsd > 0
        ? updateHunt(uid, hunt.id, { status: 'dropped', finishedAt: new Date().toISOString() })
        : deleteHunt(uid, hunt.id),
    [uid]
  )

  return { hunts, wallets, balances, loading, error, getStartError, start, doTask, claim, drop }
}
