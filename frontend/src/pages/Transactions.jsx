
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
    ArrowDownLeft,
    ArrowUpRight,
    Search,
    Wallet,
    HandCoins,
    RefreshCw,
    Clock,
    AlertCircle,
} from "lucide-react";
import PageHeader from "../components/PageHeader";

const API = "https://chamaahub.onrender.com/api/v1";

export default function Transactions() {
    const [contributions, setContributions] = useState([]);
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");

    const getToken = () => localStorage.getItem("access");

    const fetchTransactions = async () => {
        setLoading(true);
        setError("");

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${getToken()}`,
                },
            };

            const [contributionResponse, loanResponse] = await Promise.all([
                axios.get(`${API}/contributions/`, config),
                axios.get(`${API}/loans/`, config),
            ]);

            const contributionData = Array.isArray(contributionResponse.data)
                ? contributionResponse.data
                : contributionResponse.data.results || [];

            const loanData = Array.isArray(loanResponse.data)
                ? loanResponse.data
                : loanResponse.data.results || [];

            setContributions(contributionData);
            setLoans(loanData);
        } catch (err) {
            console.error("Transaction loading error:", err);
            setError(
                err.response?.data?.detail ||
                "Unable to load financial activity. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, []);

    const activities = useMemo(() => {
        const contributionActivities = contributions.map((item) => ({
            id: `contribution-${item.id}`,
            reference: item.transaction_reference || `CON-${item.id}`,
            member: item.member_name || "Unknown Member",
            description: `${item.contribution_type} Contribution`,
            category: "Contribution",
            amount: Number(item.amount || 0),
            date: item.payment_date || item.created_at || item.due_date,
            status: item.status,
            method: item.payment_method || "Not specified",
        }));

        const loanActivities = loans.map((item) => ({
            id: `loan-${item.id}`,
            reference: `LOAN-${item.id}`,
            member: item.member_name || "Unknown Member",
            description: "Loan Application",
            category: "Loan Application",
            amount: Number(item.amount || 0),
            date: item.requested_at,
            status: item.status,
            method: "Loan Request",
        }));

        return [...contributionActivities, ...loanActivities].sort(
            (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
        );
    }, [contributions, loans]);

    const totalReceived = contributions
        .filter((item) => item.status === "Paid")
        .reduce((total, item) => total + Number(item.amount || 0), 0);

    const pendingContributions = contributions
        .filter((item) => item.status === "Pending")
        .reduce((total, item) => total + Number(item.amount || 0), 0);

    const pendingLoans = loans.filter(
        (item) => item.status === "Pending"
    ).length;

    const filteredActivities = activities.filter((item) => {
        const matchesFilter =
            filter === "All" || item.category === filter;

        const searchText = search.toLowerCase();

        const matchesSearch =
            item.member.toLowerCase().includes(searchText) ||
            item.reference.toLowerCase().includes(searchText) ||
            item.description.toLowerCase().includes(searchText);

        return matchesFilter && matchesSearch;
    });

    const formatAmount = (amount) =>
        `KES ${Number(amount).toLocaleString("en-KE", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-KE", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const statusStyle = (status) => {
        switch (status) {
            case "Paid":
            case "Approved":
            case "Completed":
                return "bg-success-subtle text-success";

            case "Pending":
                return "bg-warning-subtle text-warning-emphasis";

            case "Rejected":
            case "Overdue":
                return "bg-danger-subtle text-danger";

            case "Active":
                return "bg-primary-subtle text-primary";

            default:
                return "bg-secondary-subtle text-secondary";
        }
    };

    return (
        <div>
            <PageHeader
                title="Transactions"
                description="Monitor contributions and loan activity across your Chama."
            />

            {/* Summary Cards */}
            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3 h-100">
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-secondary small mb-1">
                                    Contributions Received
                                </p>
                                <h4 className="fw-bold mb-0">
                                    {formatAmount(totalReceived)}
                                </h4>
                            </div>
                            <div className="bg-success-subtle text-success rounded p-3">
                                <ArrowDownLeft size={22} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3 h-100">
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-secondary small mb-1">
                                    Pending Contributions
                                </p>
                                <h4 className="fw-bold mb-0">
                                    {formatAmount(pendingContributions)}
                                </h4>
                            </div>
                            <div className="bg-warning-subtle text-warning rounded p-3">
                                <Wallet size={22} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3 h-100">
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-secondary small mb-1">
                                    Pending Loan Applications
                                </p>
                                <h4 className="fw-bold mb-0">
                                    {pendingLoans}
                                </h4>
                            </div>
                            <div className="bg-primary-subtle text-primary rounded p-3">
                                <HandCoins size={22} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Transaction History */}
            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                        <div>
                            <h5 className="fw-semibold mb-1">
                                Financial Activity
                            </h5>
                            <p className="text-secondary small mb-0">
                                Contributions and loan application records.
                            </p>
                        </div>

                        <button
                            className="btn btn-outline-secondary btn-sm"
                            onClick={fetchTransactions}
                            disabled={loading}
                        >
                            <RefreshCw size={15} className="me-2" />
                            Refresh
                        </button>
                    </div>

                    {/* Search and Filters */}
                    <div className="row g-2 mb-4">
                        <div className="col-md-6">
                            <div className="input-group">
                                <span className="input-group-text bg-white">
                                    <Search size={17} />
                                </span>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search member or reference..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="col-md-4">
                            <select
                                className="form-select"
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                            >
                                <option value="All">All Activity</option>
                                <option value="Contribution">Contributions</option>
                                <option value="Loan Application">
                                    Loan Applications
                                </option>
                            </select>
                        </div>
                    </div>

                    {error && (
                        <div className="alert alert-danger d-flex align-items-center">
                            <AlertCircle size={18} className="me-2" />
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" />
                            <p className="text-secondary mt-2 mb-0">
                                Loading financial activity...
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Reference</th>
                                        <th>Member</th>
                                        <th>Description</th>
                                        <th>Date</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredActivities.length > 0 ? (
                                        filteredActivities.map((item) => (
                                            <tr key={item.id}>
                                                <td className="fw-semibold small">
                                                    {item.reference}
                                                </td>

                                                <td>{item.member}</td>

                                                <td>
                                                    <div className="d-flex align-items-center gap-2">
                                                        {item.category === "Contribution" ? (
                                                            <ArrowDownLeft
                                                                size={17}
                                                                className="text-success"
                                                            />
                                                        ) : (
                                                            <Clock
                                                                size={17}
                                                                className="text-primary"
                                                            />
                                                        )}
                                                        <span>
                                                            {item.description}
                                                        </span>
                                                    </div>
                                                    <small className="text-secondary">
                                                        {item.method}
                                                    </small>
                                                </td>

                                                <td className="text-secondary small">
                                                    {formatDate(item.date)}
                                                </td>

                                                <td className="fw-semibold">
                                                    {formatAmount(item.amount)}
                                                </td>

                                                <td>
                                                    <span
                                                        className={`badge ${statusStyle(item.status)}`}
                                                    >
                                                        {item.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan="6"
                                                className="text-center py-5 text-secondary"
                                            >
                                                No financial activity found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {!loading && (
                        <div className="text-secondary small mt-3">
                            Showing {filteredActivities.length} of{" "}
                            {activities.length} records
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
