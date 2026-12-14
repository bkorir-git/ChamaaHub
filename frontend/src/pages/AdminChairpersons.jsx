
import { useEffect, useState } from "react";
import axios from "axios";
import {
    Users,
    Plus,
    Search,
    RefreshCw,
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

    // Always retrieve the latest access token.
    const getHeaders = () => {
        const token = localStorage.getItem("access");

        if (!token) {
            throw new Error("Your login session has expired. Please log in again.");
        }

        return {
            Authorization: `Bearer ${token}`,
        };
    };

    const fetchData = async () => {
        setLoading(true);
        setError("");

        try {
            const headers = getHeaders();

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
                err.message ||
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
        setForm((previous) => ({
            ...previous,
            [e.target.name]: e.target.value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.chama) {
            setError("Please select a Chama.");
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const headers = getHeaders();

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
                            `${key}: ${
                                Array.isArray(value)
                                    ? value.join(", ")
                                    : typeof value === "object"
                                    ? JSON.stringify(value)
                                    : value
                            }`
                        )
                        .join(" | ")
                    : err.message || "Failed to create Chairperson account.";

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
        name.split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")
            .toUpperCase();

    const openModal = () => {
        setError("");
        setSuccess("");
        setShowModal(true);
    };

    return (
        <div className="container-fluid py-3">

            {/* PAGE HEADER */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                <div>
                    <div className="d-flex align-items-center gap-2 text-primary small fw-semibold text-uppercase mb-2">
                        <ShieldCheck size={17} />
                        Platform Administration
                    </div>

                    <h2 className="fw-bold text-dark mb-1">
                        Chairpersons
                    </h2>

                    <p className="text-muted mb-0">
                        Manage leadership accounts and assignments across all Chamas.
                    </p>
                </div>

                <button
                    onClick={openModal}
                    className="btn btn-primary d-flex align-items-center justify-content-center gap-2 px-4 py-2 shadow-sm"
                >
                    <Plus size={18} />
                    Add Chairperson
                </button>
            </div>

            {/* NOTIFICATIONS */}
            {success && (
                <div className="alert alert-success d-flex align-items-center gap-2 border-0 shadow-sm">
                    <CheckCircle size={19} />
                    {success}
                    <button
                        className="btn-close ms-auto"
                        onClick={() => setSuccess("")}
                    />
                </div>
            )}

            {error && !showModal && (
                <div className="alert alert-danger d-flex align-items-center gap-2 border-0 shadow-sm">
                    <AlertCircle size={19} />
                    {error}
                    <button
                        className="btn-close ms-auto"
                        onClick={() => setError("")}
                    />
                </div>
            )}

            {/* STATISTICS */}
            <div className="row g-3 mb-4">
                <div className="col-12 col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body p-4 d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-muted small fw-semibold mb-2">
                                    Total Chairpersons
                                </p>
                                <h2 className="fw-bold mb-1">
                                    {chairpersons.length}
                                </h2>
                                <small className="text-muted">
                                    Registered leadership accounts
                                </small>
                            </div>
                            <div className="rounded-3 bg-primary bg-opacity-10 text-primary p-3">
                                <Users size={27} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body p-4 d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-muted small fw-semibold mb-2">
                                    Active Chairpersons
                                </p>
                                <h2 className="fw-bold mb-1">
                                    {activeChairpersons}
                                </h2>
                                <small className="text-muted">
                                    Currently active accounts
                                </small>
                            </div>
                            <div className="rounded-3 bg-success bg-opacity-10 text-success p-3">
                                <UserRound size={27} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body p-4 d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-muted small fw-semibold mb-2">
                                    Chamas Available
                                </p>
                                <h2 className="fw-bold mb-1">
                                    {chamas.length}
                                </h2>
                                <small className="text-muted">
                                    Groups available for assignment
                                </small>
                            </div>
                            <div className="rounded-3 bg-info bg-opacity-10 text-info p-3">
                                <Building2 size={27} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* CHAIRPERSON DIRECTORY */}
            <div className="card border-0 shadow-sm">
                <div className="card-header bg-white border-bottom py-3 px-4">
                    <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                        <div>
                            <h5 className="fw-bold mb-1">
                                Chairperson Directory
                            </h5>
                            <p className="text-muted small mb-0">
                                All registered Chairpersons on the platform.
                            </p>
                        </div>

                        <button
                            onClick={fetchData}
                            disabled={loading}
                            className="btn btn-outline-secondary btn-sm d-flex align-items-center justify-content-center gap-2 px-3"
                        >
                            <RefreshCw
                                size={15}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>
                    </div>
                </div>

                {/* SEARCH */}
                <div className="card-body border-bottom p-3">
                    <div className="input-group" style={{ maxWidth: "450px" }}>
                        <span className="input-group-text bg-light border-end-0">
                            <Search size={17} className="text-muted" />
                        </span>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name, username, email or Chama..."
                            className="form-control bg-light border-start-0"
                        />
                    </div>
                </div>

                {/* TABLE */}
                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary mb-3" role="status" />
                        <p className="text-muted mb-0">
                            Loading Chairperson directory...
                        </p>
                    </div>
                ) : filteredChairpersons.length === 0 ? (
                    <div className="text-center py-5 px-3">
                        <div className="rounded-circle bg-light d-inline-flex p-4 mb-3 text-secondary">
                            <Users size={32} />
                        </div>

                        <h6 className="fw-bold">No Chairpersons found</h6>

                        <p className="text-muted small mx-auto" style={{ maxWidth: "400px" }}>
                            {search
                                ? "Try another search term."
                                : "Create a Chairperson account and assign it to a Chama to get started."}
                        </p>

                        {!search && (
                            <button
                                onClick={openModal}
                                className="btn btn-primary btn-sm mt-2"
                            >
                                <Plus size={16} className="me-1" />
                                Add Chairperson
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th className="ps-4 py-3 small text-uppercase text-muted">Chairperson</th>
                                    <th className="py-3 small text-uppercase text-muted">Contact</th>
                                    <th className="py-3 small text-uppercase text-muted">Assigned Chama</th>
                                    <th className="py-3 small text-uppercase text-muted">Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredChairpersons.map((person) => (
                                    <tr key={person.id}>
                                        <td className="ps-4 py-3">
                                            <div className="d-flex align-items-center gap-3">
                                                <div
                                                    className="rounded-circle bg-primary bg-opacity-10 text-primary fw-bold d-flex align-items-center justify-content-center flex-shrink-0"
                                                    style={{ width: "42px", height: "42px", fontSize: "13px" }}
                                                >
                                                    {initials(person.full_name)}
                                                </div>
                                                <div>
                                                    <div className="fw-semibold text-dark">{person.full_name}</div>
                                                    <small className="text-muted">@{person.username || "—"}</small>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="py-3">
                                            <div className="d-flex align-items-center gap-2 text-dark small">
                                                <Mail size={14} className="text-muted" />
                                                {person.email || "—"}
                                            </div>
                                            <div className="d-flex align-items-center gap-2 text-muted small mt-1">
                                                <Phone size={13} />
                                                {person.phone_number || "—"}
                                            </div>
                                        </td>

                                        <td className="py-3">
                                            <div className="d-flex align-items-center gap-2 fw-medium text-dark">
                                                <Building2 size={16} className="text-muted" />
                                                {person.chama_name || "—"}
                                            </div>
                                        </td>

                                        <td className="py-3">
                                            <span
                                                className={`badge rounded-pill px-3 py-2 ${
                                                    person.status === "Active"
                                                        ? "bg-success bg-opacity-10 text-success"
                                                        : "bg-secondary bg-opacity-10 text-secondary"
                                                }`}
                                            >
                                                <span className="me-1">●</span>
                                                {person.status || "Unknown"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="card-footer bg-light border-top py-3 px-4">
                    <small className="text-muted">
                        Showing {filteredChairpersons.length} of {chairpersons.length} Chairpersons
                    </small>
                </div>
            </div>

            {/* CREATE CHAIRPERSON MODAL */}
            {showModal && (
                <div
                    className="modal d-block"
                    tabIndex="-1"
                    role="dialog"
                    style={{
                        backgroundColor: "rgba(15, 23, 42, 0.55)",
                        zIndex: 1055,
                    }}
                >
                    <div
                        className="modal-dialog modal-dialog-centered modal-lg"
                        style={{ maxHeight: "90vh" }}
                    >
                        <div
                            className="modal-content border-0 shadow-lg"
                            style={{
                                maxHeight: "90vh",
                                display: "flex",
                            }}
                        >
                            {/* MODAL HEADER */}
                            <div className="modal-header bg-light px-4 py-3 flex-shrink-0">
                                <div className="d-flex align-items-center gap-3">
                                    <div className="rounded-3 bg-primary bg-opacity-10 text-primary p-3">
                                        <UserPlus size={23} />
                                    </div>
                                    <div>
                                        <h5 className="modal-title fw-bold">
                                            Create Chairperson
                                        </h5>
                                        <small className="text-muted">
                                            Set up a leadership account for a Chama.
                                        </small>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="btn-close"
                                    aria-label="Close"
                                />
                            </div>

                            {/* FORM */}
                            <form
                                onSubmit={handleSubmit}
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    minHeight: 0,
                                    overflow: "hidden",
                                }}
                            >
                                {/* MODAL BODY */}
                                <div
                                    className="modal-body p-4"
                                    style={{
                                        overflowY: "auto",
                                        flex: "1 1 auto",
                                        minHeight: 0,
                                    }}
                                >
                                    {error && (
                                        <div className="alert alert-danger d-flex align-items-start gap-2">
                                            <AlertCircle size={18} className="flex-shrink-0 mt-1" />
                                            <div>{error}</div>
                                        </div>
                                    )}

                                    {/* PERSONAL INFORMATION */}
                                    <div className="mb-4">
                                        <h6 className="fw-bold text-primary mb-3 d-flex align-items-center gap-2">
                                            <UserRound size={17} />
                                            Personal Information
                                        </h6>

                                        <div className="row g-3">
                                            <div className="col-12">
                                                <label className="form-label fw-semibold small">Full Name</label>
                                                <input
                                                    name="full_name"
                                                    value={form.full_name}
                                                    onChange={handleChange}
                                                    required
                                                    placeholder="Enter full name"
                                                    className="form-control"
                                                />
                                            </div>

                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold small">Email Address</label>
                                                <input
                                                    type="email"
                                                    name="email"
                                                    value={form.email}
                                                    onChange={handleChange}
                                                    required
                                                    placeholder="name@example.com"
                                                    className="form-control"
                                                />
                                            </div>

                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold small">Phone Number</label>
                                                <input
                                                    name="phone_number"
                                                    value={form.phone_number}
                                                    onChange={handleChange}
                                                    required
                                                    placeholder="07XXXXXXXX"
                                                    className="form-control"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <hr className="text-muted" />

                                    {/* ACCOUNT CREDENTIALS */}
                                    <div className="mb-4">
                                        <h6 className="fw-bold text-primary mb-3 d-flex align-items-center gap-2">
                                            <ShieldCheck size={17} />
                                            Account Credentials
                                        </h6>

                                        <div className="row g-3">
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold small">Username</label>
                                                <input
                                                    name="username"
                                                    value={form.username}
                                                    onChange={handleChange}
                                                    required
                                                    placeholder="Choose username"
                                                    className="form-control"
                                                />
                                            </div>

                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold small">Password</label>
                                                <input
                                                    type="password"
                                                    name="password"
                                                    value={form.password}
                                                    onChange={handleChange}
                                                    required
                                                    minLength={8}
                                                    placeholder="Minimum 8 characters"
                                                    className="form-control"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <hr className="text-muted" />

                                    {/* CHAMA ASSIGNMENT */}
                                    <div>
                                        <h6 className="fw-bold text-primary mb-3 d-flex align-items-center gap-2">
                                            <Building2 size={17} />
                                            Chama Assignment
                                        </h6>

                                        <label className="form-label fw-semibold small">Select Chama</label>

                                        <select
                                            name="chama"
                                            value={form.chama}
                                            onChange={handleChange}
                                            required
                                            className="form-select"
                                        >
                                            <option value="">Choose a Chama</option>
                                            {chamas.map((chama) => (
                                                <option key={chama.id} value={chama.id}>
                                                    {chama.name}
                                                </option>
                                            ))}
                                        </select>

                                        {chamas.length === 0 && (
                                            <div className="alert alert-warning mt-2 py-2 small mb-0">
                                                No Chamas available. Create a Chama before assigning a Chairperson.
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* MODAL FOOTER */}
                                <div
                                    className="modal-footer bg-light px-4 py-3 flex-shrink-0"
                                    style={{ borderTop: "1px solid #dee2e6" }}
                                >
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="btn btn-outline-secondary px-4"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={saving || chamas.length === 0}
                                        className="btn btn-primary px-4 d-flex align-items-center gap-2"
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
                </div>
            )}
        </div>
    );
}
