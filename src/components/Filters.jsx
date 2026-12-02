import { CATEGORIES, STAGES, STAGE_LABELS } from '../api/models.js'

function Select({ label, value, onChange, children }) {
  return (
    <label className="field-inline">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </label>
  )
}

export default function Filters({ query, chains, setParam }) {
  return (
    <div className="filters">
      <Select label="Network" value={query.chain} onChange={(v) => setParam('chain', v)}>
        <option value="">All networks</option>
        {chains.map((chain) => (
          <option key={chain.id} value={chain.id}>{chain.name}</option>
        ))}
      </Select>

      <Select label="Category" value={query.category} onChange={(v) => setParam('category', v)}>
        <option value="">All categories</option>
        {CATEGORIES.map((category) => (
          <option key={category} value={category}>{category}</option>
        ))}
      </Select>

      <Select label="Stage" value={query.stage} onChange={(v) => setParam('stage', v)}>
        <option value="">Any stage</option>
        {STAGES.map((stage) => (
          <option key={stage} value={stage}>{STAGE_LABELS[stage]}</option>
        ))}
      </Select>

      <Select label="Status" value={query.status} onChange={(v) => setParam('status', v)}>
        <option value="">Active and ended</option>
        <option value="active">Active only</option>
        <option value="ended">Ended only</option>
      </Select>

      <Select label="Difficulty" value={query.maxDifficulty} onChange={(v) => setParam('maxDifficulty', v)}>
        <option value="">Any</option>
        <option value="1">Very easy</option>
        <option value="2">Up to easy</option>
        <option value="3">Up to medium</option>
        <option value="4">Up to hard</option>
      </Select>

      <Select label="Max cost" value={query.maxCost} onChange={(v) => setParam('maxCost', v)}>
        <option value="">Any cost</option>
        <option value="0">Free only</option>
        <option value="5">Up to $5</option>
        <option value="20">Up to $20</option>
        <option value="50">Up to $50</option>
      </Select>

      <Select label="Drop chance" value={query.minChance} onChange={(v) => setParam('minChance', v)}>
        <option value="">Any chance</option>
        <option value="40">40% or more</option>
        <option value="60">60% or more</option>
        <option value="80">80% or more</option>
      </Select>

      <label className="check-inline">
        <input type="checkbox" checked={query.noKyc === 'true'} onChange={(e) => setParam('noKyc', e.target.checked ? 'true' : '')} />
        No KYC
      </label>
    </div>
  )
}
