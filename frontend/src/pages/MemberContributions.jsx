
import { useEffect, useState } from "react";
import axios from "axios";
import {
    Wallet,
    CheckCircle,
    Clock,
    AlertCircle,
    Search,
    RefreshCw,
    CalendarDays,
    CreditCard,
    Plus,
    Smartphone
} from "lucide-react";

import PageHeader from "../components/PageHeader";

const API_BASE_URL = (
    import.meta.env.VITE_API_URL ||
    "https://chamaahub.onrender.com/api/v1"
).replace(/\/$/, "");

const API_URL = `${API_BASE_URL}/contributions/`;

export default function MemberContributions() {
    const [contributions, setContributions] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const [formData, setFormData] = useState({
        contribution_id: "",
        payment_method: "Manual",
        phone_number: "",
        notes: ""
    });

    const token = localStorage.getItem("access");

    const headers = {
        Authorization: `Bearer ${token}`
    };

    // Fetch member contributions
    const fetchContributions = async () => {
        if (!token) {
            setError("Your session has expired. Please log in again.");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await axios.get(API_URL, { headers });

            const data = response.data;

            setContributions(
                Array.isArray(data) ? data : data.results || []
            );

        } catch (err) {
            console.error("Contribution error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to load your contributions. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchContributions();
    }, []);

    // Format currency
    const formatAmount = (amount) =>
        Number(amount || 0).toLocaleString("en-KE", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    // Format dates
    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(
            date.length === 10 ? `${date}T00:00:00` : date
        ).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    // Outstanding contributions
    const unpaidContributions = contributions.filter(
        (item) => ["Pending", "Overdue"].includes(item.status)
    );

    // Summary calculations
    const totalPaid = contributions
        .filter((item) => item.status === "Paid")
        .reduce((total, item) => total + Number(item.amount), 0);

    const pendingAmount = contributions
        .filter((item) => item.status === "Pending")
        .reduce((total, item) => total + Number(item.amount), 0);

    const overdueAmount = contributions
        .filter((item) => item.status === "Overdue")
        .reduce((total, item) => total + Number(item.amount), 0);

    const submittedAmount = contributions
        .filter((item) => item.status === "Submitted")
        .reduce((total, item) => total + Number(item.amount), 0);

    // Search and filter
    const filteredContributions = contributions.filter((item) => {
        const searchText = [
            item.contribution_type,
            item.transaction_reference,
            item.notes,
            item.payment_method
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        const matchesSearch = searchText.includes(
            searchTerm.toLowerCase()
        );

        const matchesStatus =
            statusFilter === "All" || item.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Status badges
    const getStatusBadge = (status) => {
        const styles = {
            Paid: "bg-success-subtle text-success",
            Pending: "bg-warning-subtle text-warning",
            Submitted: "bg-info-subtle text-info",
            Overdue: "bg-danger-subtle text-danger",
            Rejected: "bg-danger-subtle text-danger",
            Waived: "bg-secondary-subtle text-secondary"
        };

        const labels = {
            Submitted: "Awaiting Approval"
        };

        return (
            <span className={`badge ${styles[status] || "bg-light text-dark"}`}>
                {labels[status] || status}
            </span>
        );
    };

    // Handle form input changes
    const handleFormChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Open payment modal
    const openModal = () => {
        setSubmitError("");
        setSuccessMessage("");

        setFormData({
            contribution_id: "",
            payment_method: "Manual",
            phone_number: "",
            notes: ""
        });

        setShowModal(true);
    };

    // Submit payment / initiate STK Push
    const handleSubmit = async (e) => {
        e.preventDefault();

        setSubmitError("");
        setSuccessMessage("");

        if (!formData.contribution_id) {
            setSubmitError("Please select an outstanding contribution.");
            return;
        }

        if (
            formData.payment_method === "M-Pesa" &&
            !formData.phone_number.trim()
        ) {
            setSubmitError(
                "Enter the phone number that should receive the M-Pesa prompt."
            );
            return;
        }

        try {
            setSubmitting(true);

            const response = await axios.post(
                `${API_URL}submit/`,
                {
                    contribution_id: Number(formData.contribution_id),
                    payment_method: formData.payment_method,
                    phone_number: formData.phone_number,
                    notes: formData.notes
                },
                {
                    headers
                }
            );

            setShowModal(false);

            setFormData({
                contribution_id: "",
                payment_method: "Manual",
                phone_number: "",
                notes: ""
            });

            if (
                response.data.status === "Pending" &&
                response.data.checkout_request_id
            ) {
                setSuccessMessage(
                    response.data.message ||
                    "M-Pesa prompt sent. Complete the payment on your phone. Your contribution will await Chairperson approval after Safaricom confirms payment."
                );
            } else {
                setSuccessMessage(
                    response.data.message ||
                    "Your payment has been submitted successfully and is awaiting Chairperson approval."
                );
            }

            await fetchContributions();

        } catch (err) {
            console.error("PAYMENT SUBMISSION ERROR:", err);

            const responseData = err.response?.data;

            setSubmitError(
                responseData?.detail ||
                responseData?.message ||
                "Unable to submit payment. Please try again."
            );

        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div>
            <PageHeader
                title="My Contributions"
                description="Track your contributions, outstanding payments and payment history."
            />

            {/* Feedback */}
            {successMessage && (
                <div className="alert alert-success alert-dismissible fade show">
                    <CheckCircle size={18} className="me-2" />
                    {successMessage}

                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setSuccessMessage("")}
                    />
                </div>
            )}

            {/* Summary cards */}
            <div className="row g-4 mb-4">
                <div className="col-md-3">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <Wallet className="text-success mb-3" size={25} />
                            <p className="text-muted mb-1">Total Paid</p>
                            <h4 className="fw-bold mb-0">
                                KES {formatAmount(totalPaid)}
                            </h4>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <Clock className="text-warning mb-3" size={25} />
                            <p className="text-muted mb-1">Pending Payment</p>
                            <h4 className="fw-bold mb-0">
                                KES {formatAmount(pendingAmount)}
                            </h4>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <AlertCircle className="text-danger mb-3" size={25} />
                            <p className="text-muted mb-1">Overdue</p>
                            <h4 className="fw-bold mb-0">
                                KES {formatAmount(overdueAmount)}
                            </h4>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <CheckCircle className="text-primary mb-3" size={25} />
                            <p className="text-muted mb-1">Awaiting Approval</p>
                            <h4 className="fw-bold mb-0">
                                KES {formatAmount(submittedAmount)}
                            </h4>
                        </div>
                    </div>
                </div>
            </div>

            {/* Contribution history */}
            <div className="card border-0 shadow-sm">
                <div className="card-body">

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                        <div>
                            <h5 className="fw-bold mb-1">
                                Contribution History
                            </h5>
                            <small className="text-muted">
                                View your recorded contributions and payment details.
                            </small>
                        </div>

                        <div className="d-flex gap-2">
                            <button
                                className="btn btn-outline-secondary"
                                onClick={fetchContributions}
                                disabled={loading}
                            >
                                <RefreshCw size={16} className="me-2" />
                                Refresh
                            </button>

                            <button
                                className="btn btn-success"
                                onClick={openModal}
                                disabled={unpaidContributions.length === 0}
                            >
                                <Plus size={17} className="me-2" />
                                Make Contribution
                            </button>
                        </div>
                    </div>

                    {/* Search and filters */}
                    <div className="row g-3 mb-4">
                        <div className="col-md-7">
                            <div className="input-group">
                                <span className="input-group-text bg-white">
                                    <Search size={17} />
                                </span>

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search by type, reference or payment method..."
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
                                <option value="Paid">Paid</option>
                                <option value="Pending">Pending</option>
                                <option value="Submitted">Awaiting Approval</option>
                                <option value="Overdue">Overdue</option>
                                <option value="Rejected">Rejected</option>
                                <option value="Waived">Waived</option>
                            </select>
                        </div>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-success" />
                            <p className="text-muted mt-2">
                                Loading contributions...
                            </p>
                        </div>
                    ) : error ? (
                        <div className="alert alert-danger d-flex align-items-center justify-content-between">
                            <span>{error}</span>

                            <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={fetchContributions}
                            >
                                Try Again
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="table-responsive">
                                <table className="table align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Contribution</th>
                                            <th>Due Date</th>
                                            <th>Payment Date</th>
                                            <th>Amount</th>
                                            <th>Method</th>
                                            <th>Reference</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredContributions.map((item) => (
                                            <tr key={item.id}>
                                                <td>
                                                    <div className="fw-semibold">
                                                        {item.contribution_type}
                                                    </div>
                                                    <small className="text-muted">
                                                        {item.notes || "Contribution"}
                                                    </small>
                                                </td>

                                                <td>
                                                    <CalendarDays
                                                        size={14}
                                                        className="text-muted me-1"
                                                    />
                                                    {formatDate(item.due_date)}
                                                </td>

                                                <td>
                                                    {formatDate(item.payment_date)}
                                                </td>

                                                <td className="fw-semibold text-nowrap">
                                                    KES {formatAmount(item.amount)}
                                                </td>

                                                <td>
                                                    {item.payment_method || "—"}
                                                </td>

                                                <td>
                                                    <small>
                                                        {item.transaction_reference || "—"}
                                                    </small>
                                                </td>

                                                <td>
                                                    {getStatusBadge(item.status)}
                                                </td>
                                            </tr>
                                        ))}

                                        {filteredContributions.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan="7"
                                                    className="text-center text-muted py-5"
                                                >
                                                    {contributions.length === 0
                                                        ? "You don't have any contribution records yet."
                                                        : "No contributions match your search or selected filter."}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-3">
                                <small className="text-muted">
                                    Showing {filteredContributions.length} of{" "}
                                    {contributions.length} records
                                </small>

                                <small className="text-muted">
                                    <CreditCard size={14} className="me-1" />
                                    Payments require group verification.
                                </small>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Make Contribution Modal */}
            {showModal && (
                <div
                    className="modal d-block"
                    tabIndex="-1"
                    style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow">

                            <div className="modal-header">
                                <div>
                                    <h5 className="modal-title fw-bold">
                                        Make Contribution
                                    </h5>
                                    <small className="text-muted">
                                        Submit your payment for verification.
                                    </small>
                                </div>

                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setShowModal(false)}
                                    disabled={submitting}
                                />
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="modal-body">

                                    {submitError && (
                                        <div className="alert alert-danger">
                                            {submitError}
                                        </div>
                                    )}

                                    {/* Select contribution */}
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                            Select Outstanding Contribution
                                        </label>

                                        <select
                                            className="form-select"
                                            name="contribution_id"
                                            value={formData.contribution_id}
                                            onChange={handleFormChange}
                                            required
                                        >
                                            <option value="">
                                                Choose contribution
                                            </option>

                                            {unpaidContributions.map((item) => (
                                                <option
                                                    key={item.id}
                                                    value={item.id}
                                                >
                                                    {item.contribution_type} - KES{" "}
                                                    {formatAmount(item.amount)} (
                                                    {item.status})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Payment method */}
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                            Payment Method
                                        </label>

                                        <div className="row g-2">
                                            <div className="col-6">
                                                <button
                                                    type="button"
                                                    className={`btn w-100 ${
                                                        formData.payment_method === "Manual"
                                                            ? "btn-success"
                                                            : "btn-outline-secondary"
                                                    }`}
                                                    onClick={() =>
                                                        setFormData({
                                                            ...formData,
                                                            payment_method: "Manual",
                                                            phone_number: ""
                                                        })
                                                    }
                                                >
                                                    <Wallet size={17} className="me-2" />
                                                    Manual (Cash)
                                                </button>
                                            </div>

                                            <div className="col-6">
                                                <button
                                                    type="button"
                                                    className={`btn w-100 ${
                                                        formData.payment_method === "M-Pesa"
                                                            ? "btn-success"
                                                            : "btn-outline-secondary"
                                                    }`}
                                                    onClick={() =>
                                                        setFormData({
                                                            ...formData,
                                                            payment_method: "M-Pesa"
                                                        })
                                                    }
                                                >
                                                    <Smartphone size={17} className="me-2" />
                                                    M-Pesa
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* M-Pesa phone number */}
                                    {formData.payment_method === "M-Pesa" && (
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">
                                                M-Pesa Phone Number
                                            </label>

                                            <div className="input-group">
                                                <span className="input-group-text">
                                                    <Smartphone size={17} />
                                                </span>

                                                <input
                                                    type="tel"
                                                    className="form-control"
                                                    name="phone_number"
                                                    placeholder="0712345678"
                                                    value={formData.phone_number}
                                                    onChange={handleFormChange}
                                                    required
                                                />
                                            </div>

                                            <small className="text-muted">
                                                Enter the Safaricom number that should
                                                receive the STK Push. You can use
                                                0712345678 or 254712345678.
                                            </small>
                                        </div>
                                    )}

                                    {/* Additional notes */}
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                            Additional Notes
                                        </label>

                                        <textarea
                                            className="form-control"
                                            rows="3"
                                            name="notes"
                                            placeholder="Optional payment details..."
                                            value={formData.notes}
                                            onChange={handleFormChange}
                                        />
                                    </div>

                                    {/* Payment information */}
                                    <div className="alert alert-info small mb-0">
                                        {formData.payment_method === "M-Pesa" ? (
                                            <>
                                                An M-Pesa payment prompt will be
                                                sent to your phone. Complete the
                                                payment on your phone. Safaricom
                                                must confirm the payment before
                                                it can be submitted for Chairperson
                                                approval.
                                            </>
                                        ) : (
                                            <>
                                                Your manual payment submission
                                                will await Chairperson approval.
                                                Submitting this form does not
                                                automatically confirm receipt
                                                of money.
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div className="modal-footer">
                                    <button
                                        type="button"
                                        className="btn btn-light"
                                        onClick={() => setShowModal(false)}
                                        disabled={submitting}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="btn btn-success"
                                        disabled={
                                            submitting ||
                                            unpaidContributions.length === 0
                                        }
                                    >
                                        {submitting ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" />
                                                {formData.payment_method === "M-Pesa"
                                                    ? "Sending STK Push..."
                                                    : "Submitting..."}
                                            </>
                                        ) : (
                                            formData.payment_method === "M-Pesa"
                                                ? "Pay with M-Pesa"
                                                : "Submit Payment"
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
