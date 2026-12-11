
import { useEffect, useState } from "react";
import axios from "axios";
import {
    HandCoins,
    Wallet,
    CheckCircle,
    Clock,
    Plus,
    RefreshCw,
    Search,
    AlertCircle,
    XCircle
} from "lucide-react";

import PageHeader from "../components/PageHeader";

const API = (
    import.meta.env.VITE_API_URL ||
    "https://chamaahub.onrender.com/api/v1"
).replace(/\/+$/, "");

export default function MemberLoans() {
    const [showModal, setShowModal] = useState(false);
    const [loans, setLoans] = useState([]);
    const [membershipId, setMembershipId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [loanForm, setLoanForm] = useState({
        amount: "",
        purpose: "",
        repayment_period: ""
    });

    const getHeaders = () => ({
        Authorization: `Bearer ${localStorage.getItem("access")}`
    });

    const fetchLoans = async () => {
        const token = localStorage.getItem("access");

        if (!token) {
            setError("Your session has expired. Please log in again.");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const userResponse = await axios.get(
                `${API}/auth/me/`,
                { headers: getHeaders() }
            );

            const memberships = userResponse.data.memberships || [];

            const memberMembership = memberships.find(
                (membership) => membership.role === "Member"
            );

            if (!memberMembership?.membership_id) {
                setMembershipId(null);
                setError("Your active Member membership could not be identified. Please contact your Chairperson.");
                return;
            }

            setMembershipId(memberMembership.membership_id);

            const loanResponse = await axios.get(
                `${API}/loans/`,
                { headers: getHeaders() }
            );

            const data = loanResponse.data;

            setLoans(
                Array.isArray(data) ? data : data.results || []
            );

        } catch (err) {
            console.error("Loan loading error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to load your loan records. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLoans();
    }, []);

    const formatAmount = (amount) =>
        Number(amount || 0).toLocaleString("en-KE", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const approvedLoans = loans.filter(
        (loan) =>
            ["Approved", "Active", "Completed"].includes(loan.status)
    );

    const totalApproved = approvedLoans.reduce(
        (total, loan) => total + Number(loan.amount || 0),
        0
    );

    const pendingCount = loans.filter(
        (loan) => loan.status === "Pending"
    ).length;

    const rejectedCount = loans.filter(
        (loan) => loan.status === "Rejected"
    ).length;

    const filteredLoans = loans.filter((loan) => {
        const searchText = [
            loan.purpose,
            loan.status,
            loan.approval_reason
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        const matchesSearch = searchText.includes(
            searchTerm.toLowerCase()
        );

        const matchesStatus =
            statusFilter === "All" || loan.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const handleChange = (e) => {
        setLoanForm({
            ...loanForm,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!membershipId) {
            setError("Your membership could not be identified. Please refresh the page.");
            return;
        }

        const amount = Number(loanForm.amount);
        const period = Number(loanForm.repayment_period);

        if (!Number.isFinite(amount) || amount <= 0) {
            setError("Please enter a valid loan amount.");
            return;
        }

        if (!period || period < 1) {
            setError("Please select a valid repayment period.");
            return;
        }

        if (!loanForm.purpose.trim()) {
            setError("Please explain the purpose of your loan.");
            return;
        }

        try {
            setSubmitting(true);

            await axios.post(
                `${API}/loans/create/`,
                {
                    membership: membershipId,
                    amount: amount.toFixed(2),
                    purpose: loanForm.purpose.trim(),
                    repayment_period: period
                },
                { headers: getHeaders() }
            );

            setSuccess("Your loan application was submitted successfully.");

            setLoanForm({
                amount: "",
                purpose: "",
                repayment_period: ""
            });

            setShowModal(false);

            await fetchLoans();

        } catch (err) {
            console.error("Loan submission error:", err);

            const responseData = err.response?.data;

            setError(
                responseData?.detail ||
                (typeof responseData === "object"
                    ? Object.values(responseData).flat().join(" ")
                    : responseData) ||
                "Unable to submit your loan request."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const statusBadge = (status) => {
        const styles = {
            Active: "bg-success-subtle text-success",
            Approved: "bg-info-subtle text-info",
            Completed: "bg-primary-subtle text-primary",
            Pending: "bg-warning-subtle text-warning",
            Rejected: "bg-danger-subtle text-danger"
        };

        return (
            <span className={`badge ${styles[status] || "bg-secondary-subtle text-secondary"}`}>
                {status === "Pending" ? "Pending Approval" : status}
            </span>
        );
    };

    return (
        <div>
            <PageHeader
                title="My Loans"
                description="Apply for group loans and track your application decisions."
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

            <div className="d-flex justify-content-end mb-4 gap-2">
                <button
                    className="btn btn-outline-secondary"
                    onClick={fetchLoans}
                    disabled={loading}
                    title="Refresh loans"
                >
                    <RefreshCw size={16} />
                </button>

                <button
                    className="btn btn-success d-flex align-items-center gap-2"
                    onClick={() => {
                        setError("");
                        setShowModal(true);
                    }}
                    disabled={!membershipId || loading}
                >
                    <Plus size={18} />
                    Request Loan
                </button>
            </div>

            {/* Summary cards */}
            <div className="row g-4 mb-4">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <HandCoins className="text-success mb-3" size={25} />
                            <p className="text-muted mb-1">
                                Approved Loan Amount
                            </p>
                            <h4 className="fw-bold mb-0">
                                KES {formatAmount(totalApproved)}
                            </h4>
                            <small className="text-muted">
                                Approved applications
                            </small>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <Clock className="text-warning mb-3" size={25} />
                            <p className="text-muted mb-1">
                                Pending Applications
                            </p>
                            <h4 className="fw-bold mb-0">
                                {pendingCount}
                            </h4>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <XCircle className="text-danger mb-3" size={25} />
                        <p className="text-muted mb-1">
                            Rejected Applications
                        </p>
                        <h4 className="fw-bold mb-0">
                            {rejectedCount}
                        </h4>
                    </div>
                </div>
            </div>

            {/* Loan history */}
            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <div className="mb-4">
                        <h5 className="fw-bold mb-1">Loan Applications</h5>
                        <p className="text-muted mb-0">
                            Review your requests and the Chairperson's decisions.
                        </p>
                    </div>

                    <div className="row g-3 mb-4">
                        <div className="col-md-7">
                            <div className="input-group">
                                <span className="input-group-text bg-white">
                                    <Search size={17} />
                                </span>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search loan purpose or feedback..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="col-md-5">
                            <select
                                className="form-select"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="All">All statuses</option>
                                <option value="Pending">Pending</option>
                                <option value="Approved">Approved</option>
                                <option value="Active">Active</option>
                                <option value="Rejected">Rejected</option>
                                <option value="Completed">Completed</option>
                            </select>
                        </div>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-success" />
                            <p className="text-muted mt-2">
                                Loading your loan applications...
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Purpose</th>
                                        <th>Date Requested</th>
                                        <th>Amount</th>
                                        <th>Period</th>
                                        <th>Status</th>
                                        <th>Decision / Feedback</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredLoans.map((loan) => (
                                        <tr key={loan.id}>
                                            <td>
                                                <div className="fw-semibold">
                                                    {loan.purpose}
                                                </div>
                                                <small className="text-muted">
                                                    Loan #{loan.id}
                                                </small>
                                            </td>

                                            <td>
                                                {formatDate(loan.requested_at)}
                                            </td>

                                            <td className="fw-semibold text-nowrap">
                                                KES {formatAmount(loan.amount)}
                                            </td>

                                            <td>
                                                {loan.repayment_period} months
                                            </td>

                                            <td>
                                                {statusBadge(loan.status)}
                                            </td>

                                            <td style={{ minWidth: "180px" }}>
                                                {loan.approval_reason ? (
                                                    <small>{loan.approval_reason}</small>
                                                ) : loan.status === "Pending" ? (
                                                    <small className="text-muted">
                                                        Awaiting review
                                                    </small>
                                                ) : (
                                                    <small className="text-muted">
                                                        No feedback provided
                                                    </small>
                                                )}

                                                {loan.approved_at && (
                                                    <div>
                                                        <small className="text-muted">
                                                            Reviewed: {formatDate(loan.approved_at)}
                                                        </small>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}

                                    {filteredLoans.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan="6"
                                                className="text-center text-muted py-5"
                                            >
                                                {loans.length === 0
                                                    ? "You haven't submitted any loan applications yet."
                                                    : "No applications match your search or selected filter."}
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="d-flex justify-content-between flex-wrap gap-2 mt-3">
                        <small className="text-muted">
                            Showing {filteredLoans.length} of {loans.length} applications
                        </small>
                        <small className="text-muted">
                            <CheckCircle size={14} className="me-1" />
                            Loan decisions are managed by your Chairperson.
                        </small>
                    </div>
                </div>
            </div>

            {/* Loan request modal */}
            {showModal && (
                <div
                    className="modal d-block"
                    style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow">
                            <div className="modal-header">
                                <div>
                                    <h5 className="modal-title fw-bold">
                                        Request a Loan
                                    </h5>
                                    <small className="text-muted">
                                        Submit your application for Chairperson review.
                                    </small>
                                </div>

                                <button
                                    className="btn-close"
                                    disabled={submitting}
                                    onClick={() => setShowModal(false)}
                                />
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label">
                                            Loan Amount (KES)
                                        </label>
                                        <input
                                            type="number"
                                            name="amount"
                                            className="form-control"
                                            placeholder="Enter amount"
                                            min="0.01"
                                            step="0.01"
                                            required
                                            value={loanForm.amount}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">
                                            Purpose of Loan
                                        </label>
                                        <textarea
                                            name="purpose"
                                            className="form-control"
                                            rows="3"
                                            placeholder="Explain why you need this loan..."
                                            required
                                            value={loanForm.purpose}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">
                                            Repayment Period
                                        </label>
                                        <select
                                            name="repayment_period"
                                            className="form-select"
                                            required
                                            value={loanForm.repayment_period}
                                            onChange={handleChange}
                                        >
                                            <option value="">
                                                Select repayment period
                                            </option>
                                            <option value="1">1 Month</option>
                                            <option value="3">3 Months</option>
                                            <option value="6">6 Months</option>
                                            <option value="9">9 Months</option>
                                            <option value="12">12 Months</option>
                                        </select>
                                    </div>

                                    <div className="alert alert-info mb-0">
                                        <Clock size={16} className="me-2" />
                                        Your application will remain pending until reviewed by the Chairperson.
                                    </div>
                                </div>

                                <div className="modal-footer">
                                    <button
                                        type="button"
                                        className="btn btn-light"
                                        disabled={submitting}
                                        onClick={() => setShowModal(false)}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="btn btn-success"
                                        disabled={submitting || !membershipId}
                                    >
                                        {submitting
                                            ? "Submitting..."
                                            : "Submit Application"}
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
