
import { useEffect, useState } from "react";
import axios from "axios";
import {
    Building2,
    Plus,
    X,
    RefreshCw,
    MapPin,
    Search
} from "lucide-react";

const API_URL = "https://chamaahub.onrender.com/api/v1";

const initialForm = {
    name: "",
    description: "",
    registration_number: "",
    location: "",
    contact_email: "",
    contact_phone: "",
    is_active: true
};

export default function AdminChamas() {
    const [form, setForm] = useState(initialForm);
    const [chamas, setChamas] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        fetchChamas();
    }, []);

    const fetchChamas = async () => {
        setLoading(true);
        setError("");

        try {
            const token = localStorage.getItem("access");

            const response = await axios.get(
                `${API_URL}/admin/chamas/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = response.data;
            setChamas(Array.isArray(data) ? data : data.results || []);

        } catch (err) {
            console.error("FETCH CHAMAS ERROR:", err.response?.data);
            setError(
                err.response?.data?.detail ||
                "Unable to load registered Chamas."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const token = localStorage.getItem("access");

            await axios.post(
                `${API_URL}/admin/chamas/`,
                form,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setSuccess("Chama registered successfully.");
            setForm(initialForm);
            setShowForm(false);

            await fetchChamas();

        } catch (err) {
            const data = err.response?.data;

            setError(
                typeof data === "object"
                    ? Object.entries(data)
                        .map(([key, value]) =>
                            `${key}: ${Array.isArray(value) ? value.join(", ") : value}`
                        )
                        .join(" | ")
                    : "Unable to register Chama. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const filteredChamas = chamas.filter(chama =>
        `${chama.name} ${chama.registration_number || ""} ${chama.location || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h2 className="fw-bold">Chamas Management</h2>
                    <p className="text-secondary mb-0">
                        Register and manage Chamas across the platform.
                    </p>
                </div>

                <button
                    className="btn btn-primary d-flex align-items-center gap-2"
                    onClick={() => {
                        setShowForm(true);
                        setError("");
                        setSuccess("");
                    }}
                >
                    <Plus size={18} />
                    Register Chama
                </button>
            </div>

            {success && (
                <div className="alert alert-success">{success}</div>
            )}

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3">
                        <div className="d-flex align-items-center gap-3">
                            <div className="bg-primary-subtle rounded p-3">
                                <Building2 size={25} className="text-primary" />
                            </div>
                            <div>
                                <small className="text-secondary">Total Chamas</small>
                                <h3 className="fw-bold mb-0">
                                    {loading ? "..." : chamas.length}
                                </h3>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3">
                        <div className="d-flex align-items-center gap-3">
                            <div className="bg-success-subtle rounded p-3">
                                <Building2 size={25} className="text-success" />
                            </div>
                            <div>
                                <small className="text-secondary">Active Chamas</small>
                                <h3 className="fw-bold mb-0">
                                    {loading
                                        ? "..."
                                        : chamas.filter(item => item.is_active).length}
                                </h3>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3">
                        <div className="d-flex align-items-center gap-3">
                            <div className="bg-danger-subtle rounded p-3">
                                <Building2 size={25} className="text-danger" />
                            </div>
                            <div>
                                <small className="text-secondary">Inactive Chamas</small>
                                <h3 className="fw-bold mb-0">
                                    {loading
                                        ? "..."
                                        : chamas.filter(item => !item.is_active).length}
                                </h3>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card border-0 shadow-sm">
                <div className="p-3 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-3">
                    <h5 className="fw-bold mb-0">Registered Chamas</h5>

                    <div className="d-flex gap-2">
                        <div className="input-group" style={{ maxWidth: "260px" }}>
                            <span className="input-group-text bg-white">
                                <Search size={17} />
                            </span>
                            <input
                                className="form-control"
                                placeholder="Search Chamas..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>

                        <button
                            className="btn btn-light"
                            onClick={fetchChamas}
                            disabled={loading}
                            title="Refresh"
                        >
                            <RefreshCw size={18} />
                        </button>
                    </div>
                </div>

                <div className="table-responsive">
                    <table className="table align-middle mb-0">
                        <thead className="table-light">
                            <tr>
                                <th>Chama</th>
                                <th>Registration No.</th>
                                <th>Location</th>
                                <th>Contact</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-5">
                                        Loading Chamas...
                                    </td>
                                </tr>
                            ) : filteredChamas.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-5">
                                        No Chamas found.
                                    </td>
                                </tr>
                            ) : (
                                filteredChamas.map(chama => (
                                    <tr key={chama.id}>
                                        <td>
                                            <div className="fw-semibold">
                                                {chama.name}
                                            </div>
                                            <small className="text-secondary">
                                                {chama.description || "No description"}
                                            </small>
                                        </td>

                                        <td>
                                            {chama.registration_number || "—"}
                                        </td>

                                        <td>
                                            <span className="d-flex align-items-center gap-1">
                                                <MapPin size={15} />
                                                {chama.location || "—"}
                                            </span>
                                        </td>

                                        <td>
                                            <div>{chama.contact_phone || "—"}</div>
                                            <small className="text-secondary">
                                                {chama.contact_email || ""}
                                            </small>
                                        </td>

                                        <td>
                                            <span className={`badge ${
                                                chama.is_active
                                                    ? "bg-success-subtle text-success"
                                                    : "bg-danger-subtle text-danger"
                                            }`}>
                                                {chama.is_active ? "Active" : "Inactive"}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showForm && (
                <div
                    className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center p-3"
                    style={{
                        background: "rgba(0,0,0,0.5)",
                        zIndex: 1050
                    }}
                >
                    <div
                        className="card border-0 shadow p-4"
                        style={{
                            width: "100%",
                            maxWidth: "650px",
                            maxHeight: "90vh",
                            overflowY: "auto"
                        }}
                    >
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h4 className="fw-bold mb-0">Register Chama</h4>
                            <button
                                className="btn btn-light"
                                onClick={() => setShowForm(false)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label">Chama Name *</label>
                                    <input
                                        className="form-control"
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">Registration Number</label>
                                    <input
                                        className="form-control"
                                        name="registration_number"
                                        value={form.registration_number}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="col-12">
                                    <label className="form-label">Description</label>
                                    <textarea
                                        className="form-control"
                                        name="description"
                                        rows="3"
                                        value={form.description}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">Location</label>
                                    <input
                                        className="form-control"
                                        name="location"
                                        value={form.location}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">Contact Phone</label>
                                    <input
                                        className="form-control"
                                        name="contact_phone"
                                        value={form.contact_phone}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="col-12">
                                    <label className="form-label">Contact Email</label>
                                    <input
                                        type="email"
                                        className="form-control"
                                        name="contact_email"
                                        value={form.contact_email}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="d-flex justify-content-end gap-2 mt-4">
                                <button
                                    type="button"
                                    className="btn btn-light"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={saving}
                                >
                                    {saving ? "Registering..." : "Register Chama"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
