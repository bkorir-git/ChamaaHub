
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Wallet, FileText, Settings } from "lucide-react";
import {
    LayoutDashboard,
    Users,
    Building2,
    LogOut
} from "lucide-react";

export default function AdminLayout() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.clear();
        navigate("/login");
    };

    const links = [
        { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
        { name: "Chamas", path: "/admin/chamas", icon: Building2 },
        { name: "Chairpersons", path: "/admin/chairpersons", icon: Users },
        { name: "Users", path: "/admin/users", icon: Users },
        { name: "Financial Oversight", path: "/admin/finance", icon: Wallet },
        { name: "Reports", path: "/admin/reports", icon: FileText },
        { name: "System Settings", path: "/admin/settings", icon: Settings },
    ];

    return (
        <div className="d-flex min-vh-100 bg-light">
            <aside
                className="bg-dark text-white p-3 d-flex flex-column"
                style={{ width: "250px" }}
            >
                <h4 className="fw-bold mb-1">ChamaaHub</h4>
                <small className="text-secondary mb-4">
                    System Administration
                </small>

                <nav className="nav flex-column gap-2">
                    {links.map(link => {
                        const Icon = link.icon;

                        return (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                end={link.path === "/admin"}
                                className={({ isActive }) =>
                                    `nav-link d-flex align-items-center gap-2 rounded ${isActive
                                        ? "bg-primary text-white"
                                        : "text-white"
                                    }`
                                }
                            >
                                <Icon size={18} />
                                {link.name}
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="mt-auto">
                    <hr className="border-secondary" />

                    <button
                        onClick={handleLogout}
                        className="btn btn-outline-light w-100 d-flex align-items-center justify-content-center gap-2"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>

            <main className="flex-grow-1 p-4" style={{ minWidth: 0 }}>
                <Outlet />
            </main>
        </div>
    );
}
