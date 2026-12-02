import { useApp } from '../context/AppContext.jsx'
import { applyUpdate } from '../services/pwa.js'

export default function UpdateBanner() {
  const { updateReady, online } = useApp()

  return (
    <>
      {!online && (
        <div className="offline-banner" role="status">
          You are offline. Projects you opened before and your saved data are still available.
        </div>
      )}
      {updateReady && (
        <div className="update-banner" role="status">
          <span>A new version of Airdrop Hunter is available.</span>
          <button type="button" className="btn primary small" onClick={applyUpdate}>
            Update now
          </button>
        </div>
      )}
    </>
  )
}
