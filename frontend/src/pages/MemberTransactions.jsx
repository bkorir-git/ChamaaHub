
import { useEffect, useState } from "react";
import axios from "axios";
import {
    ArrowDownLeft,
    ArrowUpRight,
    Search,
    Wallet,
    HandCoins,
    RefreshCcw,
    Clock,
    CheckCircle,
    AlertCircle
} from "lucide-react";

import PageHeader from "../components/PageHeader";

const API = (
    import.meta.env.VITE_API_URL ||
    "https://chamaahub.onrender.com/api/v1"
).replace(/\/+$/, "");


export default function MemberTransactions() {
    const [searchTerm, setSearchTerm] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");

    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const getHeaders = () => ({
        Authorization: `Bearer ${localStorage.getItem("access")}`
    });

    const fetchTransactions = async () => {
        const token = localStorage.getItem("access");

        if (!token) {
            setError("Your session has expired. Please log in again.");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const [contributionResponse, loanResponse] =
                await Promise.all([
                    axios.get(`${API}/contributions/`, {
                        headers: getHeaders()
                    }),
                    axios.get(`${API}/loans/`, {
                        headers: getHeaders()
                    })
                ]);

            const contributions = Array.isArray(contributionResponse.data)
                ? contributionResponse.data
                : contributionResponse.data.results || [];

            const loans = Array.isArray(loanResponse.data)
                ? loanResponse.data
                : loanResponse.data.results || [];

            const contributionRecords = contributions.map((item) => ({
                id: `contribution-${item.id}`,
                reference: item.transaction_reference || `CON-${item.id}`,
                description: `${item.contribution_type} Contribution`,
                category: "Contribution",
                date: item.payment_date || item.created_at || item.due_date,
                amount: Number(item.amount || 0),
                paymentMethod: item.payment_method,
                status: item.status,
                notes: item.notes
            }));

            const loanRecords = loans.map((item) => ({
                id: `loan-${item.id}`,
                reference: `LOAN-${item.id}`,
                description: "Loan Application",
                category: "Loan Request",
                date: item.requested_at,
                amount: Number(item.amount || 0),
                paymentMethod: null,
                status: item.status,
                notes: item.approval_reason
            }));

            const combinedRecords = [
                ...contributionRecords,
                ...loanRecords
            ];

            combinedRecords.sort(
                (a, b) =>
                    new Date(b.date || 0) - new Date(a.date || 0)
            );

            setTransactions(combinedRecords);

        } catch (err) {
            console.error("Transaction loading error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to load your financial records. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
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

    // Financial summaries
    const paidContributions = transactions.filter(
        (item) =>
            item.category === "Contribution" &&
            item.status === "Paid"
    );

    const pendingContributions = transactions.filter(
        (item) =>
            item.category === "Contribution" &&
            item.status === "Pending"
    );

    const overdueContributions = transactions.filter(
        (item) =>
            item.category === "Contribution" &&
            item.status === "Overdue"
    );

    const loanApplications = transactions.filter(
        (item) => item.category === "Loan Request"
    );

    const totalPaid = paidContributions.reduce(
        (total, item) => total + item.amount,
        0
    );

    const pendingAmount = pendingContributions.reduce(
        (total, item) => total + item.amount,
        0
    );

    const overdueAmount = overdueContributions.reduce(
        (total, item) => total + item.amount,
        0
    );

    // Search and filters
    const filteredTransactions = transactions.filter((transaction) => {
        const searchableText = [
            transaction.description,
            transaction.reference,
            transaction.category,
            transaction.paymentMethod,
            transaction.status,
            transaction.notes
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        const matchesSearch = searchableText.includes(
            searchTerm.toLowerCase()
        );

        const matchesCategory =
            categoryFilter === "All" ||
            transaction.category === categoryFilter;

        const matchesStatus =
            statusFilter === "All" ||
            transaction.status === statusFilter;

        return matchesSearch && matchesCategory && matchesStatus;
    });

    const getStatusBadge = (status) => {
        const styles = {
            Paid: "bg-success-subtle text-success",
            Completed: "bg-success-subtle text-success",
            Pending: "bg-warning-subtle text-warning",
            Approved: "bg-info-subtle text-info",
            Active: "bg-success-subtle text-success",
            Rejected: "bg-danger-subtle text-danger",
            Overdue: "bg-danger-subtle text-danger",
            Waived: "bg-secondary-subtle text-secondary"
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
                title="My Transactions"
                description="Review your contribution payments and loan application activity."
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

            {/* Financial summary */}
            <div className="row g-4 mb-4">
                <div className="col-md-3">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <ArrowDownLeft
                                className="text-success mb-3"
                                size={25}
                            />
                            <p className="text-muted mb-1">
                                Total Contributions Paid
                            </p>
                            <h4 className="fw-bold mb-0">
                                KES {formatAmount(totalPaid)}
                            </h4>
                            <small className="text-muted">
                                {paidContributions.length} paid records
                            </small>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <Clock
                                className="text-warning mb-3"
                                size={25}
                            />
                            <p className="text-muted mb-1">
                                Pending Contributions
                            </p>
                            <h4 className="fw-bold mb-0">
                                KES {formatAmount(pendingAmount)}
                            </h4>
                            <small className="text-muted">
                                {pendingContributions.length} pending records
                            </small>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <AlertCircle
                                className="text-danger mb-3"
                                size={25}
                            />
                            <p className="text-muted mb-1">
                                Overdue Contributions
                            </p>
                            <h4 className="fw-bold mb-0">
                                KES {formatAmount(overdueAmount)}
                            </h4>
                            <small className="text-muted">
                                {overdueContributions.length} overdue records
                            </small>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <HandCoins
                                className="text-primary mb-3"
                                size={25}
                            />
                            <p className="text-muted mb-1">
                                Loan Applications
                            </p>
                            <h4 className="fw-bold mb-0">
                                {loanApplications.length}
                            </h4>
                            <small className="text-muted">
                                Applications submitted
                            </small>
                        </div>
                    </div>
                </div>
            </div>

            {/* Activity history */}
            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                        <div>
                            <h5 className="fw-bold mb-1">
                                Financial Activity
                            </h5>
                            <small className="text-muted">
                                Your contribution and loan application records
                            </small>
                        </div>

                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={fetchTransactions}
                            disabled={loading}
                        >
                            <RefreshCcw size={16} className="me-2" />
                            Refresh
                        </button>
                    </div>

                    {/* Filters */}
                    <div className="row g-3 mb-4">
                        <div className="col-md-5">
                            <div className="input-group">
                                <span className="input-group-text bg-white">
                                    <Search size={17} />
                                </span>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search reference, description or method..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="col-md-4">
                            <select
                                className="form-select"
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                            >
                                <option value="All">All activity</option>
                                <option value="Contribution">Contributions</option>
                                <option value="Loan Request">Loan applications</option>
                            </select>
                        </div>

                        <div className="col-md-3">
                            <select
                                className="form-select"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="All">All statuses</option>
                                <option value="Paid">Paid</option>
                                <option value="Pending">Pending</option>
                                <option value="Overdue">Overdue</option>
                                <option value="Approved">Approved</option>
                                <option value="Rejected">Rejected</option>
                                <option value="Active">Active</option>
                                <option value="Completed">Completed</option>
                                <option value="Waived">Waived</option>
                            </select>
                        </div>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-success" />
                            <p className="text-muted mt-2">
                                Loading financial activity...
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="table-responsive">
                                <table className="table align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Reference</th>
                                            <th>Description</th>
                                            <th>Date</th>
                                            <th>Category</th>
                                            <th>Payment Method</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredTransactions.map((transaction) => (
                                            <tr key={transaction.id}>
                                                <td className="text-muted">
                                                    {transaction.reference}
                                                </td>

                                                <td>
                                                    <div className="fw-semibold">
                                                        {transaction.description}
                                                    </div>
                                                    {transaction.notes && (
                                                        <small className="text-muted">
                                                            {transaction.notes}
                                                        </small>
                                                    )}
                                                </td>

                                                <td>
                                                    {formatDate(transaction.date)}
                                                </td>

                                                <td>
                                                    {transaction.category === "Contribution" ? (
                                                        <span className="text-success d-flex align-items-center gap-1">
                                                            <ArrowDownLeft size={16} />
                                                            Contribution
                                                        </span>
                                                    ) : (
                                                        <span className="text-primary d-flex align-items-center gap-1">
                                                            <ArrowUpRight size={16} />
                                                            Loan Application
                                                        </span>
                                                    )}
                                                </td>

                                                <td>
                                                    {transaction.paymentMethod || "—"}
                                                </td>

                                                <td className="fw-semibold text-nowrap">
                                                    KES {formatAmount(transaction.amount)}
                                                </td>

                                                <td>
                                                    {getStatusBadge(transaction.status)}
                                                </td>
                                            </tr>
                                        ))}

                                        {filteredTransactions.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan="7"
                                                    className="text-center text-muted py-5"
                                                >
                                                    {transactions.length === 0
                                                        ? "No financial activity has been recorded yet."
                                                        : "No records match your search or filters."}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-3">
                                <small className="text-muted">
                                    Showing {filteredTransactions.length} of{" "}
                                    {transactions.length} records
                                </small>

                                <small className="text-muted">
                                    <CheckCircle size={14} className="me-1" />
                                    Data retrieved from your group records
                                </small>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
