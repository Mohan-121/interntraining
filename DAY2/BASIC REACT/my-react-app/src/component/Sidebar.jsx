function Sidebar() {
    return (
        <aside className="sidebar">
            <h2>Menu</h2>
            <nav aria-label="Sidebar navigation">
                <a href="#dashboard">Dashboard</a>
                <a href="#profile">Profile</a>
                <a href="#messages">Messages</a>
                <a href="#settings">Settings</a>
            </nav>
        </aside>
    );
}

export default Sidebar;