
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
    ShieldCheck,
    Users,
    CalendarDays
} from "lucide-react";

import PageHeader from "../components/PageHeader";

const API_URL = "https://chamaahub.onrender.com/api/v1";

export default function Contributions() {
    const [contributions, setContributions] = useState([]);
    const [members, setMembers] = useState([]);
    const [chama, setChama] = useState(null);
    const [currentUser, setCurrentUser] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [reviewingId, setReviewingId] = useState(null);

    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedContribution, setSelectedContribution] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState("Manual");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [paymentNotes, setPaymentNotes] = useState("");
    const [submittingPayment, setSubmittingPayment] = useState(false);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [formData, setFormData] = useState({
        contribution_type: "Monthly"
    });

    const token = localStorage.getItem("access");

    const headers = {
        Authorization: `Bearer ${token}`
    };

    const getList = (data) => {
        if (Array.isArray(data)) return data;
        return data?.results || [];
    };

    const fetchData = async () => {
        setLoading(true);
        setError("");

        try {
            const [
                contributionResponse,
                memberResponse,
                chamaResponse,
                userResponse
            ] = await Promise.all([
                axios.get(`${API_URL}/contributions/`, { headers }),
                axios.get(`${API_URL}/members/`, { headers }),
                axios.get(`${API_URL}/chamas/`, { headers }),
                axios.get(`${API_URL}/auth/me/`, { headers })
            ]);

            setContributions(getList(contributionResponse.data));
            setMembers(getList(memberResponse.data));
            setCurrentUser(userResponse.data);

            const chamas = getList(chamaResponse.data);

            if (chamas.length > 0) {
                setChama(chamas[0]);
            } else {
                setChama(null);
            }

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

    const activeMembers = members.filter(
        member =>
            member.status === "Active" &&
            (!chama || member.chama === chama.id)
    );

    const configuredAmount = Number(
        chama?.default_contribution_amount || 0
    );

    const expectedGroupTotal =
        configuredAmount * activeMembers.length;

    const formatAmount = amount =>
        `KES ${Number(amount || 0).toLocaleString("en-KE", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    const formatDate = date => {
        if (!date) return "—";

        const value = String(date).split("T")[0];
        const [year, month, day] = value.split("-").map(Number);

        if (!year || !month || !day) return "—";

        return new Date(year, month - 1, day).toLocaleDateString(
            "en-KE",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );
    };

    // Identify the logged-in user's own Chairperson membership.
    const chairpersonMembershipIds = (
        currentUser?.memberships || []
    )
        .filter(membership => membership.role === "Chairperson")
        .map(membership => Number(membership.membership_id));

    const isOwnContribution = item =>
        chairpersonMembershipIds.includes(Number(item.membership));

    const openPaymentModal = (contribution) => {
        setSelectedContribution(contribution);
        setPaymentMethod("Manual");
        setPhoneNumber("");
        setPaymentNotes("");
        setError("");
        setSuccess("");
        setShowPaymentModal(true);
    };

    const closePaymentModal = () => {
        if (submittingPayment) return;

        setShowPaymentModal(false);
        setSelectedContribution(null);
        setPhoneNumber("");
        setPaymentNotes("");
    };

    const handlePaymentSubmit = async (e) => {
        e.preventDefault();

        if (!selectedContribution) return;

        if (paymentMethod === "M-Pesa" && !phoneNumber.trim()) {
            setError("Enter your M-Pesa phone number.");
            return;
        }

        setSubmittingPayment(true);
        setError("");
        setSuccess("");

        try {
            const response = await axios.post(
                `${API_URL}/contributions/submit/`,
                {
                    contribution_id: selectedContribution.id,
                    payment_method: paymentMethod,
                    phone_number: phoneNumber,
                    notes: paymentNotes
                },
                { headers }
            );

            setSuccess(
                response.data.message ||
                "Payment submitted successfully."
            );

            setShowPaymentModal(false);
            setSelectedContribution(null);
            setPhoneNumber("");
            setPaymentNotes("");

            await fetchData();

        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.detail ||
                "Unable to submit payment. Please try again."
            );
        } finally {
            setSubmittingPayment(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!chama?.id) {
            setError("Unable to identify your Chama.");
            return;
        }

        if (activeMembers.length === 0) {
            setError("There are no active members to assign this contribution to.");
            return;
        }

        const confirmed = window.confirm(
            `Create this contribution for all ${activeMembers.length} active members of ${chama.name}?\n\n` +
            `Amount per member: ${formatAmount(configuredAmount)}\n` +
            `Expected group collection: ${formatAmount(expectedGroupTotal)}`
        );

        if (!confirmed) return;

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const response = await axios.post(
                `${API_URL}/contributions/create/`,
                {
                    chama: chama.id,
                    contribution_type: formData.contribution_type
                },
                { headers }
            );

            setSuccess(
                response.data.message ||
                "Group contribution created successfully."
            );

            setShowForm(false);

            await fetchData();

        } catch (err) {
            console.error(err);

            const responseData = err.response?.data;

            setError(
                responseData?.detail ||
                "Failed to create group contribution. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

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
                `${API_URL}/contributions/${contributionId}/cash-review/`,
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

    const getStatusClass = status => {
        switch (status) {
            case "Paid":
                return "bg-success-subtle text-success";
            case "Pending":
                return "bg-warning-subtle text-warning-emphasis";
            case "Submitted":
                return "bg-info-subtle text-info-emphasis";
            case "Overdue":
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
                description="Manage group contributions and track individual member payments."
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

            {/* Group settings overview */}

            {chama && (
                <div className="card border-0 shadow-sm p-3 mb-4">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                        <div>
                            <h6 className="fw-bold mb-1">
                                {chama.name}
                            </h6>
                            <p className="text-secondary mb-0 small">
                                Configured group contribution rules
                            </p>
                        </div>

                        <div className="d-flex flex-wrap gap-4">
                            <div>
                                <small className="text-secondary d-block">
                                    Contribution per member
                                </small>
                                <strong>
                                    {formatAmount(configuredAmount)}
                                </strong>
                            </div>

                            <div>
                                <small className="text-secondary d-block">
                                    Frequency
                                </small>
                                <strong>
                                    {chama.contribution_frequency}
                                </strong>
                            </div>

                            <div>
                                <small className="text-secondary d-block">
                                    Due day
                                </small>
                                <strong>
                                    {chama.contribution_due_day}
                                </strong>
                            </div>

                            <div>
                                <small className="text-secondary d-block">
                                    Active members
                                </small>
                                <strong>
                                    {activeMembers.length}
                                </strong>
                            </div>
                        </div>
                    </div>
                </div>
            )}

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

            {/* Group contribution form */}

            {showForm && (
                <div className="card border-0 shadow-sm p-4 mb-4">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <div>
                            <h5 className="fw-bold mb-1">
                                Create Group Contribution
                            </h5>
                            <p className="text-secondary mb-0">
                                This contribution will be assigned to every active member.
                            </p>
                        </div>

                        <button
                            className="btn btn-light"
                            onClick={() => setShowForm(false)}
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {chama ? (
                        <form onSubmit={handleSubmit}>
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Chama
                                    </label>
                                    <input
                                        className="form-control"
                                        value={chama.name}
                                        readOnly
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">
                                        Contribution Category
                                    </label>

                                    <select
                                        className="form-select"
                                        value={formData.contribution_type}
                                        onChange={e =>
                                            setFormData({
                                                ...formData,
                                                contribution_type: e.target.value
                                            })
                                        }
                                        required
                                    >
                                        <option value="Monthly">
                                            Regular Contribution
                                        </option>
                                        <option value="Registration">
                                            Registration Fee
                                        </option>
                                        <option value="Special">
                                            Special Contribution
                                        </option>
                                        <option value="Other">
                                            Other
                                        </option>
                                    </select>
                                </div>

                                <div className="col-md-6">
                                    <div className="border rounded p-3 h-100">
                                        <small className="text-secondary">
                                            Amount per member
                                        </small>
                                        <h5 className="fw-bold mb-0">
                                            {formatAmount(configuredAmount)}
                                        </h5>
                                        <small className="text-secondary">
                                            Set under Settings → Contribution Rules
                                        </small>
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <div className="border rounded p-3 h-100">
                                        <small className="text-secondary">
                                            Contribution schedule
                                        </small>
                                        <h5 className="fw-bold mb-0">
                                            {chama.contribution_frequency}
                                        </h5>
                                        <small className="text-secondary">
                                            Due day: {chama.contribution_due_day}
                                        </small>
                                    </div>
                                </div>

                                <div className="col-12">
                                    <div className="alert alert-info mb-0">
                                        <div className="d-flex gap-3 align-items-center">
                                            <Users size={24} />
                                            <div>
                                                <strong>
                                                    {activeMembers.length} active members will receive this contribution.
                                                </strong>
                                                <div className="small mt-1">
                                                    Expected group collection:{" "}
                                                    <strong>
                                                        {formatAmount(expectedGroupTotal)}
                                                    </strong>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-12 d-flex gap-2">
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={
                                            saving ||
                                            activeMembers.length === 0 ||
                                            configuredAmount <= 0
                                        }
                                    >
                                        {saving
                                            ? "Creating group contribution..."
                                            : "Create for All Members"}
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
                    ) : (
                        <div className="alert alert-warning mb-0">
                            No Chama was found. Please check your Chama membership.
                        </div>
                    )}
                </div>
            )}

            {/* Chairperson payment modal */}

            {showPaymentModal && selectedContribution && (
                <div
                    className="modal d-block"
                    tabIndex="-1"
                    role="dialog"
                    style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow">
                            <div className="modal-header">
                                <div>
                                    <h5 className="modal-title fw-bold">
                                        Make Contribution Payment
                                    </h5>
                                    <small className="text-secondary">
                                        Your own Chama contribution
                                    </small>
                                </div>

                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={closePaymentModal}
                                    disabled={submittingPayment}
                                />
                            </div>

                            <form onSubmit={handlePaymentSubmit}>
                                <div className="modal-body">
                                    <div className="bg-light rounded p-3 mb-3">
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-secondary">
                                                Contribution
                                            </span>
                                            <strong>
                                                {selectedContribution.contribution_frequency || chama?.contribution_frequency || "—"}m
                                            </strong>
                                        </div>

                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-secondary">
                                                Amount due
                                            </span>
                                            <strong className="text-primary">
                                                {formatAmount(selectedContribution.amount)}
                                            </strong>
                                        </div>

                                        <div className="d-flex justify-content-between">
                                            <span className="text-secondary">
                                                Due date
                                            </span>
                                            <strong>
                                                {formatDate(selectedContribution.due_date)}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                            Payment Method
                                        </label>

                                        <select
                                            className="form-select"
                                            value={paymentMethod}
                                            onChange={e => setPaymentMethod(e.target.value)}
                                            required
                                        >
                                            <option value="Manual">
                                                Manual / Cash Payment
                                            </option>
                                            <option value="M-Pesa">
                                                M-Pesa STK Push
                                            </option>
                                        </select>
                                    </div>

                                    {paymentMethod === "M-Pesa" && (
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">
                                                M-Pesa Phone Number
                                            </label>

                                            <input
                                                type="tel"
                                                className="form-control"
                                                placeholder="0712345678"
                                                value={phoneNumber}
                                                onChange={e => setPhoneNumber(e.target.value)}
                                                required
                                            />

                                            <small className="text-secondary">
                                                Enter the number that should receive the STK Push.
                                            </small>
                                        </div>
                                    )}

                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                            Notes (Optional)
                                        </label>

                                        <textarea
                                            className="form-control"
                                            rows="3"
                                            placeholder="Add payment details if necessary..."
                                            value={paymentNotes}
                                            onChange={e => setPaymentNotes(e.target.value)}
                                        />
                                    </div>

                                    {paymentMethod === "Manual" && (
                                        <div className="alert alert-info mb-0 small">
                                            Your manual payment will be recorded as submitted.
                                            You can then approve it from the contributions table.
                                        </div>
                                    )}

                                    {paymentMethod === "M-Pesa" && (
                                        <div className="alert alert-info mb-0 small">
                                            An STK Push will be sent to your phone.
                                            Complete the payment on your phone to confirm it.
                                        </div>
                                    )}
                                </div>

                                <div className="modal-footer">
                                    <button
                                        type="button"
                                        className="btn btn-light"
                                        onClick={closePaymentModal}
                                        disabled={submittingPayment}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={submittingPayment}
                                    >
                                        {submittingPayment ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" />
                                                Submitting...
                                            </>
                                        ) : (
                                            paymentMethod === "M-Pesa"
                                                ? "Send STK Push"
                                                : "Submit Payment"
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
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
                                View and manage individual member payments.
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
                                Records will appear here once group contributions are created.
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
                                                {isOwnContribution(item) && (
                                                    <span className="badge bg-primary-subtle text-primary ms-2">
                                                        You
                                                    </span>
                                                )}
                                            </td>

                                            <td>
                                                {item.contribution_frequency || chama?.contribution_frequency || "—"}
                                            </td>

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
                                                {isOwnContribution(item) &&
                                                    ["Pending", "Overdue"].includes(item.status) ? (
                                                    <button
                                                        className="btn btn-sm btn-primary"
                                                        onClick={() => openPaymentModal(item)}
                                                    >
                                                        <Wallet size={15} className="me-1" />
                                                        Make Payment
                                                    </button>
                                                ) : item.payment_method === "Cash" &&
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
