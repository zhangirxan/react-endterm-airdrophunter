// Data models used in the app.
//
// ---------- Fake API (public/api) ----------
//
// Chain
//   id: string            'arbitrum'
//   name: string          'Arbitrum'
//   type: 'L1' | 'L2'
//   gasUsd: number        average price of one transaction
//   color: string
//
// Project (GET /projects/:id). The list endpoint returns the same object without
// description, backers, website and tasks, but with taskCount.
//   id: number
//   name, ticker: string
//   category: 'DeFi' | 'Bridge' | 'NFT' | 'Gaming' | 'Infra' | 'Social' | 'Wallet'
//   chainId: string       -> Chain.id
//   stage: 'testnet' | 'mainnet' | 'points'
//   status: 'active' | 'ended'
//   difficulty: 1..5
//   estCost: number       total gas for all tasks, USD
//   estReward: number     expected airdrop, USD
//   dropChance: number    0..100, how likely the project rewards users
//   fundingM: number      money raised, millions USD
//   deadline, startedAt: 'YYYY-MM-DD'
//   kycRequired: boolean
//   followers: number
//   description, website: string
//   backers: string[]
//   tasks: { id, type, title, txCount, costUsd }[]
//
// ---------- Firestore (per user: users/{uid}/...) ----------
//
// Wallet  users/{uid}/wallets/{id}
//   label: string, address: string (0x + 40 hex), chainId: string,
//   budgetUsd: number, notes: string, createdAt, updatedAt
//
// Hunt  users/{uid}/hunts/{id}    (a wallet farming one project)
//   projectId, projectName, chainId, category,
//   walletId, walletLabel,
//   tasks: { id, title, costUsd, done, spentUsd }[],
//   spentUsd: number, estReward: number, dropChance: number,
//   status: 'farming' | 'ready' | 'claimed' | 'no-drop' | 'dropped',
//   rewardUsd: number, startedAt, finishedAt
//
// Watchlist item  users/{uid}/watchlist/{projectId}
//   projectId, name, chainId, deadline, note, addedAt
//   (guests keep the same objects in localStorage)

export const CATEGORIES = ['DeFi', 'Bridge', 'NFT', 'Gaming', 'Infra', 'Social', 'Wallet']
export const STAGES = ['testnet', 'mainnet', 'points']

export const STAGE_LABELS = {
  testnet: 'Testnet',
  mainnet: 'Mainnet',
  points: 'Points program',
}

export const HUNT_STATUS_LABELS = {
  farming: 'Farming',
  ready: 'Ready to claim',
  claimed: 'Claimed',
  'no-drop': 'No drop',
  dropped: 'Dropped',
}

const ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/

// returns { field: message } for every wrong field, {} when the wallet is valid
export function validateWallet(values, chains) {
  const errors = {}
  const label = values.label.trim()
  const budget = Number(values.budgetUsd)

  if (!label) errors.label = 'Give the wallet a name.'
  else if (label.length > 30) errors.label = 'Maximum 30 characters.'

  if (!ADDRESS_RE.test(values.address.trim())) errors.address = 'Address must start with 0x and have 40 hex characters.'

  if (!chains.some((chain) => chain.id === values.chainId)) errors.chainId = 'Choose a network.'

  if (values.budgetUsd === '' || Number.isNaN(budget)) errors.budgetUsd = 'Enter the budget in USD.'
  else if (budget < 0) errors.budgetUsd = 'Budget can not be negative.'
  else if (budget > 100000) errors.budgetUsd = 'Maximum $100,000.'

  if (values.notes.length > 200) errors.notes = 'Maximum 200 characters.'

  return errors
}
