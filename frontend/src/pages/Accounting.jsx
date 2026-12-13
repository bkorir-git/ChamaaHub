
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
    Wallet,
    TrendingUp,
    HandCoins,
    Clock,
    RefreshCw,
    Download,
    AlertCircle,
    ArrowDownLeft,
} from "lucide-react";
import PageHeader from "../components/PageHeader";

const API = "https://chamaahub.onrender.com/api/v1";

export default function Accounting() {
    const [contributions, setContributions] = useState([]);
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchAccountingData = async () => {
        setLoading(true);
        setError("");

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("access")}`,
                },
            };

            const [contributionResponse, loanResponse] = await Promise.all([
                axios.get(`${API}/contributions/`, config),
                axios.get(`${API}/loans/`, config),
            ]);

            setContributions(
                Array.isArray(contributionResponse.data)
                    ? contributionResponse.data
                    : contributionResponse.data.results || []
            );

            setLoans(
                Array.isArray(loanResponse.data)
                    ? loanResponse.data
                    : loanResponse.data.results || []
            );
        } catch (err) {
            console.error("Accounting data error:", err);
            setError(
                err.response?.data?.detail ||
                "Unable to load accounting records."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAccountingData();
    }, []);

    const money = (amount) =>
        `KES ${Number(amount || 0).toLocaleString("en-KE", {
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

    // Calculate contribution totals
    const paidContributions = contributions.filter(
        (item) => item.status === "Paid"
    );

    const pendingContributions = contributions.filter(
        (item) => item.status === "Pending"
    );

    const overdueContributions = contributions.filter(
        (item) => item.status === "Overdue"
    );

    const totalIncome = paidContributions.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
    );

    const pendingAmount = pendingContributions.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
    );

    const overdueAmount = overdueContributions.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
    );

    // Loan commitments are shown separately from received income.
    const approvedLoans = loans.filter(
        (item) => ["Approved", "Active", "Completed"].includes(item.status)
    );

    const approvedLoanAmount = approvedLoans.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
    );

    // Group paid contributions by type.
    const contributionBreakdown = useMemo(() => {
        const totals = {};

        paidContributions.forEach((item) => {
            const type = item.contribution_type || "Other";

            totals[type] = (totals[type] || 0) + Number(item.amount || 0);
        });

        return Object.entries(totals).sort((a, b) => b[1] - a[1]);
    }, [contributions]);

    // Recent financial records.
    const recentRecords = useMemo(() => {
        return [
            ...contributions.map((item) => ({
                id: `contribution-${item.id}`,
                reference: `CON-${item.id}`,
                member: item.member_name || "Unknown Member",
                description: `${item.contribution_type} Contribution`,
                amount: Number(item.amount || 0),
                date: item.payment_date || item.created_at || item.due_date,
                status: item.status,
                category: "Contribution",
            })),
            ...loans.map((item) => ({
                id: `loan-${item.id}`,
                reference: `LOAN-${item.id}`,
                member: item.member_name || "Unknown Member",
                description: "Loan Application",
                amount: Number(item.amount || 0),
                date: item.requested_at,
                status: item.status,
                category: "Loan",
            })),
        ]
            .sort(
                (a, b) =>
                    new Date(b.date || 0) - new Date(a.date || 0)
            )
            .slice(0, 8);
    }, [contributions, loans]);

    const statusBadge = (status) => {
        const styles = {
            Paid: "bg-success-subtle text-success",
            Approved: "bg-success-subtle text-success",
            Active: "bg-primary-subtle text-primary",
            Completed: "bg-success-subtle text-success",
            Pending: "bg-warning-subtle text-warning-emphasis",
            Overdue: "bg-danger-subtle text-danger",
            Rejected: "bg-danger-subtle text-danger",
            Waived: "bg-secondary-subtle text-secondary",
        };

        return (
            <span className={`badge ${styles[status] || "bg-secondary-subtle text-secondary"}`}>
                {status}
            </span>
        );
    };

    const exportAccountingCSV = () => {
        const rows = [
            [
                "Reference",
                "Member",
                "Category",
                "Description",
                "Amount",
                "Date",
                "Status",
            ],
            ...recentRecords.map((item) => [
                item.reference,
                item.member,
                item.category,
                item.description,
                item.amount,
                item.date,
                item.status,
            ]),
        ];

        const escapeCSV = (value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`;

        const csv = rows
            .map((row) => row.map(escapeCSV).join(","))
            .join("\n");

        const blob = new Blob(["\uFEFF" + csv], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "ChamaaHub_Accounting_Report.csv";
        link.click();

        URL.revokeObjectURL(url);
    };

    return (
        <div>
            <PageHeader
                title="Accounting"
                description="Monitor income, outstanding contributions and loan commitments."
            />

            <div className="d-flex justify-content-end mb-3">
                <button
                    className="btn btn-outline-secondary btn-sm"
                    onClick={fetchAccountingData}
                    disabled={loading}
                >
                    <RefreshCw size={15} className="me-2" />
                    Refresh
                </button>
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
                    <p className="text-secondary mt-2">
                        Loading accounting records...
                    </p>
                </div>
            ) : (
                <>
                    {/* Main Financial Summary */}
                    <div className="row g-3 mb-4">
                        <div className="col-md-3">
                            <div className="card border-0 shadow-sm p-3 h-100">
                                <div className="d-flex justify-content-between">
                                    <div>
                                        <p className="text-secondary small mb-1">
                                            Total Income
                                        </p>
                                        <h5 className="fw-bold mb-0">
                                            {money(totalIncome)}
                                        </h5>
                                        <small className="text-success">
                                            Paid contributions
                                        </small>
                                    </div>
                                    <div className="bg-success-subtle text-success rounded p-2">
                                        <TrendingUp size={22} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div className="card border-0 shadow-sm p-3 h-100">
                                <div className="d-flex justify-content-between">
                                    <div>
                                        <p className="text-secondary small mb-1">
                                            Outstanding
                                        </p>
                                        <h5 className="fw-bold mb-0">
                                            {money(pendingAmount + overdueAmount)}
                                        </h5>
                                        <small className="text-warning">
                                            Pending and overdue
                                        </small>
                                    </div>
                                    <div className="bg-warning-subtle text-warning rounded p-2">
                                        <Clock size={22} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div className="card border-0 shadow-sm p-3 h-100">
                                <div className="d-flex justify-content-between">
                                    <div>
                                        <p className="text-secondary small mb-1">
                                            Approved Loan Applications
                                        </p>
                                        <h5 className="fw-bold mb-0">
                                            {money(approvedLoanAmount)}
                                        </h5>
                                        <small className="text-secondary">
                                            {approvedLoans.length} applications
                                        </small>
                                    </div>
                                    <div className="bg-primary-subtle text-primary rounded p-2">
                                        <HandCoins size={22} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div className="card border-0 shadow-sm p-3 h-100">
                                <div className="d-flex justify-content-between">
                                    <div>
                                        <p className="text-secondary small mb-1">
                                            Paid Contributions
                                        </p>
                                        <h5 className="fw-bold mb-0">
                                            {paidContributions.length}
                                        </h5>
                                        <small className="text-secondary">
                                            Successful records
                                        </small>
                                    </div>
                                    <div className="bg-info-subtle text-info rounded p-2">
                                        <Wallet size={22} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="row g-4 mb-4">
                        {/* Contribution Breakdown */}
                        <div className="col-lg-6">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-body p-4">
                                    <h5 className="fw-semibold mb-1">
                                        Income Breakdown
                                    </h5>
                                    <p className="text-secondary small mb-4">
                                        Paid contributions grouped by type.
                                    </p>

                                    {contributionBreakdown.length > 0 ? (
                                        contributionBreakdown.map(([type, amount]) => {
                                            const percentage =
                                                totalIncome > 0
                                                    ? (amount / totalIncome) * 100
                                                    : 0;

                                            return (
                                                <div key={type} className="mb-4">
                                                    <div className="d-flex justify-content-between mb-2">
                                                        <span className="fw-medium">
                                                            {type}
                                                        </span>
                                                        <span className="fw-semibold">
                                                            {money(amount)}
                                                        </span>
                                                    </div>

                                                    <div
                                                        className="progress"
                                                        style={{ height: "8px" }}
                                                    >
                                                        <div
                                                            className="progress-bar bg-success"
                                                            role="progressbar"
                                                            style={{ width: `${percentage}%` }}
                                                            aria-valuenow={percentage}
                                                            aria-valuemin="0"
                                                            aria-valuemax="100"
                                                        />
                                                    </div>

                                                    <small className="text-secondary">
                                                        {percentage.toFixed(1)}% of received income
                                                    </small>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <p className="text-secondary text-center py-4">
                                            No paid contributions available.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Contribution Status */}
                        <div className="col-lg-6">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-body p-4">
                                    <h5 className="fw-semibold mb-1">
                                        Contribution Status
                                    </h5>
                                    <p className="text-secondary small mb-4">
                                        Breakdown of recorded contributions.
                                    </p>

                                    <div className="d-flex justify-content-between align-items-center border-bottom py-3">
                                        <div>
                                            <span className="fw-medium">
                                                Paid
                                            </span>
                                            <div className="small text-secondary">
                                                {paidContributions.length} records
                                            </div>
                                        </div>
                                        <h6 className="fw-bold text-success mb-0">
                                            {money(totalIncome)}
                                        </h6>
                                    </div>

                                    <div className="d-flex justify-content-between align-items-center border-bottom py-3">
                                        <div>
                                            <span className="fw-medium">
                                                Pending
                                            </span>
                                            <div className="small text-secondary">
                                                {pendingContributions.length} records
                                            </div>
                                        </div>
                                        <h6 className="fw-bold text-warning mb-0">
                                            {money(pendingAmount)}
                                        </h6>
                                    </div>

                                    <div className="d-flex justify-content-between align-items-center py-3">
                                        <div>
                                            <span className="fw-medium">
                                                Overdue
                                            </span>
                                            <div className="small text-secondary">
                                                {overdueContributions.length} records
                                            </div>
                                        </div>
                                        <h6 className="fw-bold text-danger mb-0">
                                            {money(overdueAmount)}
                                        </h6>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Recent Financial Records */}
                    <div className="card border-0 shadow-sm mb-4">
                        <div className="card-body p-4">
                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                                <div>
                                    <h5 className="fw-semibold mb-1">
                                        Recent Financial Records
                                    </h5>
                                    <p className="text-secondary small mb-0">
                                        Latest contributions and loan applications.
                                    </p>
                                </div>

                                <button
                                    className="btn btn-outline-success btn-sm"
                                    onClick={exportAccountingCSV}
                                >
                                    <Download size={15} className="me-2" />
                                    Export CSV
                                </button>
                            </div>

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
                                        {recentRecords.length > 0 ? (
                                            recentRecords.map((item) => (
                                                <tr key={item.id}>
                                                    <td className="small fw-semibold">
                                                        {item.reference}
                                                    </td>
                                                    <td>{item.member}</td>
                                                    <td>
                                                        <div className="d-flex align-items-center gap-2">
                                                            {item.category === "Contribution" ? (
                                                                <ArrowDownLeft
                                                                    size={16}
                                                                    className="text-success"
                                                                />
                                                            ) : (
                                                                <HandCoins
                                                                    size={16}
                                                                    className="text-primary"
                                                                />
                                                            )}
                                                            {item.description}
                                                        </div>
                                                    </td>
                                                    <td className="text-secondary small">
                                                        {formatDate(item.date)}
                                                    </td>
                                                    <td className="fw-semibold">
                                                        {money(item.amount)}
                                                    </td>
                                                    <td>
                                                        {statusBadge(item.status)}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="text-center text-secondary py-4">
                                                    No financial records available.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <p className="text-secondary small">
                        Accounting figures are calculated from available backend
                        records. This is not yet a full double-entry accounting
                        ledger; expenses, cash balances and loan repayments will
                        require additional backend models.
                    </p>
                </>
            )}
        </div>
    );
}
