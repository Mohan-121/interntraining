import { NavLink, Outlet } from 'react-router-dom'

function Layout() {
  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="app-brand">Taskboard</div>
        <p className="sidebar-label">Workspace</p>
        <nav className="sidebar-navigation" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
            <span className="nav-icon" aria-hidden="true">⌂</span>
            Home
          </NavLink>
          <NavLink to="/tasks" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
            <span className="nav-icon" aria-hidden="true">✓</span>
            Tasks
          </NavLink>
        </nav>
      </aside>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
