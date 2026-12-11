import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import axios from "axios";
import { Menu, Bell } from "lucide-react";
import MemberSidebar from "./MemberSidebar";

const API = (
    import.meta.env.VITE_API_URL ||
    "https://chamaahub.onrender.com/api/v1"
).replace(/\/+$/, "");

export default function MemberLayout() {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [chamaName, setChamaName] = useState("Loading Chama...");

    useEffect(() => {
        const fetchChamaName = async () => {
            try {
                const token = localStorage.getItem("access");

                const response = await axios.get(`${API}/auth/me/`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                const user = response.data;

                const memberships = user.memberships || [];
                const membership = memberships.find(
                    (item) =>
                        item.status === "Active" ||
                        item.status === "active"
                ) || memberships[0];

                const name =
                    membership?.chama_name ||
                    membership?.chama?.name ||
                    user.chama_name ||
                    user.chama?.name;

                if (name) {
                    setChamaName(name);
                } else {
                    setChamaName("My Chama");
                }
            } catch (error) {
                console.error("Failed to load Chama name:", error);
                setChamaName("My Chama");
            }
        };

        fetchChamaName();
    }, []);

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
                            <h5>{chamaName}</h5>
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