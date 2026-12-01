import { ArrowRight, Check, ListTodo, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

function Home() {
  return (
    <section className="home-page">
      <div className="welcome-eyebrow"><Sparkles size={15} /> YOUR PERSONAL WORKSPACE</div>
      <h1>Welcome back, MOHAN<span className="heading-period">.</span></h1>
      <p className="page-intro">A little progress each day adds up to big results. What would you like to focus on?</p>

      <div className="welcome-card">
        <div className="welcome-card-copy">
          <div className="welcome-card-icon"><ListTodo size={21} /></div>
          <div className="card-kicker">MAKE TODAY COUNT</div>
          <h2>One task at a time.</h2>
          <p>Keep your priorities in view and turn your plans into progress.</p>
          <Link className="primary-button" to="/tasks">
            Explore your tasks <ArrowRight size={17} />
          </Link>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-glow" />
          <div className="art-card art-card-back"><span /><span /><span /></div>
          <div className="art-card art-card-front">
            <div className="art-card-heading"><span className="art-check"><Check size={14} /></span> Your next step</div>
            <div className="art-line art-line-long" />
            <div className="art-line art-line-short" />
            <div className="art-progress"><span /></div>
          </div>
          <div className="art-sparkle sparkle-one">✦</div>
          <div className="art-sparkle sparkle-two">✳</div>
        </div>
      </div>

      <div className="home-note">
        <span className="note-icon"><Check size={16} /></span>
        <p><strong>Start where you are.</strong> Your task list is ready whenever you are.</p>
        <Link to="/tasks" aria-label="Go to tasks"><ArrowRight size={18} /></Link>
      </div>
    </section>
  )
}

export default Home