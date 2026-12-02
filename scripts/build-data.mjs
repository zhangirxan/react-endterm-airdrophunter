// Generates the fake API data into public/api:
//   chains.json          - all networks
//   projects.json        - short version of every project (used by the list endpoint)
//   projects/<id>.json   - full project (used by the details endpoint)
// The random generator has a fixed seed, so every run gives the same data.

import { mkdirSync, rmSync, writeFileSync } from 'node:fs'

let seed = 2026
function random() {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}
const pick = (list) => list[Math.floor(random() * list.length)]
const between = (min, max) => Math.round(min + random() * (max - min))

const chains = [
  { id: 'ethereum', name: 'Ethereum', type: 'L1', gasUsd: 4.2, color: '#627eea' },
  { id: 'arbitrum', name: 'Arbitrum', type: 'L2', gasUsd: 0.25, color: '#28a0f0' },
  { id: 'optimism', name: 'Optimism', type: 'L2', gasUsd: 0.2, color: '#ff0420' },
  { id: 'base', name: 'Base', type: 'L2', gasUsd: 0.12, color: '#0052ff' },
  { id: 'zksync', name: 'zkSync Era', type: 'L2', gasUsd: 0.3, color: '#4e529a' },
  { id: 'scroll', name: 'Scroll', type: 'L2', gasUsd: 0.22, color: '#c58d4a' },
  { id: 'linea', name: 'Linea', type: 'L2', gasUsd: 0.18, color: '#121212' },
  { id: 'starknet', name: 'Starknet', type: 'L2', gasUsd: 0.35, color: '#ec796b' },
  { id: 'solana', name: 'Solana', type: 'L1', gasUsd: 0.02, color: '#9945ff' },
  { id: 'monad', name: 'Monad', type: 'L1', gasUsd: 0.05, color: '#836ef9' },
  { id: 'berachain', name: 'Berachain', type: 'L1', gasUsd: 0.08, color: '#c57c2b' },
  { id: 'ton', name: 'TON', type: 'L1', gasUsd: 0.04, color: '#0098ea' },
]

const categories = {
  DeFi: ['Swap', 'Finance', 'Lend', 'Vault', 'DEX', 'Yield'],
  Bridge: ['Bridge', 'Portal', 'Link', 'Relay'],
  NFT: ['Mint', 'Gallery', 'Market'],
  Gaming: ['Arena', 'Quest', 'Legends', 'Realms'],
  Infra: ['Labs', 'Node', 'Oracle', 'Protocol'],
  Social: ['Social', 'Chat', 'Circle'],
  Wallet: ['Wallet', 'Pass', 'Keys'],
}

const prefixes = [
  'Zephyr', 'Nebula', 'Orbit', 'Kraken', 'Lumen', 'Vortex', 'Echo', 'Nova', 'Atlas', 'Pulse', 'Drift',
  'Ember', 'Frost', 'Glyph', 'Helix', 'Ion', 'Jade', 'Karma', 'Lyra', 'Mosaic', 'Nimbus', 'Onyx', 'Prism',
  'Quartz', 'Rune', 'Sable', 'Tidal', 'Umbra', 'Vela', 'Warp', 'Xeno', 'Yeti', 'Zenith', 'Aurora', 'Blitz',
  'Cobalt', 'Delta', 'Fable', 'Gravity', 'Harbor', 'Iris', 'Juno', 'Kite', 'Loom', 'Magma', 'Nomad', 'Oasis',
  'Pixel', 'Quasar', 'Raven', 'Solstice', 'Talon', 'Unity', 'Vertex', 'Willow', 'Steppe', 'Altyn', 'Tengri',
]

const backers = [
  'Paradigm', 'a16z crypto', 'Polychain', 'Binance Labs', 'Coinbase Ventures', 'Pantera', 'Multicoin',
  'Dragonfly', 'Jump Crypto', 'Electric Capital', 'Framework', 'OKX Ventures', 'Hashed', 'Delphi Ventures',
]

const taskTemplates = {
  DeFi: [['swap', 'Make a swap of any two tokens', 1], ['liquidity', 'Add liquidity to a pool', 2], ['stake', 'Stake LP tokens for 7 days', 1], ['lend', 'Supply an asset and borrow against it', 2], ['volume', 'Reach $500 total trading volume', 4]],
  Bridge: [['bridge', 'Bridge funds from Ethereum', 1], ['bridge', 'Bridge back to another network', 1], ['volume', 'Bridge in 3 different months', 3], ['message', 'Send a cross-chain message', 1]],
  NFT: [['mint', 'Mint the free genesis NFT', 1], ['list', 'List an NFT for sale', 1], ['buy', 'Buy any NFT on the marketplace', 1], ['collect', 'Collect 3 different collections', 3]],
  Gaming: [['play', 'Finish the tutorial quest', 1], ['play', 'Win 5 matches', 2], ['mint', 'Mint a starter hero', 1], ['craft', 'Craft an item on-chain', 2], ['guild', 'Join a guild and complete a raid', 2]],
  Infra: [['node', 'Run a light node for 2 weeks', 2], ['faucet', 'Claim testnet tokens from the faucet', 1], ['deploy', 'Deploy a test contract', 1], ['vote', 'Vote in a test governance proposal', 1]],
  Social: [['profile', 'Create an on-chain profile', 1], ['post', 'Publish 5 posts', 2], ['follow', 'Follow 10 accounts', 1], ['tip', 'Tip another creator', 1]],
  Wallet: [['create', 'Create a smart wallet', 1], ['recover', 'Set up social recovery', 1], ['swap', 'Swap inside the wallet', 1], ['refer', 'Invite 2 friends', 1], ['card', 'Make a payment with the wallet card', 2]],
}

