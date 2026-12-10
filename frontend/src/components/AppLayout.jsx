
import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu, Bell, Search } from "lucide-react";
import Sidebar from "./Sidebar";


export default function AppLayout() {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="app-layout">

            <Sidebar
                collapsed={collapsed}
                onToggle={() => setCollapsed(!collapsed)}
                mobileOpen={mobileOpen}
                onClose={() => setMobileOpen(false)}
            />

            <div className={`main-area ${collapsed ? "expanded" : ""}`}>

                <header className="topbar">
                    <div className="topbar-left">
                        <button
                            className="menu-toggle"
                            onClick={() => setMobileOpen(true)}
                        >
                            <Menu size={22} />
                        </button>

                        <div>
                            <h5>Furaha Investment Club</h5>
                            <small>
                                Community savings and investment group
                            </small>
                        </div>
                    </div>

                    <div className="topbar-right">
                        <button className="header-icon" aria-label="Search">
                            <Search size={19} />
                        </button>

                        <button className="header-icon" aria-label="Notifications">
                            <Bell size={19} />
                            <span className="notification-dot"></span>
                        </button>

                        <div className="user-avatar">BK</div>
                    </div>
                </header>

                <main className="page-content">
                    <Outlet />
                </main>

            </div>
        </div>
    );
}
