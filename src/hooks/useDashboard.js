import { useMemo } from 'react'
import { useUserData } from '../context/UserDataContext.jsx'

const sumBy = (list, field) => Math.round(list.reduce((sum, item) => sum + (item[field] || 0), 0) * 100) / 100

function groupSum(list, keyField, valueField) {
  const result = {}
  list.forEach((item) => {
    result[item[keyField]] = (result[item[keyField]] || 0) + (valueField ? item[valueField] : 1)
  })
  return Object.entries(result)
    .map(([key, value]) => ({ key, value: Math.round(value * 100) / 100 }))
    .sort((a, b) => b.value - a.value)
}

// All dashboard numbers are calculated from the user's real hunts and wallets
export default function useDashboard() {
  const { hunts, wallets, loading } = useUserData()

  return useMemo(() => {
    const finished = hunts.filter((hunt) => hunt.status === 'claimed' || hunt.status === 'no-drop')
    const claimed = hunts.filter((hunt) => hunt.status === 'claimed')
    const spent = sumBy(hunts, 'spentUsd')
    const earned = sumBy(hunts, 'rewardUsd')
    const budget = sumBy(wallets, 'budgetUsd')

    return {
      loading,
      totals: {
        spent,
        earned,
        profit: Math.round((earned - spent) * 100) / 100,
        roi: spent ? Math.round(((earned - spent) / spent) * 100) : 0,
        successRate: finished.length ? Math.round((claimed.length / finished.length) * 100) : 0,
        active: hunts.filter((hunt) => hunt.status === 'farming' || hunt.status === 'ready').length,
        budgetLeft: Math.round((budget - spent) * 100) / 100,
        wallets: wallets.length,
      },
      spentByChain: groupSum(hunts, 'chainId', 'spentUsd').filter((row) => row.value > 0),
      huntsByStatus: groupSum(hunts, 'status'),
      earnedByCategory: groupSum(claimed, 'category', 'rewardUsd'),
      biggestDrop: claimed.reduce((best, hunt) => (!best || hunt.rewardUsd > best.rewardUsd ? hunt : best), null),
    }
  }, [hunts, wallets, loading])
}
