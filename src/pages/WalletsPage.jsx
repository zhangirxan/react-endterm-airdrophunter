import { useState } from 'react'
import useWallets from '../hooks/useWallets.js'
import { useChains } from '../hooks/useProjects.js'
import { useApp } from '../context/AppContext.jsx'
import WalletForm from '../components/WalletForm.jsx'
import { ChainBadge, ProgressBar } from '../components/ProjectBits.jsx'
import { EmptyState, ErrorState, Loader } from '../components/StatusView.jsx'
import { money, shortAddress } from '../utils/format.js'

export default function WalletsPage() {
  const { wallets, balances, loading, error, create, update, remove } = useWallets()
  const { chains, chainById } = useChains()
  const { notify } = useApp()

  const [editingId, setEditingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  async function handleCreate(values) {
    await create(values)
    notify(`Wallet "${values.label.trim()}" added`)
  }

  async function handleUpdate(id, values) {
    await update(id, values)
    setEditingId(null)
    notify('Wallet saved')
  }

  async function handleDelete(wallet) {
    try {
      await remove(wallet.id)
      notify(`Wallet "${wallet.label}" deleted`)
    } catch (err) {
      notify(err.message, 'error')
    }
    setDeletingId(null)
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Wallets</h1>
          <p className="muted">Every wallet has a gas budget. Hunts spend it when you complete tasks.</p>
        </div>
      </header>

      <section className="card">
        <h2>Add a wallet</h2>
        <WalletForm chains={chains} onSubmit={handleCreate} />
      </section>

      {loading && <Loader text="Loading wallets…" />}
      {error && <ErrorState message={error} />}

      {!loading && !error && wallets.length === 0 && (
        <EmptyState title="No wallets yet" text="Add your first wallet above, then start a hunt from any project." />
      )}

      <div className="wallet-grid">
        {wallets.map((wallet) => {
          const balance = balances[wallet.id] || { spent: 0, left: wallet.budgetUsd, hunts: 0, active: 0 }
          const usedPercent = wallet.budgetUsd ? Math.min(Math.round((balance.spent / wallet.budgetUsd) * 100), 100) : 0

          if (editingId === wallet.id) {
            return (
              <article key={wallet.id} className="card wallet-card editing">
                <h3>Edit {wallet.label}</h3>
                <WalletForm initial={wallet} chains={chains} onSubmit={(values) => handleUpdate(wallet.id, values)} onCancel={() => setEditingId(null)} />
              </article>
            )
          }

          return (
            <article key={wallet.id} className="card wallet-card">
              <div className="wallet-head">
                <div>
                  <h3>{wallet.label}</h3>
                  <code title={wallet.address}>{shortAddress(wallet.address)}</code>
                </div>
                <ChainBadge chain={chainById[wallet.chainId]} />
              </div>

              <div className="wallet-budget">
                <span><b>{money(balance.left)}</b> left of {money(wallet.budgetUsd)}</span>
                <ProgressBar percent={usedPercent} label="Budget used" />
                <span className="muted small">
                  {balance.hunts} hunts · {balance.active} active · {money(balance.spent)} spent on gas
                </span>
              </div>

              {wallet.notes && <p className="muted small">{wallet.notes}</p>}

              {deletingId === wallet.id ? (
                <div className="confirm-row">
                  <span>Delete this wallet?</span>
                  <button type="button" className="btn danger small" onClick={() => handleDelete(wallet)}>Delete</button>
                  <button type="button" className="btn ghost small" onClick={() => setDeletingId(null)}>Cancel</button>
                </div>
              ) : (
                <div className="card-actions">
                  <button type="button" className="btn ghost small" onClick={() => setEditingId(wallet.id)}>Edit</button>
                  <button type="button" className="btn danger-outline small" onClick={() => setDeletingId(wallet.id)}>Delete</button>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}
