
import { NavLink } from "react-router-dom";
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

    const isCollapsed = collapsed && !mobileOpen;
    return (
        <>
            {mobileOpen && (
                <div className="sidebar-overlay" onClick={onClose}></div>
            )}

            <aside
                className={`sidebar 
          ${collapsed ? "collapsed" : ""} 
          ${mobileOpen ? "mobile-open" : ""}`}
            >
                <div className="sidebar-brand">
                    <div className="brand-logo">CH</div>

                    {!collapsed && (
                        <span className="brand-name">ChamaaHub</span>
                    )}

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
                            <strong>Furaha Investment Club</strong>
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
