
import { useEffect, useState } from "react";
import axios from "axios";
import {
    Wallet,
    HandCoins,
    CalendarDays,
    TrendingUp,
    ArrowDownLeft,
    Bell,
    Clock,
    RefreshCw,
    AlertCircle,
} from "lucide-react";
import PageHeader from "../components/PageHeader";

const API = (
    import.meta.env.VITE_API_URL ||
    "https://chamaahub.onrender.com/api/v1"
).replace(/\/+$/, "");

export default function MemberDashboard() {
    const [membership, setMembership] = useState(null);
    const [contributions, setContributions] = useState([]);
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboard = async () => {
        setLoading(true);
        setError("");

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("access")}`,
                },
            };

            const [userResponse, contributionResponse, loanResponse] =
                await Promise.all([
                    axios.get(`${API}/auth/me/`, config),
                    axios.get(`${API}/contributions/`, config),
                    axios.get(`${API}/loans/`, config),
                ]);

            const memberships = userResponse.data.memberships || [];

            const memberMembership = memberships.find(
                (item) =>
                    item.role?.toLowerCase() === "member" &&
                    item.status?.toLowerCase() === "active"
            ) || memberships.find(
                (item) => item.role?.toLowerCase() === "member"
            );

            if (!memberMembership) {
                throw new Error("No active Member membership was found.");
            }

            setMembership({
                ...memberMembership,
                username: userResponse.data.username,
                chama_name:
                    memberMembership.chama_name ||
                    memberMembership.chama?.name ||
                    userResponse.data.chama_name ||
                    userResponse.data.chama?.name,
            });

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
            console.error("Member dashboard error:", err);

            setError(
                err.response?.data?.detail ||
                err.message ||
                "Unable to load your dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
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

    const totalContributions = contributions
        .filter((item) => item.status === "Paid")
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const pendingContributions = contributions.filter(
        (item) => item.status === "Pending"
    );

    const overdueContributions = contributions.filter(
        (item) => item.status === "Overdue"
    );

    const outstandingContributionAmount = [
        ...pendingContributions,
        ...overdueContributions,
    ].reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const pendingLoans = loans.filter(
        (item) => item.status === "Pending"
    );

    const approvedLoans = loans.filter(
        (item) => ["Approved", "Active"].includes(item.status)
    );

    const completedLoans = loans.filter(
        (item) => item.status === "Completed"
    );

    const recentActivities = [
        ...contributions.map((item) => ({
            id: `contribution-${item.id}`,
            title: `${item.contribution_type || "General"} Contribution`,
            date: item.payment_date || item.created_at || item.due_date,
            amount: Number(item.amount || 0),
            status: item.status,
            category: "Contribution",
        })),
        ...loans.map((item) => ({
            id: `loan-${item.id}`,
            title: "Loan Application",
            date: item.requested_at,
            amount: Number(item.amount || 0),
            status: item.status,
            category: "Loan",
        })),
    ]
        .sort(
            (a, b) =>
                new Date(b.date || 0) - new Date(a.date || 0)
        )
        .slice(0, 5);

    const nextContribution = [...pendingContributions]
        .sort(
            (a, b) =>
                new Date(a.due_date) - new Date(b.due_date)
        )[0];

    const paymentStatus =
        overdueContributions.length > 0
            ? "Overdue"
            : pendingContributions.length > 0
                ? "Pending"
                : "Up to date";

    const statusClass =
        paymentStatus === "Overdue"
            ? "text-danger"
            : paymentStatus === "Pending"
                ? "text-warning"
                : "text-success";

    const badgeClass = (status) => {
        switch (status) {
            case "Paid":
            case "Approved":
            case "Completed":
                return "bg-success-subtle text-success";
            case "Pending":
                return "bg-warning-subtle text-warning-emphasis";
            case "Overdue":
            case "Rejected":
                return "bg-danger-subtle text-danger";
            case "Active":
                return "bg-primary-subtle text-primary";
            default:
                return "bg-secondary-subtle text-secondary";
        }
    };

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" />
                <p className="text-secondary mt-2">
                    Loading your dashboard...
                </p>
            </div>
        );
    }

    return (
        <div>
            <PageHeader
                title="Member Dashboard"
                description={`Welcome back, ${membership?.username || "Member"}. Here's your financial overview.`}
            />

            {error && (
                <div className="alert alert-danger d-flex align-items-center">
                    <AlertCircle size={18} className="me-2" />
                    {error}
                </div>
            )}

            {!error && (
                <>
                    {/* Welcome Banner */}
                    <div
                        className="card border-0 shadow-sm mb-4 overflow-hidden"
                        style={{
                            background: "linear-gradient(120deg, #123B35, #198754)",
                            color: "white",
                        }}
                    >
                        <div className="card-body p-4">
                            <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                                <div>
                                    <small className="opacity-75">
                                        MEMBER PORTAL
                                    </small>
                                    <h4 className="fw-bold mt-2 mb-2">
                                        Welcome back, {membership?.username}!
                                    </h4>
                                    <p className="mb-2">
                                        Your savings journey, all in one place.
                                    </p>
                                    <small>
                                        {membership?.chama_name || "My Chama"} · Active Member
                                    </small>
                                </div>

                                <button
                                    className="btn btn-outline-light btn-sm"
                                    onClick={fetchDashboard}
                                >
                                    <RefreshCw size={15} className="me-2" />
                                    Refresh
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Summary Cards */}
                    <div className="row g-3 mb-4">
                        <div className="col-md-6 col-xl-3">
                            <div className="card border-0 shadow-sm p-3 h-100">
                                <Wallet className="text-success mb-3" size={24} />
                                <small className="text-secondary">
                                    Total Contributions Paid
                                </small>
                                <h4 className="fw-bold mt-1">
                                    {money(totalContributions)}
                                </h4>
                                <small className="text-success">
                                    {contributions.filter(
                                        (item) => item.status === "Paid"
                                    ).length} successful records
                                </small>
                            </div>
                        </div>

                        <div className="col-md-6 col-xl-3">
                            <div className="card border-0 shadow-sm p-3 h-100">
                                <HandCoins className="text-primary mb-3" size={24} />
                                <small className="text-secondary">
                                    Approved Loan Applications
                                </small>
                                <h4 className="fw-bold mt-1">
                                    {approvedLoans.length}
                                </h4>
                                <small className="text-secondary">
                                    {pendingLoans.length} awaiting review
                                </small>
                            </div>
                        </div>

                        <div className="col-md-6 col-xl-3">
                            <div className="card border-0 shadow-sm p-3 h-100">
                                <CalendarDays className="text-warning mb-3" size={24} />
                                <small className="text-secondary">
                                    Next Contribution
                                </small>
                                <h4 className="fw-bold mt-1">
                                    {nextContribution
                                        ? money(nextContribution.amount)
                                        : "—"}
                                </h4>
                                <small className="text-secondary">
                                    {nextContribution
                                        ? `Due ${formatDate(nextContribution.due_date)}`
                                        : "No pending contribution"}
                                </small>
                            </div>
                        </div>

                        <div className="col-md-6 col-xl-3">
                            <div className="card border-0 shadow-sm p-3 h-100">
                                <TrendingUp className="text-info mb-3" size={24} />
                                <small className="text-secondary">
                                    Payment Status
                                </small>
                                <h4 className={`fw-bold mt-1 ${statusClass}`}>
                                    {paymentStatus}
                                </h4>
                                <small className="text-secondary">
                                    {money(outstandingContributionAmount)} outstanding
                                </small>
                            </div>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="row g-4 mb-4">
                        <div className="col-lg-8">
                            <div className="card border-0 shadow-sm p-3 h-100">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <div>
                                        <h5 className="fw-bold mb-1">
                                            Recent Activity
                                        </h5>
                                        <small className="text-secondary">
                                            Your latest contribution and loan records.
                                        </small>
                                    </div>
                                </div>

                                <div className="table-responsive">
                                    <table className="table align-middle">
                                        <thead className="table-light">
                                            <tr>
                                                <th>Activity</th>
                                                <th>Date</th>
                                                <th>Amount</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {recentActivities.length > 0 ? (
                                                recentActivities.map((item) => (
                                                    <tr key={item.id}>
                                                        <td>
                                                            <strong>{item.title}</strong>
                                                            <small className="d-block text-secondary">
                                                                {item.category}
                                                            </small>
                                                        </td>

                                                        <td className="small">
                                                            {formatDate(item.date)}
                                                        </td>

                                                        <td className="fw-semibold">
                                                            {money(item.amount)}
                                                        </td>

                                                        <td>
                                                            <span className={`badge ${badgeClass(item.status)}`}>
                                                                {item.status}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="4" className="text-center text-secondary py-4">
                                                        No activity recorded yet.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Chama Details */}
                        <div className="col-lg-4">
                            <div className="card border-0 shadow-sm p-3 h-100">
                                <h5 className="fw-bold mb-3">
                                    My Chama Details
                                </h5>

                                <div className="mb-3">
                                    <small className="text-secondary">
                                        Group Name
                                    </small>
                                    <h6 className="fw-bold">
                                        {membership?.chama_name || "—"}
                                    </h6>
                                </div>

                                <div className="mb-3">
                                    <small className="text-secondary">
                                        My Role
                                    </small>
                                    <h6>{membership?.role || "Member"}</h6>
                                </div>

                                <div className="mb-3">
                                    <small className="text-secondary">
                                        Membership Status
                                    </small>
                                    <h6 className="text-success">
                                        {membership?.status || "Active"}
                                    </h6>
                                </div>

                                <div>
                                    <small className="text-secondary">
                                        Membership ID
                                    </small>
                                    <h6>
                                        #{membership?.membership_id || membership?.id || "—"}
                                    </h6>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Financial Overview */}
                    <div className="card border-0 shadow-sm p-3 mb-4">
                        <h5 className="fw-bold mb-3">
                            My Financial Overview
                        </h5>

                        <div className="row g-3">
                            <div className="col-md-4">
                                <div className="border rounded p-3 h-100">
                                    <div className="d-flex align-items-center gap-2 mb-2">
                                        <ArrowDownLeft className="text-success" size={19} />
                                        <span className="text-secondary small">
                                            Contributions Paid
                                        </span>
                                    </div>
                                    <h5 className="fw-bold mb-0">
                                        {money(totalContributions)}
                                    </h5>
                                </div>
                            </div>

                            <div className="col-md-4">
                                <div className="border rounded p-3 h-100">
                                    <div className="d-flex align-items-center gap-2 mb-2">
                                        <Clock className="text-warning" size={19} />
                                        <span className="text-secondary small">
                                            Outstanding Contributions
                                        </span>
                                    </div>
                                    <h5 className="fw-bold mb-0">
                                        {money(outstandingContributionAmount)}
                                    </h5>
                                </div>
                            </div>

                            <div className="col-md-4">
                                <div className="border rounded p-3 h-100">
                                    <div className="d-flex align-items-center gap-2 mb-2">
                                        <HandCoins className="text-primary" size={19} />
                                        <span className="text-secondary small">
                                            Completed Loans
                                        </span>
                                    </div>
                                    <h5 className="fw-bold mb-0">
                                        {completedLoans.length}
                                    </h5>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Announcements */}
                    <div className="card border-0 shadow-sm p-3">
                        <div className="d-flex align-items-center gap-2 mb-2">
                            <Bell size={20} className="text-warning" />
                            <h5 className="fw-bold mb-0">
                                Announcements & Reminders
                            </h5>
                        </div>

                        <p className="text-secondary mb-0">
                            Group announcements and automated reminders will
                            appear here once the announcements feature is implemented.
                        </p>
                    </div>
                </>
            )}
        </div>
    );
}
