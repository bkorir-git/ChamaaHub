
import { useEffect, useState } from "react";
import axios from "axios";
import {
    FileSpreadsheet,
    RefreshCw,
    Wallet,
    HandCoins,
    CheckCircle,
    Clock,
    Download,
    AlertCircle,
} from "lucide-react";
import PageHeader from "../components/PageHeader";

const API = "https://chamaahub.onrender.com/api/v1";

export default function Reports() {
    const [contributions, setContributions] = useState([]);
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchReports = async () => {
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
            console.error("Report loading error:", err);
            setError(
                err.response?.data?.detail ||
                "Unable to load reports. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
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

    const totalReceived = contributions
        .filter((item) => item.status === "Paid")
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const pendingContributions = contributions
        .filter((item) => item.status === "Pending")
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const overdueContributions = contributions
        .filter((item) => item.status === "Overdue")
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const approvedLoans = loans.filter(
        (item) => ["Approved", "Active", "Completed"].includes(item.status)
    );

    const pendingLoans = loans.filter(
        (item) => item.status === "Pending"
    );

    const approvedLoanAmount = approvedLoans.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
    );

    const exportCSV = (filename, rows) => {
        if (!rows.length) {
            alert("There are no records to export.");
            return;
        }

        const escapeCSV = (value) => {
            const text = String(value ?? "");
            return `"${text.replace(/"/g, '""')}"`;
        };

        const csv = rows
            .map((row) => row.map(escapeCSV).join(","))
            .join("\n");

        const blob = new Blob(["\uFEFF" + csv], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = filename;
        link.click();

        URL.revokeObjectURL(url);
    };

    const exportContributions = () => {
        const rows = [
            [
                "Reference",
                "Member",
                "Contribution Type",
                "Amount",
                "Due Date",
                "Payment Date",
                "Status",
                "Payment Method",
            ],
            ...contributions.map((item) => [
                `CON-${item.id}`,
                item.member_name,
                item.contribution_type,
                item.amount,
                item.due_date,
                item.payment_date,
                item.status,
                item.payment_method,
            ]),
        ];

        exportCSV("ChamaaHub_Contribution_Report.csv", rows);
    };

    const exportLoans = () => {
        const rows = [
            [
                "Reference",
                "Member",
                "Amount",
                "Interest Rate",
                "Repayment Period (Months)",
                "Purpose",
                "Status",
                "Request Date",
            ],
            ...loans.map((item) => [
                `LOAN-${item.id}`,
                item.member_name,
                item.amount,
                item.interest_rate,
                item.repayment_period,
                item.purpose,
                item.status,
                item.requested_at,
            ]),
        ];

        exportCSV("ChamaaHub_Loan_Report.csv", rows);
    };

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

    return (
        <div>
            <PageHeader
                title="Reports"
                description="Financial summaries and records for your Chama."
            />

            {error && (
                <div className="alert alert-danger d-flex align-items-center">
                    <AlertCircle size={18} className="me-2" />
                    {error}
                </div>
            )}

            <div className="d-flex justify-content-end mb-3">
                <button
                    className="btn btn-outline-secondary btn-sm"
                    onClick={fetchReports}
                    disabled={loading}
                >
                    <RefreshCw size={15} className="me-2" />
                    Refresh Reports
                </button>
            </div>

            {loading ? (
                <div className="text-center py-5">
                    <div className="spinner-border text-primary" />
                    <p className="text-secondary mt-2">
                        Generating financial summaries...
                    </p>
                </div>
            ) : (
                <>
                    {/* Financial Summary */}
                    <h5 className="fw-semibold mb-3">
                        Contribution Overview
                    </h5>

                    <div className="row g-3 mb-4">
                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm p-3 h-100">
                                <div className="d-flex justify-content-between align-items-center">
                                    <div>
                                        <p className="text-secondary small mb-1">
                                            Contributions Received
                                        </p>
                                        <h4 className="fw-bold mb-0">
                                            {money(totalReceived)}
                                        </h4>
                                    </div>
                                    <div className="bg-success-subtle text-success rounded p-3">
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
                                            Pending Contributions
                                        </p>
                                        <h4 className="fw-bold mb-0">
                                            {money(pendingContributions)}
                                        </h4>
                                    </div>
                                    <div className="bg-warning-subtle text-warning rounded p-3">
                                        <Clock size={22} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm p-3 h-100">
                                <div className="d-flex justify-content-between align-items-center">
                                    <div>
                                        <p className="text-secondary small mb-1">
                                            Overdue Contributions
                                        </p>
                                        <h4 className="fw-bold mb-0">
                                            {money(overdueContributions)}
                                        </h4>
                                    </div>
                                    <div className="bg-danger-subtle text-danger rounded p-3">
                                        <AlertCircle size={22} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Loan Summary */}
                    <h5 className="fw-semibold mb-3">
                        Loan Overview
                    </h5>

                    <div className="row g-3 mb-4">
                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm p-3 h-100">
                                <p className="text-secondary small mb-1">
                                    Total Loan Applications
                                </p>
                                <h4 className="fw-bold mb-0">
                                    {loans.length}
                                </h4>
                            </div>
                        </div>

                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm p-3 h-100">
                                <p className="text-secondary small mb-1">
                                    Approved Loan Applications
                                </p>
                                <h4 className="fw-bold mb-0">
                                    {approvedLoans.length}
                                </h4>
                                <small className="text-secondary">
                                    {money(approvedLoanAmount)} in approved applications
                                </small>
                            </div>
                        </div>

                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm p-3 h-100">
                                <p className="text-secondary small mb-1">
                                    Pending Loan Applications
                                </p>
                                <h4 className="fw-bold mb-0">
                                    {pendingLoans.length}
                                </h4>
                            </div>
                        </div>
                    </div>

                    {/* Contribution Report */}
                    <div className="card border-0 shadow-sm mb-4">
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                                <div>
                                    <h5 className="fw-semibold mb-1">
                                        Contribution Report
                                    </h5>
                                    <p className="text-secondary small mb-0">
                                        Member contribution records.
                                    </p>
                                </div>

                                <button
                                    className="btn btn-outline-success btn-sm"
                                    onClick={exportContributions}
                                >
                                    <Download size={15} className="me-2" />
                                    Export CSV
                                </button>
                            </div>

                            <div className="table-responsive">
                                <table className="table align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Member</th>
                                            <th>Type</th>
                                            <th>Amount</th>
                                            <th>Due Date</th>
                                            <th>Payment Date</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {contributions.length > 0 ? (
                                            contributions.map((item) => (
                                                <tr key={item.id}>
                                                    <td className="fw-medium">
                                                        {item.member_name}
                                                    </td>
                                                    <td>{item.contribution_type}</td>
                                                    <td className="fw-semibold">
                                                        {money(item.amount)}
                                                    </td>
                                                    <td>{formatDate(item.due_date)}</td>
                                                    <td>{formatDate(item.payment_date)}</td>
                                                    <td>{statusBadge(item.status)}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="text-center text-secondary py-4">
                                                    No contribution records available.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Loan Report */}
                    <div className="card border-0 shadow-sm mb-4">
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                                <div>
                                    <h5 className="fw-semibold mb-1">
                                        Loan Report
                                    </h5>
                                    <p className="text-secondary small mb-0">
                                        Loan applications and review status.
                                    </p>
                                </div>

                                <button
                                    className="btn btn-outline-success btn-sm"
                                    onClick={exportLoans}
                                >
                                    <Download size={15} className="me-2" />
                                    Export CSV
                                </button>
                            </div>

                            <div className="table-responsive">
                                <table className="table align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Member</th>
                                            <th>Amount</th>
                                            <th>Interest</th>
                                            <th>Period</th>
                                            <th>Request Date</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {loans.length > 0 ? (
                                            loans.map((item) => (
                                                <tr key={item.id}>
                                                    <td className="fw-medium">
                                                        {item.member_name}
                                                    </td>
                                                    <td className="fw-semibold">
                                                        {money(item.amount)}
                                                    </td>
                                                    <td>{item.interest_rate}%</td>
                                                    <td>{item.repayment_period} months</td>
                                                    <td>{formatDate(item.requested_at)}</td>
                                                    <td>{statusBadge(item.status)}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="text-center text-secondary py-4">
                                                    No loan applications available.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="text-secondary small mb-3">
                        <CheckCircle size={14} className="me-1" />
                        Reports are calculated from available contribution and loan records.
                        Approved loan applications are not treated as confirmed disbursements.
                    </div>
                </>
            )}
        </div>
    );
}
