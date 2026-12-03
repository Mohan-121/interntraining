function Home() {
  return (
    <section className="page-content home-page">
      <p className="page-eyebrow">OVERVIEW</p>
      <h1>Welcome to your dashboard</h1>
      <p className="page-description">
        Keep track of your work and see what needs your attention.
      </p>
      <div className="welcome-card">
        <div className="welcome-mark" aria-hidden="true">✦</div>
        <div>
          <h2>Your workspace, at a glance</h2>
          <p>Visit Tasks to see your to-do list and completion status.</p>
        </div>
      </div>
    </section>
  )
}

export default Home
