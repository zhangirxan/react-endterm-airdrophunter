export default function AboutPage() {
  return (
    <div className="page about">
      <h1>About Airdrop Hunter</h1>

      <section className="card">
        <h2>What is an airdrop?</h2>
        <p>
          New crypto projects often have no token at launch. Later they release one and give part of it for free to
          early users — people who tested the product: made swaps, bridged funds, minted NFTs. This is called an
          airdrop. "Farming" means using many products on purpose to be eligible for these rewards.
        </p>
        <p>
          The problem: farmers use several wallets, dozens of projects and spend money on transaction fees (gas). Most
          of them track it in spreadsheets and never know if it was worth it.
        </p>
      </section>

      <section className="card">
        <h2>How the app works</h2>
        <ul className="about-list">
          <li><b>Projects</b> — a catalog of 130+ protocols with server-side search, 8 filters, sorting and pagination.</li>
          <li><b>Wallets</b> — your wallets with a gas budget (create, edit, delete).</li>
          <li><b>Hunts</b> — put a wallet on a project. Each completed task spends gas from that wallet. When all tasks are done you can claim: the project decides by its drop chance if you get a reward.</li>
          <li><b>Dashboard</b> — spending, earnings, ROI and breakdowns by network, status and category.</li>
          <li><b>Watchlist</b> — save projects with notes. Works for guests too (saved in the browser) and moves to your account after login.</li>
        </ul>
      </section>

      <section className="card">
        <h2>Important</h2>
        <p>
          This is a study project. All projects, numbers and rewards are fictional and simulated — no real wallets are
          connected and no real money is used. Nothing here is financial advice.
        </p>
      </section>

      <section className="card">
        <h2>Built with</h2>
        <ul className="chips">
          {['React 19', 'React Router 7', 'Context API', 'Firebase Auth', 'Cloud Firestore', 'Service Worker', 'Vite'].map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
        <p className="muted small">Made by Zhanggirkhan Askarbek, KBTU.</p>
      </section>
    </div>
  )
}