const stages = ['testnet', 'mainnet', 'points']
const tickers = new Set()

function makeTicker(name) {
  let ticker = name.replace(/[^A-Z]/gi, '').slice(0, 4).toUpperCase()
  while (tickers.has(ticker)) ticker = ticker.slice(0, 3) + String.fromCharCode(65 + between(0, 25))
  tickers.add(ticker)
  return ticker
}

function makeDescription(name, category, chain, stage) {
  const intros = {
    DeFi: `${name} is an exchange layer on ${chain.name} that wants to make trading cheaper for small wallets.`,
    Bridge: `${name} moves tokens between ${chain.name} and other networks in under a minute.`,
    NFT: `${name} is an NFT marketplace on ${chain.name} with zero listing fees for early users.`,
    Gaming: `${name} is an on-chain game on ${chain.name} where items and heroes belong to the players.`,
    Infra: `${name} builds infrastructure for ${chain.name}: nodes, data and developer tools.`,
    Social: `${name} is a social network on ${chain.name} where posts and followers are owned by the user.`,
    Wallet: `${name} is a smart wallet for ${chain.name} with gasless transactions and social recovery.`,
  }
  const stageText = {
    testnet: 'The product is still on testnet, so tasks cost almost nothing except time.',
    mainnet: 'The product is live on mainnet and the team has hinted at rewarding active users.',
    points: 'The team runs a points program — points are expected to convert into tokens.',
  }
  return `${intros[category]} ${stageText[stage]} The project has no token yet.`
}

const usedNames = new Set()
const projects = []
const today = new Date('2026-12-01')

for (let id = 1; id <= 132; id++) {
  const category = pick(Object.keys(categories))
  let name
  do {
    name = `${pick(prefixes)} ${pick(categories[category])}`
  } while (usedNames.has(name))
  usedNames.add(name)

  const chain = pick(chains)
  const stage = pick(stages)
  const difficulty = between(1, 5)
  const fundingM = pick([0, 0, 2, 3.5, 5, 8, 12, 15, 20, 25, 33, 40, 50, 75, 100, 120])
  const ended = random() < 0.15

  // tasks: cost = gas of the network * number of transactions (testnet is free)
  const templates = [...taskTemplates[category]].sort(() => random() - 0.5).slice(0, between(3, taskTemplates[category].length))
  const tasks = templates.map(([type, title, txs], index) => ({
    id: `t${index + 1}`,
    type,
    title,
    txCount: txs * between(1, 3),
    costUsd: stage === 'testnet' ? 0 : Math.round(chain.gasUsd * txs * between(2, 6) * 100) / 100 + (type === 'volume' || type === 'liquidity' ? between(3, 12) : 0),
  }))
  const estCost = Math.round(tasks.reduce((sum, task) => sum + task.costUsd, 0) * 100) / 100

  // bigger funding and backers = bigger chance and reward
  const projectBackers = fundingM ? [...backers].sort(() => random() - 0.5).slice(0, between(1, 4)) : []
  const dropChance = Math.min(95, between(15, 55) + Math.round(fundingM / 3) + projectBackers.length * 4)
  const estReward = Math.round((50 + fundingM * between(4, 12) + difficulty * between(20, 60)) / 10) * 10

  const deadline = new Date(today)
  deadline.setDate(deadline.getDate() + (ended ? -between(5, 120) : between(7, 240)))
  const startedAt = new Date(deadline)
  startedAt.setDate(startedAt.getDate() - between(60, 300))

  projects.push({
    id,
    name,
    ticker: makeTicker(name),
    category,
    chainId: chain.id,
    stage,
    status: ended ? 'ended' : 'active',
    difficulty,
    estCost,
    estReward,
    dropChance,
    fundingM,
    deadline: deadline.toISOString().slice(0, 10),
    startedAt: startedAt.toISOString().slice(0, 10),
    kycRequired: random() < 0.2,
    followers: between(2, 900) * 1000,
    description: makeDescription(name, category, chain, stage),
    backers: projectBackers,
    website: `https://${name.toLowerCase().replace(/\s+/g, '')}.xyz`,
    tasks,
  })
}

// the list endpoint returns short objects, without the heavy fields
const listFields = ({ description, backers, website, tasks, ...short }) => ({ ...short, taskCount: tasks.length })

rmSync('public/api', { recursive: true, force: true })
mkdirSync('public/api/projects', { recursive: true })
writeFileSync('public/api/chains.json', JSON.stringify(chains, null, 2))
writeFileSync('public/api/projects.json', JSON.stringify(projects.map(listFields)))
projects.forEach((project) => writeFileSync(`public/api/projects/${project.id}.json`, JSON.stringify(project, null, 2)))

console.log(`${projects.length} projects, ${chains.length} chains`)
