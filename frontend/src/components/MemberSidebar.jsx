
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    Coins,
    Handshake,
    ArrowLeftRight,
    User,
    LogOut,
    X,
} from "lucide-react";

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
    return (
        <>
            {mobileOpen && (
                <div className="sidebar-overlay" onClick={onClose}></div>
            )}

            <aside className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
                <div className="sidebar-brand">
                    <div className="brand-logo">CH</div>
                    {!collapsed && <span className="brand-name">ChamaaHub</span>}

                    <button className="mobile-close" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <div className="chama-info">
                    {!collapsed && (
                        <>
                            <small>MY CHAMA</small>
                            <strong>Furaha Investment Club</strong>
                        </>
                    )}
                </div>

                <nav className="sidebar-menu">
                    {!collapsed && <small className="menu-label">MEMBER MENU</small>}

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
