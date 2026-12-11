
import { useEffect, useState } from "react";
import axios from "axios";
import {
    CheckCircle,
    Clock,
    XCircle,
    RefreshCw,
    Wallet,
} from "lucide-react";

import PageHeader from "../components/PageHeader";

const API = "https://chamaahub.onrender.com/api/v1/";

export default function Loans() {
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [selectedLoan, setSelectedLoan] = useState(null);
    const [decision, setDecision] = useState("");
    const [reason, setReason] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const token = localStorage.getItem("access");

    const headers = {
        Authorization: `Bearer ${token}`,
    };

    // Fetch loan applications
    const fetchLoans = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                `${API}/loans/`,
                { headers }
            );

            setLoans(
                Array.isArray(response.data)
                    ? response.data
                    : response.data.results || []
            );

        } catch (err) {
            console.error("Loan loading error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to load loan applications. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLoans();
    }, []);

    // Open approval/rejection modal
    const openReviewModal = (loan, selectedDecision) => {
        setSelectedLoan(loan);
        setDecision(selectedDecision);
        setReason("");
        setError("");
        setSuccess("");
    };

    const closeReviewModal = () => {
        if (submitting) return;

        setSelectedLoan(null);
        setDecision("");
        setReason("");
    };

    // Submit loan decision
    const handleReview = async (e) => {
        e.preventDefault();

        if (!selectedLoan || !decision) return;

        try {
            setSubmitting(true);
            setError("");
            setSuccess("");

            await axios.post(
                `${API}loans/${selectedLoan.id}/review/`,
                {
                    decision,
                    approval_reason: reason,
                },
                { headers }
            );

            setSuccess(
                `Loan request ${decision.toLowerCase()} successfully.`
            );

            setSelectedLoan(null);
            setDecision("");
            setReason("");

            await fetchLoans();

        } catch (err) {
            console.error("Loan review error:", err);

            const responseData = err.response?.data;

            setError(
                responseData?.detail ||
                (typeof responseData === "object"
                    ? JSON.stringify(responseData)
                    : responseData) ||
                "Unable to update this loan request."
            );

        } finally {
            setSubmitting(false);
        }
    };

    // Formatting helpers
    const formatAmount = (amount) =>
        Number(amount || 0).toLocaleString("en-KE", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    // Dashboard calculations
    const pendingCount = loans.filter(
        (loan) => loan.status === "Pending"
    ).length;

    const approvedCount = loans.filter(
        (loan) =>
            ["Approved", "Active"].includes(loan.status)
    ).length;

    const totalApproved = loans
        .filter((loan) =>
            ["Approved", "Active", "Completed"].includes(loan.status)
        )
        .reduce(
            (total, loan) => total + Number(loan.amount || 0),
            0
        );

    // Status badges
    const statusBadge = (status) => {
        const styles = {
            Pending: "bg-warning-subtle text-warning-emphasis",
            Approved: "bg-info-subtle text-info-emphasis",
            Active: "bg-success-subtle text-success",
            Completed: "bg-primary-subtle text-primary",
            Rejected: "bg-danger-subtle text-danger",
        };

        return (
            <span className={`badge ${styles[status] || "bg-secondary-subtle text-secondary"}`}>
                {status || "Unknown"}
            </span>
        );
    };

    return (
        <div>
            <PageHeader
                title="Loans"
                description="Manage loan applications, approvals and repayments."
            />

            {/* Alerts */}
            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

            {success && (
                <div className="alert alert-success" role="alert">
                    {success}
                </div>
            )}

            {/* Refresh button */}
            <div className="d-flex justify-content-end mb-4">
                <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={fetchLoans}
                    disabled={loading}
                    title="Refresh loan applications"
                >
                    <RefreshCw
                        size={16}
                        className={loading ? "me-2" : ""}
                    />
                    {loading ? "Loading..." : "Refresh"}
                </button>
            </div>

            {/* Summary cards */}
            <div className="row g-4 mb-4">

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <Clock
                                className="text-warning mb-3"
                                size={25}
                            />
                            <p className="text-muted mb-1">
                                Pending Applications
                            </p>
                            <h3 className="fw-bold mb-0">
                                {pendingCount}
                            </h3>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <CheckCircle
                                className="text-success mb-3"
                                size={25}
                            />
                            <p className="text-muted mb-1">
                                Approved / Active Loans
                            </p>
                            <h3 className="fw-bold mb-0">
                                {approvedCount}
                            </h3>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <Wallet
                                className="text-primary mb-3"
                                size={25}
                            />
                            <p className="text-muted mb-1">
                                Total Approved Amount
                            </p>
                            <h3 className="fw-bold mb-0">
                                KES {formatAmount(totalApproved)}
                            </h3>
                        </div>
                    </div>
                </div>

            </div>

            {/* Loan applications */}
            <div className="card border-0 shadow-sm">
                <div className="card-body">

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                        <div>
                            <h5 className="fw-bold mb-1">
                                Loan Applications
                            </h5>

                            <p className="text-muted mb-0">
                                Review member requests and record your decision.
                            </p>
                        </div>

                        <span className="text-muted small">
                            {loans.length} {loans.length === 1 ? "record" : "records"}
                        </span>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-success" />
                            <p className="text-muted mt-2">
                                Loading loan applications...
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table align-middle">

                                <thead className="table-light">
                                    <tr>
                                        <th>Member</th>
                                        <th>Purpose</th>
                                        <th>Requested</th>
                                        <th>Amount</th>
                                        <th>Period</th>
                                        <th>Status</th>
                                        <th className="text-end">Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {loans.map((loan) => (
                                        <tr key={loan.id}>
                                            <td className="fw-semibold">
                                                {loan.member_name || "Member"}
                                            </td>

                                            <td style={{ minWidth: "180px" }}>
                                                {loan.purpose}
                                            </td>

                                            <td>
                                                {formatDate(loan.requested_at)}
                                            </td>

                                            <td className="text-nowrap">
                                                KES {formatAmount(loan.amount)}
                                            </td>

                                            <td>
                                                {loan.repayment_period} months
                                            </td>

                                            <td>
                                                {statusBadge(loan.status)}
                                            </td>

                                            <td className="text-end">
                                                {loan.status === "Pending" ? (
                                                    <div className="d-flex justify-content-end gap-2">
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-success"
                                                            onClick={() =>
                                                                openReviewModal(loan, "Approved")
                                                            }
                                                        >
                                                            Approve
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-danger"
                                                            onClick={() =>
                                                                openReviewModal(loan, "Rejected")
                                                            }
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className="text-muted small">
                                                        Reviewed
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}

                                    {loans.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan="7"
                                                className="text-center text-muted py-5"
                                            >
                                                <XCircle
                                                    size={24}
                                                    className="mb-2"
                                                />
                                                <div>
                                                    No loan applications found.
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>

                            </table>
                        </div>
                    )}

                </div>
            </div>

            {/* Review modal */}
            {selectedLoan && (
                <div
                    className="modal d-block"
                    style={{
                        backgroundColor: "rgba(0,0,0,0.5)",
                    }}
                    role="dialog"
                    aria-modal="true"
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow">

                            <div className="modal-header">
                                <div>
                                    <h5 className="modal-title fw-bold">
                                        {decision === "Approved"
                                            ? "Approve Loan"
                                            : "Reject Loan"}
                                    </h5>

                                    <small className="text-muted">
                                        {selectedLoan.member_name} · KES{" "}
                                        {formatAmount(selectedLoan.amount)}
                                    </small>
                                </div>

                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={closeReviewModal}
                                    disabled={submitting}
                                />
                            </div>

                            <form onSubmit={handleReview}>

                                <div className="modal-body">
                                    <p className="mb-3">
                                        You are about to{" "}
                                        <strong>
                                            {decision.toLowerCase()}
                                        </strong>{" "}
                                        this loan request.
                                    </p>

                                    <label
                                        htmlFor="approval_reason"
                                        className="form-label"
                                    >
                                        {decision === "Approved"
                                            ? "Approval note (optional)"
                                            : "Reason for rejection"}
                                    </label>

                                    <textarea
                                        id="approval_reason"
                                        className="form-control"
                                        rows="3"
                                        value={reason}
                                        onChange={(e) =>
                                            setReason(e.target.value)
                                        }
                                        placeholder="Add a note for the member..."
                                        required={decision === "Rejected"}
                                    />
                                </div>

                                <div className="modal-footer">

                                    <button
                                        type="button"
                                        className="btn btn-light"
                                        onClick={closeReviewModal}
                                        disabled={submitting}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className={`btn ${
                                            decision === "Approved"
                                                ? "btn-success"
                                                : "btn-danger"
                                        }`}
                                        disabled={
                                            submitting ||
                                            (decision === "Rejected" && !reason.trim())
                                        }
                                    >
                                        {submitting
                                            ? "Submitting..."
                                            : decision === "Approved"
                                                ? "Confirm Approval"
                                                : "Confirm Rejection"}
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
