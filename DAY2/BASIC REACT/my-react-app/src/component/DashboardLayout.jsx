import { outlet } from "react-router-dom";
import Navbar from "./Navbar";

function DashboardLayout() {
    return (
        <div>
            <header>
                <h1>My App</h1>
            </header>
            <Navbar />
            <main>
                <Outlet />
            </main>
        </div>
    );
}

export default DashboardLayout;