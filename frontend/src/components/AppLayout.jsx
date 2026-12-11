import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu, Bell, Search } from "lucide-react";
import axios from "axios";
import Sidebar from "./Sidebar";

const API_URL = (
    import.meta.env.VITE_API_URL ||
    "https://chamaahub.onrender.com/api/v1"
).replace(/\/+$/, "");

export default function AppLayout() {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [chamaName, setChamaName] = useState("Your Chama");

    useEffect(() => {
        const fetchChamaName = async () => {
            const access = localStorage.getItem("access");
            const chamaId = localStorage.getItem("chama_id");
            const membershipId = localStorage.getItem("membership_id");

            if (!access) return;

            try {
                const response = await axios.get(`${API_URL}/auth/me/`, {
                    headers: {
                        Authorization: `Bearer ${access}`,
                    },
                });

                const memberships = response.data.memberships || [];

                const membership =
                    memberships.find(
                        item =>
                            String(item.membership_id) === String(membershipId)
                    ) ||
                    memberships.find(
                        item =>
                            String(item.chama_id ?? item.chama) === String(chamaId)
                    ) ||
                    memberships.find(item => item.role === "Chairperson") ||
                    memberships.find(item => item.role === "Treasurer") ||
                    memberships.find(item => item.role === "Secretary") ||
                    memberships[0];

                const actualName =
                    membership?.chama_name ||
                    membership?.chama?.name ||
                    "";

                if (actualName) {
                    setChamaName(actualName);
                }
            } catch (error) {
                console.error("APP LAYOUT CHAMA NAME ERROR:", error);
            }
        };

        fetchChamaName();
    }, []);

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
                            <h5>{chamaName}</h5>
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