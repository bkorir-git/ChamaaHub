
import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu, Bell } from "lucide-react";
import MemberSidebar from "./MemberSidebar";

export default function MemberLayout() {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="app-layout">
            <MemberSidebar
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
                            <small>Member Portal</small>
                        </div>
                    </div>

                    <div className="topbar-right">
                        <button className="header-icon">
                            <Bell size={19} />
                        </button>

                        <div className="user-avatar">JW</div>
                        <strong>Jane Wanjiku</strong>
                    </div>
                </header>

                <main className="page-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
