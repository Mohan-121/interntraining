import { CheckSquare, LayoutGrid, LogOut, Menu } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'

function Layout() {
  return (
    <div className="workspace">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark"><CheckSquare size={18} /></span>
          Taskflow
        </div>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <LayoutGrid size={16} />
            Overview
          </NavLink>
          <NavLink
            to="/tasks"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <CheckSquare size={16} />
            My tasks
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <span className="avatar">KN</span>
          <span className="profile-copy">
            <strong>Kanish Kumar</strong>
            <span>Personal account</span>
          </span>
          <LogOut size={14} color="#a8adb6" />
        </div>
      </aside>

      <main className="main-column">
        <header className="topbar">
          <div className="breadcrumb">
            <Menu size={15} />
            <span>Workspace</span>
            <span className="breadcrumb-divider">/</span>
            <strong>Overview</strong>
          </div>
          <div className="topbar-date">
            <span className="date-dot" />
            28 Nov 2026
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default Layout
