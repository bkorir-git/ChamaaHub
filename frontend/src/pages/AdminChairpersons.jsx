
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
    Mail,
    Phone,
    CheckCircle,
    AlertCircle,
    ShieldCheck,
    UserPlus,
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

    const activeChairpersons = chairpersons.filter(
        (person) => person.status === "Active"
    ).length;

    const initials = (name = "") =>
        name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

    const inputClass =
        "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50";

    const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

    return (
        <div className="min-h-screen space-y-7 bg-[#f8fafc] p-1 sm:p-3">

            {/* PAGE HEADER */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-600">
                        <ShieldCheck size={15} />
                        Platform Administration
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                        Chairpersons
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Manage leadership accounts and assignments across all Chamas.
                    </p>
                </div>

                <button
                    onClick={() => {
                        setError("");
                        setSuccess("");
                        setShowModal(true);
                    }}
                    className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700"
                >
                    <Plus size={18} />
                    Add Chairperson
                </button>
            </div>

            {/* NOTIFICATIONS */}
            {success && (
                <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                    <CheckCircle size={19} />
                    {success}
                </div>
            )}

            {error && !showModal && (
                <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <AlertCircle size={19} />
                    {error}
                </div>
            )}

            {/* STATISTICS */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500">
                                Total Chairpersons
                            </p>
                            <h2 className="mt-3 text-3xl font-bold text-gray-900">
                                {chairpersons.length}
                            </h2>
                            <p className="mt-1 text-xs text-gray-400">
                                Registered leadership accounts
                            </p>
                        </div>

                        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                            <Users size={25} />
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500">
                                Active Chairpersons
                            </p>
                            <h2 className="mt-3 text-3xl font-bold text-gray-900">
                                {activeChairpersons}
                            </h2>
                            <p className="mt-1 text-xs text-gray-400">
                                Currently active accounts
                            </p>
                        </div>

                        <div className="rounded-xl bg-green-50 p-3 text-green-600">
                            <UserRound size={25} />
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500">
                                Chamas Available
                            </p>
                            <h2 className="mt-3 text-3xl font-bold text-gray-900">
                                {chamas.length}
                            </h2>
                            <p className="mt-1 text-xs text-gray-400">
                                Groups available for assignment
                            </p>
                        </div>

                        <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                            <Building2 size={25} />
                        </div>
                    </div>
                </div>
            </div>

            {/* DIRECTORY */}
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

                <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">
                            Chairperson Directory
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            All registered Chairpersons on the platform.
                        </p>
                    </div>

                    <button
                        onClick={fetchData}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                    >
                        <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                        Refresh
                    </button>
                </div>

                <div className="border-b border-gray-100 p-5">
                    <div className="relative max-w-md">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name, username, email or Chama..."
                            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="p-14 text-center text-sm text-gray-500">
                        Loading Chairperson directory...
                    </div>
                ) : filteredChairpersons.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                        <div className="mb-4 rounded-2xl bg-gray-100 p-5 text-gray-400">
                            <Users size={32} />
                        </div>

                        <h3 className="font-semibold text-gray-800">
                            No Chairpersons found
                        </h3>

                        <p className="mt-2 max-w-sm text-sm text-gray-500">
                            {search
                                ? "Try another search term."
                                : "Create a Chairperson account and assign it to a Chama to get started."}
                        </p>

                        {!search && (
                            <button
                                onClick={() => setShowModal(true)}
                                className="mt-5 flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                <Plus size={17} />
                                Add Chairperson
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">Chairperson</th>
                                    <th className="px-5 py-4 font-semibold">Contact</th>
                                    <th className="px-5 py-4 font-semibold">Assigned Chama</th>
                                    <th className="px-5 py-4 font-semibold">Status</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {filteredChairpersons.map((person) => (
                                    <tr
                                        key={person.id}
                                        className="transition hover:bg-gray-50"
                                    >
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
                                                    {initials(person.full_name)}
                                                </div>

                                                <div>
                                                    <p className="font-semibold text-gray-900">
                                                        {person.full_name}
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-gray-400">
                                                        @{person.username || "—"}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2 text-gray-600">
                                                <Mail size={14} className="text-gray-400" />
                                                {person.email || "—"}
                                            </div>
                                            <div className="mt-1 flex items-center gap-2 text-xs text-gray-400">
                                                <Phone size={13} />
                                                {person.phone_number || "—"}
                                            </div>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2 font-medium text-gray-700">
                                                <Building2 size={16} className="text-gray-400" />
                                                {person.chama_name || "—"}
                                            </div>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                                person.status === "Active"
                                                    ? "bg-green-50 text-green-700"
                                                    : "bg-gray-100 text-gray-600"
                                            }`}>
                                                <span className={`h-1.5 w-1.5 rounded-full ${
                                                    person.status === "Active"
                                                        ? "bg-green-500"
                                                        : "bg-gray-400"
                                                }`} />
                                                {person.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="border-t border-gray-100 bg-gray-50 px-5 py-3 text-xs text-gray-500">
                    Showing {filteredChairpersons.length} of {chairpersons.length} Chairpersons
                </div>
            </div>

            {/* CREATE MODAL */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-950/50 p-4 backdrop-blur-sm">

                    <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">

                        <div className="flex items-start justify-between border-b border-gray-100 bg-gray-50 px-6 py-5">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
                                    <UserPlus size={22} />
                                </div>

                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">
                                        Create Chairperson
                                    </h2>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Set up a leadership account for a Chama.
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={() => setShowModal(false)}
                                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-200 hover:text-gray-700"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6 p-6">

                            {error && (
                                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                                    {error}
                                </div>
                            )}

                            <div>
                                <div className="mb-4 flex items-center gap-2">
                                    <UserRound size={17} className="text-blue-600" />
                                    <h3 className="text-sm font-bold text-gray-800">
                                        Personal Information
                                    </h3>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <label className={labelClass}>Full Name</label>
                                        <input
                                            name="full_name"
                                            value={form.full_name}
                                            onChange={handleChange}
                                            required
                                            placeholder="Enter full name"
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>Email Address</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={form.email}
                                            onChange={handleChange}
                                            required
                                            placeholder="name@example.com"
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>Phone Number</label>
                                        <input
                                            name="phone_number"
                                            value={form.phone_number}
                                            onChange={handleChange}
                                            required
                                            placeholder="07XXXXXXXX"
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-gray-100 pt-5">
                                <div className="mb-4 flex items-center gap-2">
                                    <ShieldCheck size={17} className="text-blue-600" />
                                    <h3 className="text-sm font-bold text-gray-800">
                                        Account Credentials
                                    </h3>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className={labelClass}>Username</label>
                                        <input
                                            name="username"
                                            value={form.username}
                                            onChange={handleChange}
                                            required
                                            placeholder="Choose username"
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>Password</label>
                                        <input
                                            type="password"
                                            name="password"
                                            value={form.password}
                                            onChange={handleChange}
                                            required
                                            minLength={8}
                                            placeholder="Minimum 8 characters"
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-gray-100 pt-5">
                                <div className="mb-4 flex items-center gap-2">
                                    <Building2 size={17} className="text-blue-600" />
                                    <h3 className="text-sm font-bold text-gray-800">
                                        Chama Assignment
                                    </h3>
                                </div>

                                <label className={labelClass}>
                                    Select Chama
                                </label>

                                <select
                                    name="chama"
                                    value={form.chama}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                >
                                    <option value="">Choose a Chama</option>
                                    {chamas.map((chama) => (
                                        <option key={chama.id} value={chama.id}>
                                            {chama.name}
                                        </option>
                                    ))}
                                </select>

                                {chamas.length === 0 && (
                                    <p className="mt-2 text-xs text-amber-700">
                                        No Chamas available. Create a Chama before assigning a Chairperson.
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving || chamas.length === 0}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {saving ? (
                                        <>
                                            <RefreshCw size={16} className="animate-spin" />
                                            Creating...
                                        </>
                                    ) : (
                                        <>
                                            <Plus size={17} />
                                            Create Chairperson
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
