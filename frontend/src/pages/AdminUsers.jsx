
import { useEffect, useState } from "react";
import axios from "axios";
import {
    Users,
    Search,
    RefreshCw,
    ShieldCheck,
    UserRound,
    Building2,
    Mail,
    AlertCircle,
} from "lucide-react";

const API_URL = "https://chamaahub.onrender.com/api/v1";

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");

    const fetchUsers = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await axios.get(`${API_URL}/admin/users/`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("access")}`,
                },
            });

            const data = response.data;
            setUsers(Array.isArray(data) ? data : data.results || []);
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load platform users."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const filteredUsers = users.filter((user) => {
        const query = search.toLowerCase();

        const fullName = `${user.first_name || ""} ${user.last_name || ""}`;

        const memberships = (user.memberships || [])
            .map((membership) => `${membership.role} ${membership.chama__name}`)
            .join(" ");

        return (
            user.username?.toLowerCase().includes(query) ||
            fullName.toLowerCase().includes(query) ||
            user.email?.toLowerCase().includes(query) ||
            memberships.toLowerCase().includes(query)
        );
    });

    const activeUsers = users.filter((user) => user.is_active).length;
    const adminUsers = users.filter((user) => user.is_superuser).length;

    const getRole = (user) => {
        if (user.is_superuser) return "System Administrator";

        const roles = [...new Set(
            (user.memberships || []).map((membership) => membership.role)
        )];

        return roles.length ? roles.join(", ") : "No Chama Role";
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">
                    Platform Users
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                    View and monitor user accounts across all ChamaaHub groups.
                </p>
            </div>

            {error && (
                <div className="flex items-center gap-2 bg-red-50 text-red-700 p-3 rounded-lg text-sm">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border rounded-xl p-5">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-sm text-gray-500">Total Users</p>
                            <h2 className="text-3xl font-bold mt-2">
                                {users.length}
                            </h2>
                        </div>
                        <Users size={25} className="text-blue-600" />
                    </div>
                </div>

                <div className="bg-white border rounded-xl p-5">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-sm text-gray-500">Active Accounts</p>
                            <h2 className="text-3xl font-bold mt-2">
                                {activeUsers}
                            </h2>
                        </div>
                        <UserRound size={25} className="text-green-600" />
                    </div>
                </div>

                <div className="bg-white border rounded-xl p-5">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-sm text-gray-500">
                                System Administrators
                            </p>
                            <h2 className="text-3xl font-bold mt-2">
                                {adminUsers}
                            </h2>
                        </div>
                        <ShieldCheck size={25} className="text-purple-600" />
                    </div>
                </div>
            </div>

            <div className="bg-white border rounded-xl">
                <div className="p-4 border-b flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                    <div className="relative w-full sm:max-w-md">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search username, name, email or Chama..."
                            className="w-full border rounded-lg pl-10 pr-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <button
                        onClick={fetchUsers}
                        className="flex items-center justify-center gap-2 border rounded-lg px-3 py-2 hover:bg-gray-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-gray-500">
                        Loading platform users...
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="p-10 text-center text-gray-500">
                        No users found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 text-gray-500">
                                <tr>
                                    <th className="text-left p-4">User</th>
                                    <th className="text-left p-4">Email</th>
                                    <th className="text-left p-4">Role</th>
                                    <th className="text-left p-4">Chama Memberships</th>
                                    <th className="text-left p-4">Account Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUsers.map((user) => (
                                    <tr key={user.id} className="border-t hover:bg-gray-50">
                                        <td className="p-4">
                                            <div className="font-semibold text-gray-800">
                                                {user.first_name || user.last_name
                                                    ? `${user.first_name} ${user.last_name}`.trim()
                                                    : user.username}
                                            </div>
                                            <div className="text-xs text-gray-400">
                                                @{user.username}
                                            </div>
                                        </td>

                                        <td className="p-4 text-gray-600">
                                            <div className="flex items-center gap-2">
                                                <Mail size={14} />
                                                {user.email || "—"}
                                            </div>
                                        </td>

                                        <td className="p-4 text-gray-600">
                                            {getRole(user)}
                                        </td>

                                        <td className="p-4">
                                            {user.memberships?.length ? (
                                                <div className="space-y-1">
                                                    {user.memberships.map((membership) => (
                                                        <div
                                                            key={membership.id}
                                                            className="text-xs text-gray-600"
                                                        >
                                                            <span className="font-medium">
                                                                {membership.chama__name}
                                                            </span>
                                                            {" · "}
                                                            {membership.role}
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="text-gray-400">—</span>
                                            )}
                                        </td>

                                        <td className="p-4">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                                                user.is_active
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-red-100 text-red-700"
                                            }`}>
                                                {user.is_active ? "Active" : "Inactive"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
