import Navbar from "@/component/Navbar";
import Sidebar from "@/component/Sidebar";

function Dashboard() {
    return (
        <>
            <Navbar />
            <div className="page-layout">
                <Sidebar />
                <main className="empty-content" aria-label="Page content" />
            </div>
        </>
    );
}

export default Dashboard;