import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import axios from "axios";

import {
    LayoutDashboard,
    Users,
    Wallet,
    HandCoins,
    CreditCard,
    ArrowLeftRight,
    ChartNoAxesColumn,
    BookOpen,
    Settings,
    LogOut,
    ChevronsLeft,
    ChevronsRight,
    X,
} from "lucide-react";

const API_URL = (
    import.meta.env.VITE_API_URL ||
    "https://chamaahub.onrender.com/api/v1"
).replace(/\/+$/, "");

const menuItems = [
    { name: "Overview", path: "/", icon: LayoutDashboard },
    { name: "Members", path: "/members", icon: Users },
    { name: "Contributions", path: "/contributions", icon: Wallet },
    { name: "Loans", path: "/loans", icon: HandCoins },
    { name: "Accounts", path: "/accounts", icon: CreditCard },
    { name: "Transactions", path: "/transactions", icon: ArrowLeftRight },
    { name: "Reports", path: "/reports", icon: ChartNoAxesColumn },
    { name: "Accounting", path: "/accounting", icon: BookOpen },
    { name: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar({
    collapsed,
    onToggle,
    mobileOpen,
    onClose,
}) {
    const [chamaName, setChamaName] = useState("Your Chama");

    const isCollapsed = collapsed && !mobileOpen;

    useEffect(() => {
        let isMounted = true;

        const fetchChamaName = async () => {
            const access = localStorage.getItem("access");
            const chamaId = localStorage.getItem("chama_id");
            const membershipId = localStorage.getItem("membership_id");

            if (!access) return;

            try {
                const headers = {
                    Authorization: `Bearer ${access}`,
                };

                const [userResponse, chamasResponse] = await Promise.all([
                    axios.get(`${API_URL}/auth/me/`, { headers }),
                    axios.get(`${API_URL}/chamas/`, { headers }),
                ]);

                const user = userResponse.data;
                const memberships = user.memberships || [];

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

                const chamas = Array.isArray(chamasResponse.data)
                    ? chamasResponse.data
                    : chamasResponse.data.results || [];

                const currentChama = chamas.find(
                    chama => String(chama.id) === String(chamaId)
                );

                const actualName =
                    currentChama?.name ||
                    membership?.chama_name ||
                    membership?.chama?.name ||
                    "";

                if (isMounted && actualName) {
                    setChamaName(actualName);
                }
            } catch (error) {
                console.error("SIDEBAR CHAMA NAME ERROR:", error);
            }
        };

        fetchChamaName();

        return () => {
            isMounted = false;
        };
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
                className={`sidebar 
                    ${collapsed ? "collapsed" : ""} 
                    ${mobileOpen ? "mobile-open" : ""}`}
            >
                <div className="sidebar-brand">
                    <img
                        src="/chamaahub-logo.webp"
                        alt="ChamaaHub - Save, Contribute, Grow Together"
                        className="brand-image"
                        style={{
                            width: isCollapsed ? "42px" : "190px",
                            height: "auto",
                            objectFit: "contain",
                        }}
                    />

                    <button
                        className="mobile-close"
                        onClick={onClose}
                        aria-label="Close navigation"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="chama-info">
                    {!collapsed && (
                        <>
                            <small>CURRENT CHAMA</small>
                            <strong>{chamaName}</strong>
                        </>
                    )}
                </div>

                <nav className="sidebar-menu">
                    {!collapsed && (
                        <small className="menu-label">MAIN MENU</small>
                    )}

                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === "/"}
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
                        title={collapsed ? "Logout" : ""}
                    >
                        <LogOut size={19} />
                        {!collapsed && <span>Logout</span>}
                    </NavLink>

                    <button
                        className="collapse-button"
                        onClick={onToggle}
                    >
                        {collapsed ? (
                            <ChevronsRight size={19} />
                        ) : (
                            <ChevronsLeft size={19} />
                        )}

                        {!collapsed && <span>Collapse sidebar</span>}
                    </button>
                </div>
            </aside>
        </>
    );
}