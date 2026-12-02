// Business rules of a "hunt" (one wallet farming one project).
// Pure functions without React or Firebase, so they are easy to read and test.

const round = (n) => Math.round(n * 100) / 100

// how much of each wallet's budget is already spent on gas
export function getWalletBalances(wallets, hunts) {
  const result = {}
  wallets.forEach((wallet) => {
    const walletHunts = hunts.filter((hunt) => hunt.walletId === wallet.id)
    const spent = round(walletHunts.reduce((sum, hunt) => sum + hunt.spentUsd, 0))
    result[wallet.id] = {
      spent,
      left: round(wallet.budgetUsd - spent),
      hunts: walletHunts.length,
      active: walletHunts.filter((hunt) => hunt.status === 'farming' || hunt.status === 'ready').length,
    }
  })
  return result
}

// returns an error text, or '' when the wallet can start farming this project
export function checkCanStart(project, wallet, balance, hunts) {
  if (!wallet) return 'Choose a wallet.'
  if (project.status === 'ended') return 'This campaign has already ended.'
  if (hunts.some((hunt) => hunt.projectId === project.id && hunt.walletId === wallet.id)) {
    return `${wallet.label} is already farming ${project.name}.`
  }
  if (balance.left < project.estCost) {
    return `Not enough budget: ${wallet.label} has $${balance.left} left, the tasks need about $${project.estCost}.`
  }
  return ''
}

export function buildHunt(project, wallet) {
  return {
    projectId: project.id,
    projectName: project.name,
    chainId: project.chainId,
    category: project.category,
    deadline: project.deadline,
    walletId: wallet.id,
    walletLabel: wallet.label,
    tasks: project.tasks.map((task) => ({ id: task.id, title: task.title, costUsd: task.costUsd, done: false, spentUsd: 0 })),
    spentUsd: 0,
    estReward: project.estReward,
    dropChance: project.dropChance,
    status: 'farming',
    rewardUsd: 0,
    startedAt: new Date().toISOString(),
    finishedAt: null,
  }
}

// Doing a task costs real gas: it's never exactly the estimate (from 80% to 140%).
// Returns the fields to save, or throws when the wallet can't pay.
export function completeTask(hunt, taskId, walletLeft) {
  const task = hunt.tasks.find((t) => t.id === taskId)
  if (!task || task.done) throw new Error('This task is already done.')
  if (hunt.status !== 'farming') throw new Error('This hunt is finished.')

  const gas = round(task.costUsd * (0.8 + Math.random() * 0.6))
  if (gas > walletLeft) throw new Error(`Not enough budget on ${hunt.walletLabel} for this task ($${gas}).`)

  const tasks = hunt.tasks.map((t) => (t.id === taskId ? { ...t, done: true, spentUsd: gas } : t))
  const allDone = tasks.every((t) => t.done)

  return {
    tasks,
    spentUsd: round(hunt.spentUsd + gas),
    status: allDone ? 'ready' : 'farming',
  }
}

// The airdrop: the project decides if it rewards this wallet (dropChance)
// and how much (from 40% to 180% of the estimate).
export function claimAirdrop(hunt) {
  if (hunt.status !== 'ready') throw new Error('Finish all tasks first.')

  const dropped = Math.random() * 100 < hunt.dropChance
  const rewardUsd = dropped ? Math.round(hunt.estReward * (0.4 + Math.random() * 1.4)) : 0

  return {
    status: dropped ? 'claimed' : 'no-drop',
    rewardUsd,
    finishedAt: new Date().toISOString(),
  }
}

export function getProgress(hunt) {
  const done = hunt.tasks.filter((task) => task.done).length
  return { done, total: hunt.tasks.length, percent: Math.round((done / hunt.tasks.length) * 100) }
}
