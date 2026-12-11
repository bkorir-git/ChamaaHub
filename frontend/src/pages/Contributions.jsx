
import { useEffect, useState } from "react";
import axios from "axios";
import {
    Wallet,
    Clock,
    AlertCircle,
    Search,
    RefreshCw,
    Plus,
    X,
    CheckCircle,
    XCircle,
    ShieldCheck
} from "lucide-react";

import PageHeader from "../components/PageHeader";

const API_URL = "http://127.0.0.1:8000/api/v1/";

export default function Contributions() {
    const [contributions, setContributions] = useState([]);
    const [members, setMembers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [reviewingId, setReviewingId] = useState(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [formData, setFormData] = useState({
        membership: "",
        contribution_type: "Monthly",
        amount: "",
        due_date: "",
        notes: ""
    });

    const token = localStorage.getItem("access");

    const headers = {
        Authorization: `Bearer ${token}`
    };

    const fetchData = async () => {
        setLoading(true);
        setError("");

        try {
            const [contributionResponse, memberResponse] =
                await Promise.all([
                    axios.get(`${API_URL}contributions/`, { headers }),
                    axios.get(`${API_URL}members/`, { headers })
                ]);

            const contributionData = contributionResponse.data;
            const memberData = memberResponse.data;

            setContributions(
                Array.isArray(contributionData)
                    ? contributionData
                    : contributionData.results || []
            );

            setMembers(
                Array.isArray(memberData)
                    ? memberData
                    : memberData.results || []
            );
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.detail ||
                "Unable to load contribution records. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            await axios.post(
                `${API_URL}contributions/create/`,
                {
                    membership: Number(formData.membership),
                    contribution_type: formData.contribution_type,
                    amount: formData.amount,
                    due_date: formData.due_date,
                    notes: formData.notes
                },
                { headers }
            );

            setSuccess("Contribution recorded successfully!");

            setFormData({
                membership: "",
                contribution_type: "Monthly",
                amount: "",
                due_date: "",
                notes: ""
            });

            setShowForm(false);

            await fetchData();
        } catch (err) {
            console.error(err);

            const responseData = err.response?.data;

            setError(
                typeof responseData === "string"
                    ? responseData
                    : responseData?.detail ||
                    "Failed to record contribution. Check the details and try again."
            );
        } finally {
            setSaving(false);
        }
    };

    // Review a submitted cash contribution.
    const handleCashReview = async (contributionId, decision) => {
        const action = decision === "Approved" ? "approve" : "reject";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} this cash contribution?`
        );

        if (!confirmed) return;

        setReviewingId(contributionId);
        setError("");
        setSuccess("");

        try {
            const response = await axios.post(
                `${API_URL}contributions/${contributionId}/cash-review/`,
                { decision },
                { headers }
            );

            setSuccess(
                response.data.message ||
                `Cash contribution ${action}d successfully.`
            );

            await fetchData();
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.detail ||
                `Failed to ${action} cash contribution. Please try again.`
            );
        } finally {
            setReviewingId(null);
        }
    };

    const paidContributions = contributions.filter(
        item => item.status === "Paid"
    );

    const pendingContributions = contributions.filter(
        item => item.status === "Pending"
    );

    const overdueContributions = contributions.filter(
        item => item.status === "Overdue"
    );

    const submittedCashContributions = contributions.filter(
        item =>
            item.payment_method === "Cash" &&
            item.status === "Submitted"
    );

    const paidAmount = paidContributions.reduce(
        (total, item) => total + Number(item.amount || 0), 0
    );

    const pendingAmount = pendingContributions.reduce(
        (total, item) => total + Number(item.amount || 0), 0
    );

    const overdueAmount = overdueContributions.reduce(
        (total, item) => total + Number(item.amount || 0), 0
    );

    const filteredContributions = contributions.filter(item => {
        const memberName = item.member_name || "";

        const matchesSearch = memberName
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "All" ||
            item.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const formatAmount = amount =>
        `KES ${Number(amount || 0).toLocaleString("en-KE", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    const formatDate = date => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-KE", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const getStatusClass = status => {
        switch (status) {
            case "Paid":
                return "bg-success-subtle text-success";
            case "Pending":
                return "bg-warning-subtle text-warning-emphasis";
            case "Submitted":
                return "bg-info-subtle text-info-emphasis";
            case "Overdue":
                return "bg-danger-subtle text-danger";
            case "Rejected":
                return "bg-danger-subtle text-danger";
            case "Waived":
                return "bg-secondary-subtle text-secondary";
            default:
                return "bg-light text-dark";
        }
    };

    return (
        <div>
            <PageHeader
                title="Contributions"
                description="Track member savings and contribution payments."
            />

            {error && (
                <div className="alert alert-danger d-flex justify-content-between align-items-center">
                    <span>{error}</span>
                    <button
                        className="btn-close"
                        onClick={() => setError("")}
                    />
                </div>
            )}

            {success && (
                <div className="alert alert-success d-flex justify-content-between align-items-center">
                    <span>{success}</span>
                    <button
                        className="btn-close"
                        onClick={() => setSuccess("")}
                    />
                </div>
            )}

            {/* Summary cards */}

            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3 h-100">
                        <div className="d-flex justify-content-between">
                            <div>
                                <p className="text-secondary mb-1">
                                    Total Collected
                                </p>
                                <h4 className="fw-bold">
                                    {formatAmount(paidAmount)}
                                </h4>
                                <small className="text-success">
                                    {paidContributions.length} paid records
                                </small>
                            </div>
                            <Wallet size={28} className="text-success" />
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3 h-100">
                        <div className="d-flex justify-content-between">
                            <div>
                                <p className="text-secondary mb-1">
                                    Pending Contributions
                                </p>
                                <h4 className="fw-bold">
                                    {formatAmount(pendingAmount)}
                                </h4>
                                <small className="text-warning">
                                    {pendingContributions.length} pending records
                                </small>
                            </div>
                            <Clock size={28} className="text-warning" />
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3 h-100">
                        <div className="d-flex justify-content-between">
                            <div>
                                <p className="text-secondary mb-1">
                                    Overdue Contributions
                                </p>
                                <h4 className="fw-bold">
                                    {formatAmount(overdueAmount)}
                                </h4>
                                <small className="text-danger">
                                    {overdueContributions.length} overdue records
                                </small>
                            </div>
                            <AlertCircle size={28} className="text-danger" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Cash approval notice */}

            {submittedCashContributions.length > 0 && (
                <div className="card border-0 shadow-sm p-3 mb-4">
                    <div className="d-flex align-items-center gap-3">
                        <div className="rounded-circle bg-info-subtle p-3">
                            <ShieldCheck size={24} className="text-info" />
                        </div>

                        <div>
                            <h6 className="fw-bold mb-1">
                                Cash Payments Awaiting Approval
                            </h6>
                            <p className="text-secondary mb-0">
                                {submittedCashContributions.length} cash contribution(s)
                                require your review.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Record contribution form */}

            {showForm && (
                <div className="card border-0 shadow-sm p-4 mb-4">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <div>
                            <h5 className="fw-bold mb-1">
                                Record New Contribution
                            </h5>
                            <p className="text-secondary mb-0">
                                Create a contribution record for a member.
                            </p>
                        </div>

                        <button
                            className="btn btn-light"
                            onClick={() => setShowForm(false)}
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label">
                                    Select Member
                                </label>

                                <select
                                    name="membership"
                                    className="form-select"
                                    value={formData.membership}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        Choose a member
                                    </option>

                                    {members.map(member => (
                                        <option
                                            key={member.id}
                                            value={member.id}
                                        >
                                            {member.full_name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">
                                    Contribution Type
                                </label>

                                <select
                                    name="contribution_type"
                                    className="form-select"
                                    value={formData.contribution_type}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="Monthly">Monthly</option>
                                    <option value="Registration">Registration</option>
                                    <option value="Special">Special</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">
                                    Amount (KES)
                                </label>

                                <input
                                    type="number"
                                    name="amount"
                                    className="form-control"
                                    placeholder="Enter amount"
                                    min="0.01"
                                    step="0.01"
                                    value={formData.amount}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">
                                    Due Date
                                </label>

                                <input
                                    type="date"
                                    name="due_date"
                                    className="form-control"
                                    value={formData.due_date}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-12">
                                <label className="form-label">
                                    Notes (Optional)
                                </label>

                                <textarea
                                    name="notes"
                                    className="form-control"
                                    rows="3"
                                    placeholder="Additional information..."
                                    value={formData.notes}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="col-12 d-flex gap-2">
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : "Save Contribution"}
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-light"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            )}

            {/* Contribution records */}

            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                        <div>
                            <h5 className="fw-bold mb-1">
                                Contribution Records
                            </h5>
                            <p className="text-secondary mb-0">
                                View and manage member contribution records.
                            </p>
                        </div>

                        <div className="d-flex gap-2">
                            <button
                                className="btn btn-outline-secondary"
                                onClick={fetchData}
                                disabled={loading}
                            >
                                <RefreshCw size={16} className="me-1" />
                                Refresh
                            </button>

                            <button
                                className="btn btn-primary"
                                onClick={() => {
                                    setError("");
                                    setSuccess("");
                                    setShowForm(true);
                                }}
                            >
                                <Plus size={17} className="me-1" />
                                Record Contribution
                            </button>
                        </div>
                    </div>

                    <div className="row g-2 mb-3">
                        <div className="col-md-7">
                            <div className="input-group">
                                <span className="input-group-text bg-white">
                                    <Search size={17} />
                                </span>

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search member..."
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="col-md-5">
                            <select
                                className="form-select"
                                value={statusFilter}
                                onChange={e => setStatusFilter(e.target.value)}
                            >
                                <option value="All">All statuses</option>
                                <option value="Paid">Paid</option>
                                <option value="Pending">Pending</option>
                                <option value="Submitted">Submitted</option>
                                <option value="Overdue">Overdue</option>
                                <option value="Rejected">Rejected</option>
                                <option value="Waived">Waived</option>
                            </select>
                        </div>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" />
                            <p className="text-secondary mt-2">
                                Loading contributions...
                            </p>
                        </div>
                    ) : filteredContributions.length === 0 ? (
                        <div className="text-center py-5">
                            <Wallet size={40} className="text-secondary mb-3" />
                            <h6>No contribution records found</h6>
                            <p className="text-secondary mb-0">
                                Records will appear here once contributions are created.
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Member</th>
                                        <th>Type</th>
                                        <th>Amount</th>
                                        <th>Due Date</th>
                                        <th>Payment Date</th>
                                        <th>Method</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredContributions.map(item => (
                                        <tr key={item.id}>
                                            <td className="fw-semibold">
                                                {item.member_name || "Unknown"}
                                            </td>

                                            <td>{item.contribution_type}</td>

                                            <td className="fw-semibold">
                                                {formatAmount(item.amount)}
                                            </td>

                                            <td>{formatDate(item.due_date)}</td>

                                            <td>{formatDate(item.payment_date)}</td>

                                            <td>
                                                {item.payment_method || "—"}
                                            </td>

                                            <td>
                                                <span className={`badge rounded-pill ${getStatusClass(item.status)}`}>
                                                    {item.status}
                                                </span>
                                            </td>

                                            <td>
                                                {item.payment_method === "Cash" &&
                                                    item.status === "Submitted" ? (
                                                    <div className="d-flex gap-2">
                                                        <button
                                                            className="btn btn-sm btn-success"
                                                            title="Approve cash payment"
                                                            disabled={reviewingId === item.id}
                                                            onClick={() =>
                                                                handleCashReview(item.id, "Approved")
                                                            }
                                                        >
                                                            {reviewingId === item.id ? (
                                                                <span className="spinner-border spinner-border-sm" />
                                                            ) : (
                                                                <CheckCircle size={16} />
                                                            )}
                                                            <span className="ms-1">Approve</span>
                                                        </button>

                                                        <button
                                                            className="btn btn-sm btn-outline-danger"
                                                            title="Reject cash payment"
                                                            disabled={reviewingId === item.id}
                                                            onClick={() =>
                                                                handleCashReview(item.id, "Rejected")
                                                            }
                                                        >
                                                            <XCircle size={16} />
                                                            <span className="ms-1">Reject</span>
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className="text-secondary small">—</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="text-secondary small mt-3">
                        Showing {filteredContributions.length} of {contributions.length} contribution records.
                    </div>
                </div>
            </div>
        </div>
    );
}
