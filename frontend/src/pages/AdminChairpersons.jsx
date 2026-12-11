
import { useEffect, useState } from "react";
import axios from "axios";
import {
    Users,
    Plus,
    Search,
    RefreshCw,
    X,
    UserRound,
    Building2,
    Phone,
    Mail,
    CheckCircle,
    AlertCircle,
} from "lucide-react";

const API_URL = "https://chamaahub.onrender.com/api/v1";

export default function AdminChairpersons() {
    const [chairpersons, setChairpersons] = useState([]);
    const [chamas, setChamas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [form, setForm] = useState({
        full_name: "",
        username: "",
        password: "",
        phone_number: "",
        email: "",
        chama: "",
    });

    const headers = {
        Authorization: `Bearer ${localStorage.getItem("access")}`,
    };

    const fetchData = async () => {
        setLoading(true);
        setError("");

        try {
            const [chairpersonResponse, chamaResponse] = await Promise.all([
                axios.get(`${API_URL}/admin/chairpersons/`, { headers }),
                axios.get(`${API_URL}/admin/chamas/`, { headers }),
            ]);

            const chairpersonData = chairpersonResponse.data;
            const chamaData = chamaResponse.data;

            setChairpersons(
                Array.isArray(chairpersonData)
                    ? chairpersonData
                    : chairpersonData.results || []
            );

            setChamas(
                Array.isArray(chamaData)
                    ? chamaData
                    : chamaData.results || []
            );
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load Chairperson records."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        setSuccess("");

        try {
            await axios.post(
                `${API_URL}/admin/chairpersons/`,
                {
                    ...form,
                    chama: Number(form.chama),
                },
                { headers }
            );

            setSuccess("Chairperson account created successfully.");

            setForm({
                full_name: "",
                username: "",
                password: "",
                phone_number: "",
                email: "",
                chama: "",
            });

            setShowModal(false);
            await fetchData();
        } catch (err) {
            const data = err.response?.data;
            const message =
                typeof data === "string"
                    ? data
                    : data
                    ? Object.entries(data)
                        .map(([key, value]) =>
                            `${key}: ${Array.isArray(value) ? value.join(", ") : value}`
                        )
                        .join(" | ")
                    : "Failed to create Chairperson account.";

            setError(message);
        } finally {
            setSaving(false);
        }
    };

    const filteredChairpersons = chairpersons.filter((person) => {
        const query = search.toLowerCase();

        return (
            person.full_name?.toLowerCase().includes(query) ||
            person.username?.toLowerCase().includes(query) ||
            person.email?.toLowerCase().includes(query) ||
            person.chama_name?.toLowerCase().includes(query) ||
            person.phone_number?.toLowerCase().includes(query)
        );
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Chairpersons
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Manage Chairperson accounts across all Chamas.
                    </p>
                </div>

                <button
                    onClick={() => {
                        setError("");
                        setSuccess("");
                        setShowModal(true);
                    }}
                    className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg"
                >
                    <Plus size={18} />
                    Add Chairperson
                </button>
            </div>

            {success && (
                <div className="flex items-center gap-2 bg-green-50 text-green-700 p-3 rounded-lg text-sm">
                    <CheckCircle size={18} />
                    {success}
                </div>
            )}

            {error && !showModal && (
                <div className="flex items-center gap-2 bg-red-50 text-red-700 p-3 rounded-lg text-sm">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white border rounded-xl p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">
                                Total Chairpersons
                            </p>
                            <h2 className="text-3xl font-bold text-gray-800 mt-2">
                                {chairpersons.length}
                            </h2>
                        </div>
                        <div className="bg-blue-50 text-blue-600 p-3 rounded-lg">
                            <Users size={24} />
                        </div>
                    </div>
                </div>

                <div className="bg-white border rounded-xl p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">
                                Chamas Available
                            </p>
                            <h2 className="text-3xl font-bold text-gray-800 mt-2">
                                {chamas.length}
                            </h2>
                        </div>
                        <div className="bg-purple-50 text-purple-600 p-3 rounded-lg">
                            <Building2 size={24} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white border rounded-xl">
                <div className="p-4 border-b flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                    <div className="relative w-full sm:max-w-sm">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search Chairpersons..."
                            className="w-full border rounded-lg pl-10 pr-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <button
                        onClick={fetchData}
                        className="flex items-center justify-center gap-2 border px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-gray-500">
                        Loading Chairpersons...
                    </div>
                ) : filteredChairpersons.length === 0 ? (
                    <div className="p-10 text-center text-gray-500">
                        No Chairpersons found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 text-gray-500">
                                <tr>
                                    <th className="text-left p-4">Chairperson</th>
                                    <th className="text-left p-4">Username</th>
                                    <th className="text-left p-4">Assigned Chama</th>
                                    <th className="text-left p-4">Contact</th>
                                    <th className="text-left p-4">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredChairpersons.map((person) => (
                                    <tr
                                        key={person.id}
                                        className="border-t hover:bg-gray-50"
                                    >
                                        <td className="p-4 font-medium text-gray-800">
                                            {person.full_name}
                                        </td>
                                        <td className="p-4 text-gray-600">
                                            {person.username || "—"}
                                        </td>
                                        <td className="p-4 text-gray-600">
                                            {person.chama_name || "—"}
                                        </td>
                                        <td className="p-4 text-gray-600">
                                            <div>{person.email || "—"}</div>
                                            <div className="text-xs text-gray-400">
                                                {person.phone_number || ""}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                                                person.status === "Active"
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-gray-100 text-gray-600"
                                            }`}>
                                                {person.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showModal && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between p-5 border-b">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">
                                    Create Chairperson
                                </h2>
                                <p className="text-sm text-gray-500 mt-1">
                                    Create an account and assign it to a Chama.
                                </p>
                            </div>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-gray-500 hover:text-gray-800"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-5 space-y-4">
                            {error && (
                                <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">
                                    {error}
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Full Name
                                    </label>
                                    <input
                                        name="full_name"
                                        value={form.full_name}
                                        onChange={handleChange}
                                        required
                                        className="w-full border rounded-lg p-2.5"
                                        placeholder="Full name"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Username
                                    </label>
                                    <input
                                        name="username"
                                        value={form.username}
                                        onChange={handleChange}
                                        required
                                        className="w-full border rounded-lg p-2.5"
                                        placeholder="Login username"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Password
                                    </label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={form.password}
                                        onChange={handleChange}
                                        required
                                        minLength={8}
                                        className="w-full border rounded-lg p-2.5"
                                        placeholder="At least 8 characters"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Phone Number
                                    </label>
                                    <input
                                        name="phone_number"
                                        value={form.phone_number}
                                        onChange={handleChange}
                                        required
                                        className="w-full border rounded-lg p-2.5"
                                        placeholder="Phone number"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        required
                                        className="w-full border rounded-lg p-2.5"
                                        placeholder="Email address"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Assign Chama
                                    </label>
                                    <select
                                        name="chama"
                                        value={form.chama}
                                        onChange={handleChange}
                                        required
                                        className="w-full border rounded-lg p-2.5 bg-white"
                                    >
                                        <option value="">Select Chama</option>
                                        {chamas.map((chama) => (
                                            <option
                                                key={chama.id}
                                                value={chama.id}
                                            >
                                                {chama.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {chamas.length === 0 && (
                                <p className="text-sm text-amber-700">
                                    Create a Chama before adding a Chairperson.
                                </p>
                            )}

                            <div className="flex justify-end gap-3 pt-4 border-t">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 border rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving || chamas.length === 0}
                                    className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {saving ? "Creating..." : "Create Chairperson"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
