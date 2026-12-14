
import { useEffect, useState } from "react";
import axios from "axios";
import PageHeader from "../components/PageHeader";
import {
    Search,
    Eye,
    UserPlus,
    X,
    RefreshCw,
    UserCheck,
    UserX,
} from "lucide-react";

// API base URL
const API_URL = (
    import.meta.env.VITE_API_URL || "https://chamaahub.onrender.com/api/v1"
).replace(/\/+$/, "") + "/";

export default function Members() {
    const [members, setMembers] = useState([]);
    const [chamaId, setChamaId] = useState(null);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [showModal, setShowModal] = useState(false);
    const [selectedMember, setSelectedMember] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [updatingMemberId, setUpdatingMemberId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [form, setForm] = useState({
        full_name: "",
        username: "",
        password: "",
        phone_number: "",
        email: "",
        role: "Member",
    });

    const getHeaders = () => ({
        Authorization: `Bearer ${localStorage.getItem("access")}`,
    });

    // Fetch members
    const fetchMembers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                `${API_URL}members/`,
                { headers: getHeaders() }
            );

            const data = response.data.results || response.data;

            setMembers(data.map(member => ({
                id: member.id,
                name: member.full_name,
                phone: member.phone_number,
                email: member.email,
                role: member.role,
                status: member.status,
                username: member.user,
            })));

        } catch (err) {
            console.error("Members error:", err);

            setError(
                err.response?.data?.detail ||
                "Could not load members. Please log in again."
            );
        } finally {
            setLoading(false);
        }
    };

    // Fetch Chama associated with logged-in user
    const fetchChama = async () => {
        try {
            const response = await axios.get(
                `${API_URL}chamas/`,
                { headers: getHeaders() }
            );

            const data = response.data.results || response.data;

            if (data.length > 0) {
                setChamaId(data[0].id);
            } else {
                setChamaId(null);
            }

        } catch (err) {
            console.error("Could not load Chama:", err);
        }
    };

    useEffect(() => {
        fetchMembers();
        fetchChama();
    }, []);

    // Activate or deactivate a member
    const handleStatusChange = async (member) => {
        const newStatus = member.status === "Active"
            ? "Inactive"
            : "Active";

        const action = newStatus === "Active"
            ? "activate"
            : "deactivate";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} ${member.name}?`
        );

        if (!confirmed) return;

        try {
            setUpdatingMemberId(member.id);
            setError("");
            setSuccess("");

            await axios.patch(
                `${API_URL}members/${member.id}/update-status/`,
                { status: newStatus },
                { headers: getHeaders() }
            );

            setSuccess(
                `${member.name} has been ${newStatus === "Active" ? "activated" : "deactivated"} successfully.`
            );

            await fetchMembers();

            setTimeout(() => setSuccess(""), 5000);

        } catch (err) {
            console.error("Member status update error:", err);

            setError(
                err.response?.data?.detail ||
                "Could not update member status."
            );
        } finally {
            setUpdatingMemberId(null);
        }
    };

    const activeCount = members.filter(
        member => member.status === "Active"
    ).length;

    const inactiveCount = members.filter(
        member => member.status === "Inactive"
    ).length;

    const filteredMembers = members.filter(member => {
        const searchTerm = search.toLowerCase();

        const matchesSearch =
            (member.name || "").toLowerCase().includes(searchTerm) ||
            (member.phone || "").includes(search) ||
            (member.email || "").toLowerCase().includes(searchTerm);

        const matchesFilter =
            filter === "All" || member.status === filter;

        return matchesSearch && matchesFilter;
    });

    const openAddModal = () => {
        setForm({
            full_name: "",
            username: "",
            password: "",
            phone_number: "",
            email: "",
            role: "Member",
        });

        setError("");
        setSuccess("");
        setShowModal(true);
    };

    // Create member account
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!chamaId) {
            setError("No Chama was found for your account.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const payload = {
                ...form,
                chama: chamaId,
            };

            await axios.post(
                `${API_URL}create-account/`,
                payload,
                { headers: getHeaders() }
            );

            setShowModal(false);

            setSuccess(
                `${form.full_name} has been added successfully!`
            );

            await fetchMembers();

            setTimeout(() => setSuccess(""), 5000);

        } catch (err) {
            console.error("Create member error:", err);

            const data = err.response?.data;

            if (data?.detail) {
                setError(data.detail);
            } else if (data) {
                setError(
                    Object.entries(data)
                        .map(([field, messages]) =>
                            `${field}: ${
                                Array.isArray(messages)
                                    ? messages.join(", ")
                                    : messages
                            }`
                        )
                        .join(" | ")
                );
            } else {
                setError("Could not connect to the server.");
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <div>
            <PageHeader
                title="Members"
                description="Manage your Chama members and their roles."
                action="+ Add Member"
                onAction={openAddModal}
            />

            {success && (
                <div className="alert alert-success">
                    {success}
                </div>
            )}

            {error && !showModal && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {/* Statistics */}
            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3">
                        <small className="text-secondary">
                            Total Members
                        </small>
                        <h3 className="fw-bold mb-0">
                            {members.length}
                        </h3>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3">
                        <small className="text-secondary">
                            Active Members
                        </small>
                        <h3 className="fw-bold text-success mb-0">
                            {activeCount}
                        </h3>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3">
                        <small className="text-secondary">
                            Inactive Members
                        </small>
                        <h3 className="fw-bold text-secondary mb-0">
                            {inactiveCount}
                        </h3>
                    </div>
                </div>
            </div>

            {/* Member Directory */}
            <div className="card border-0 shadow-sm p-3">
                <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-3">
                    <h5 className="fw-bold mb-0">
                        Member Directory
                    </h5>

                    <div className="d-flex gap-2 flex-wrap">
                        <div className="input-group">
                            <span className="input-group-text bg-white">
                                <Search size={17} />
                            </span>

                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search members..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>

                        <select
                            className="form-select"
                            value={filter}
                            onChange={e => setFilter(e.target.value)}
                        >
                            <option value="All">All Status</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>

                        <button
                            className="btn btn-outline-secondary"
                            onClick={fetchMembers}
                            disabled={loading}
                            title="Refresh members"
                        >
                            <RefreshCw
                                size={16}
                                className={loading ? "spin" : ""}
                            />
                        </button>
                    </div>
                </div>

                <div className="table-responsive">
                    <table className="table align-middle">
                        <thead className="table-light">
                            <tr>
                                <th>Member</th>
                                <th>Phone</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-4">
                                        Loading members...
                                    </td>
                                </tr>
                            ) : filteredMembers.length > 0 ? (
                                filteredMembers.map(member => (
                                    <tr key={member.id}>
                                        <td>
                                            <strong>{member.name}</strong>
                                            <small className="d-block text-secondary">
                                                {member.email || "No email provided"}
                                            </small>
                                        </td>

                                        <td>{member.phone}</td>

                                        <td>
                                            <span className="badge bg-primary-subtle text-primary">
                                                {member.role}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={`badge ${
                                                member.status === "Active"
                                                    ? "bg-success-subtle text-success"
                                                    : "bg-secondary-subtle text-secondary"
                                            }`}>
                                                {member.status}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="d-flex gap-2">
                                                <button
                                                    className="btn btn-sm btn-outline-primary"
                                                    title="View member"
                                                    onClick={() => setSelectedMember(member)}
                                                >
                                                    <Eye size={16} />
                                                </button>

                                                <button
                                                    className={`btn btn-sm ${
                                                        member.status === "Active"
                                                            ? "btn-outline-danger"
                                                            : "btn-outline-success"
                                                    }`}
                                                    title={
                                                        member.status === "Active"
                                                            ? "Deactivate member"
                                                            : "Activate member"
                                                    }
                                                    onClick={() => handleStatusChange(member)}
                                                    disabled={updatingMemberId === member.id}
                                                >
                                                    {updatingMemberId === member.id ? (
                                                        <RefreshCw size={16} className="spin" />
                                                    ) : member.status === "Active" ? (
                                                        <UserX size={16} />
                                                    ) : (
                                                        <UserCheck size={16} />
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="text-center py-4 text-secondary">
                                        No members found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="text-secondary small mt-2">
                    Showing {filteredMembers.length} of {members.length} members
                </div>
            </div>

            {/* Add Member Modal */}
            {showModal && (
                <div className="modal-backdrop-custom">
                    <div className="member-modal">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <div>
                                <h5 className="fw-bold mb-1">
                                    Create User Account
                                </h5>
                                <small className="text-secondary">
                                    Add a new person to your Chama.
                                </small>
                            </div>

                            <button
                                className="btn btn-light btn-sm"
                                onClick={() => setShowModal(false)}
                                type="button"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {error && (
                            <div className="alert alert-danger">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label className="form-label">Full Name</label>
                                <input
                                    className="form-control"
                                    value={form.full_name}
                                    onChange={e => setForm({
                                        ...form,
                                        full_name: e.target.value
                                    })}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Username</label>
                                <input
                                    className="form-control"
                                    value={form.username}
                                    onChange={e => setForm({
                                        ...form,
                                        username: e.target.value
                                    })}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">
                                    Temporary Password
                                </label>
                                <input
                                    className="form-control"
                                    type="password"
                                    minLength="8"
                                    autoComplete="new-password"
                                    value={form.password}
                                    onChange={e => setForm({
                                        ...form,
                                        password: e.target.value
                                    })}
                                    required
                                />
                                <small className="text-secondary">
                                    Must contain at least 8 characters.
                                </small>
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Phone Number</label>
                                <input
                                    className="form-control"
                                    type="tel"
                                    value={form.phone_number}
                                    onChange={e => setForm({
                                        ...form,
                                        phone_number: e.target.value
                                    })}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Email Address</label>
                                <input
                                    className="form-control"
                                    type="email"
                                    value={form.email}
                                    onChange={e => setForm({
                                        ...form,
                                        email: e.target.value
                                    })}
                                />
                            </div>

                            <div className="mb-4">
                                <label className="form-label">Assign Role</label>
                                <select
                                    className="form-select"
                                    value={form.role}
                                    onChange={e => setForm({
                                        ...form,
                                        role: e.target.value
                                    })}
                                >
                                    <option value="Member">Member</option>
                                    <option value="Treasurer">Treasurer</option>
                                    <option value="Secretary">Secretary</option>
                                </select>
                                <small className="text-secondary">
                                    Chairperson accounts can only be created by a system administrator.
                                </small>
                            </div>

                            <div className="d-flex justify-content-end gap-2">
                                <button
                                    type="button"
                                    className="btn btn-light"
                                    onClick={() => setShowModal(false)}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={saving || !chamaId}
                                >
                                    <UserPlus size={16} className="me-1" />
                                    {saving ? "Creating..." : "Create Account"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* View Member */}
            {selectedMember && (
                <div className="modal-backdrop-custom">
                    <div className="member-modal">
                        <div className="d-flex justify-content-between mb-3">
                            <h5 className="fw-bold">Member Details</h5>

                            <button
                                className="btn btn-light btn-sm"
                                onClick={() => setSelectedMember(null)}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <p>
                            <strong>Name:</strong> {selectedMember.name}
                        </p>
                        <p>
                            <strong>Phone:</strong> {selectedMember.phone}
                        </p>
                        <p>
                            <strong>Email:</strong> {selectedMember.email || "Not provided"}
                        </p>
                        <p>
                            <strong>Role:</strong> {selectedMember.role}
                        </p>
                        <p>
                            <strong>Status:</strong> {selectedMember.status}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
