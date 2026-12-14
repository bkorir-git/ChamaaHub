
import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import axios from "axios";
import {
    LayoutDashboard,
    Coins,
    Handshake,
    ArrowLeftRight,
    User,
    LogOut,
    X,
} from "lucide-react";

const API = (
    import.meta.env.VITE_API_URL ||
    "https://chamaahub.onrender.com/api/v1"
).replace(/\/+$/, "");

const menuItems = [
    { name: "Member Dashboard", path: "/member/dashboard", icon: LayoutDashboard },
    { name: "My Contributions", path: "/member/contributions", icon: Coins },
    { name: "My Loans", path: "/member/loans", icon: Handshake },
    { name: "Transactions", path: "/member/transactions", icon: ArrowLeftRight },
    { name: "My Profile", path: "/member/profile", icon: User },
];

export default function MemberSidebar({
    collapsed,
    onToggle,
    mobileOpen,
    onClose,
}) {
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

                setChamaName(name || "My Chama");
            } catch (error) {
                console.error("Failed to load member Chama:", error);
                setChamaName("My Chama");
            }
        };

        fetchChamaName();
    }, []);

    return (
        <>
            {mobileOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={onClose}
                ></div>
            )}

            <aside
                className={`sidebar ${collapsed ? "collapsed" : ""} ${
                    mobileOpen ? "mobile-open" : ""
                }`}
            >
                <div className="sidebar-brand">
                    <img
                        src="/chamaahub-logo.webp"
                        alt="ChamaaHub - Save, Contribute, Grow Together"
                        className="brand-image"
                        style={{
                            width: collapsed ? "42px" : "190px",
                            height: "auto",
                            objectFit: "contain",
                        }}
                    />

                    <button
                        className="mobile-close"
                        onClick={onClose}
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="chama-info">
                    {!collapsed && (
                        <>
                            <small>MY CHAMA</small>
                            <strong>{chamaName}</strong>
                        </>
                    )}
                </div>

                <nav className="sidebar-menu">
                    {!collapsed && (
                        <small className="menu-label">
                            MEMBER MENU
                        </small>
                    )}

                    {menuItems.map(item => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                onClick={onClose}
                                title={collapsed ? item.name : ""}
                                className={({ isActive }) =>
                                    `sidebar-link ${isActive ? "active" : ""}`
                                }
                            >
                                <Icon size={19} strokeWidth={1.8} />
                                {!collapsed && <span>{item.name}</span>}
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="sidebar-bottom">
                    <NavLink
                        to="/login"
                        className="sidebar-link logout-link"
                        onClick={onClose}
                    >
                        <LogOut size={19} />
                        {!collapsed && <span>Logout</span>}
                    </NavLink>
                </div>
            </aside>
        </>
    );
}
