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
    const [memberName, setMemberName] = useState("Member");

    useEffect(() => {
        const fetchUserDetails = async () => {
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

                const chama =
                    membership?.chama_name ||
                    membership?.chama?.name ||
                    user.chama_name ||
                    user.chama?.name;

                setChamaName(chama || "My Chama");

                const fullName =
                    user.full_name ||
                    user.name ||
                    `${user.first_name || ""} ${user.last_name || ""}`.trim() ||
                    user.username ||
                    "Member";

                setMemberName(fullName);
            } catch (error) {
                console.error("Failed to load member details:", error);
                setChamaName("My Chama");
                setMemberName("Member");
            }
        };

        fetchUserDetails();
    }, []);

    const initials = memberName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join("");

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

                        <div className="user-avatar">{initials}</div>
                        <strong>{memberName}</strong>
                    </div>
                </header>

                <main className="page-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}