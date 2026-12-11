import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
    Users,
    Wallet,
    HandCoins,
    CreditCard,
    Plus,
    FileText,
    ArrowUpRight,
    ArrowDownRight,
    RefreshCw,
    AlertCircle,
} from "lucide-react";

const API = (
    import.meta.env.VITE_API_URL ||
    "https://chamaahub.onrender.com/api/v1"
).replace(/\/+$/, "");

export default function Dashboard() {
    const navigate = useNavigate();

    const [members, setMembers] = useState([]);
    const [contributions, setContributions] = useState([]);
    const [loans, setLoans] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [chamaName, setChamaName] = useState("Your Chama");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const headers = {
        Authorization: `Bearer ${localStorage.getItem("access")}`,
    };

    const getList = data =>
        Array.isArray(data) ? data : data?.results || [];

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const [
                userResponse,
                membersResponse,
                contributionsResponse,
                loansResponse,
                accountsResponse,
                chamasResponse,
            ] = await Promise.all([
                axios.get(`${API}/auth/me/`, { headers }),
                axios.get(`${API}/members/`, { headers }),
                axios.get(`${API}/contributions/`, { headers }),
                axios.get(`${API}/loans/`, { headers }),
                axios.get(`${API}/accounts/`, { headers }),
                axios.get(`${API}/chamas/`, { headers }),
            ]);

            // Get the logged-in user's Chama membership
            const memberships = userResponse.data.memberships || [];

            const currentMembership =
                memberships.find(item => item.role === "Chairperson") ||
                memberships.find(item => item.role === "Treasurer") ||
                memberships[0];

            // Get Chamas returned by the backend
            const chamas = getList(chamasResponse.data);

            // Match the user's membership to its Chama
            const membershipChamaId =
                currentMembership?.chama ??
                currentMembership?.chama_id;

            const currentChama =
                chamas.find(
                    chama =>
                        String(chama.id) === String(membershipChamaId)
                ) || chamas[0];

            const actualChamaName =
                currentChama?.name ||
                currentMembership?.chama_name ||
                currentMembership?.chama?.name;

            if (actualChamaName) {
                setChamaName(actualChamaName);
            }

            setMembers(getList(membersResponse.data));
            setContributions(getList(contributionsResponse.data));
            setLoans(getList(loansResponse.data));
            setAccounts(getList(accountsResponse.data));

        } catch (err) {
            console.error("Dashboard error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to load dashboard information. Please refresh."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const now = new Date();

    const isThisMonth = dateValue => {
        if (!dateValue) return false;

        const date = new Date(dateValue);

        return (
            date.getMonth() === now.getMonth() &&
            date.getFullYear() === now.getFullYear()
        );
    };

    const formatCurrency = amount =>
        new Intl.NumberFormat("en-KE", {
            style: "currency",
            currency: "KES",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(Number(amount || 0));

    const formatDate = dateValue => {
        if (!dateValue) return "Date unavailable";

        return new Date(dateValue).toLocaleDateString("en-KE", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    // Member statistics
    const activeMembers = members.filter(
        member => member.status === "Active"
    ).length;

    // Contribution statistics
    const paidContributions = contributions.filter(
        contribution => contribution.status === "Paid"
    );

    const outstandingContributions = contributions.filter(
        contribution =>
            ["Pending", "Rejected", "Overdue"].includes(
                contribution.status
            )
    );

    const submittedContributions = contributions.filter(
        contribution => contribution.status === "Submitted"
    );

    const monthlyContributions = paidContributions.filter(
        contribution => isThisMonth(
            contribution.payment_date || contribution.created_at
        )
    );

    const monthlyContributionTotal = monthlyContributions.reduce(
        (total, contribution) =>
            total + Number(contribution.amount || 0),
        0
    );

    const pendingContributionTotal = outstandingContributions.reduce(
        (total, contribution) =>
            total + Number(contribution.amount || 0),
        0
    );

    // Loan statistics
    const pendingLoans = loans.filter(
        loan => loan.status === "Pending"
    );

    const approvedLoans = loans.filter(
        loan => loan.status === "Approved"
    );

    const activeLoans = loans.filter(
        loan => loan.status === "Active"
    );

    // Account statistics
    const activeAccounts = accounts.filter(
        account => account.status === "Active"
    );

    const totalBalance = activeAccounts.reduce(
        (total, account) =>
            total + Number(account.current_balance || 0),
        0
    );

    // Recent activity
    const recentActivities = [
        ...contributions.map(item => ({
            id: `contribution-${item.id}`,
            title: `Contribution: ${item.member_name || "Member"}`,
            description: `${item.contribution_type || "Contribution"} payment`,
            amount: Number(item.amount || 0),
            status: item.status,
            date: item.created_at,
            type: "Contribution",
        })),

        ...loans.map(item => ({
            id: `loan-${item.id}`,
            title: `Loan application: ${item.member_name || "Member"}`,
            description: "Loan request",
            amount: Number(item.amount || 0),
            status: item.status,
            date: item.requested_at,
            type: "Loan",
        })),
    ]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 6);

    const stats = [
        {
            title: "Total Members",
            value: members.length,
            note: `${activeMembers} active members`,
            icon: Users,
            color: "blue",
        },
        {
            title: "Active Loans",
            value: activeLoans.length,
            note: `${approvedLoans.length} approved applications`,
            icon: HandCoins,
            color: "purple",
        },
        {
            title: "Contributions This Month",
            value: formatCurrency(monthlyContributionTotal),
            note: `${monthlyContributions.length} payments recorded`,
            icon: Wallet,
            color: "green",
        },
        {
            title: "Financial Accounts",
            value: accounts.length,
            note: `${activeAccounts.length} active accounts`,
            icon: CreditCard,
            color: "yellow",
        },
    ];

    const actions = [
        {
            name: "Record Contribution",
            icon: Wallet,
            color: "green",
            path: "/contributions",
        },
        {
            name: "Review Loans",
            icon: HandCoins,
            color: "purple",
            path: "/loans",
        },
        {
            name: "Add Member",
            icon: Plus,
            color: "blue",
            path: "/members",
        },
        {
            name: "View Transactions",
            icon: FileText,
            color: "indigo",
            path: "/transactions",
        },
    ];

    return (
        <div className="dashboard">

            {error && (
                <div className="alert alert-danger d-flex align-items-center justify-content-between gap-2">
                    <span>
                        <AlertCircle size={18} className="me-2" />
                        {error}
                    </span>

                    <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={fetchDashboard}
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Welcome section */}
            <section className="welcome-banner">
                <div>
                    <span className="owner-badge">CHAIRPERSON</span>

                    <h2>Welcome back!</h2>

                    <h6>{chamaName}</h6>

                    <p>
                        Here's an overview of your group's financial activities.
                    </p>
                </div>

                <div className="balance">
                    <small>Recorded Account Balance</small>

                    <h2>
                        {loading ? "Loading..." : formatCurrency(totalBalance)}
                    </h2>

                    <small>
                        Based on active account balances
                    </small>
                </div>
            </section>

            {/* Pending actions */}
            <section className="dashboard-section">
                <h5>Pending Actions</h5>

                <div className="pending-grid">

                    <div
                        className="pending-item"
                        onClick={() => navigate("/contributions")}
                        role="button"
                    >
                        <span className="action-icon blue">
                            <Wallet size={20} />
                        </span>

                        <div>
                            <strong>Outstanding Contributions</strong>
                            <small>
                                Awaiting payment or requiring repayment
                            </small>
                        </div>

                        <span className="count-badge">
                            {loading ? "..." : outstandingContributions.length}
                        </span>
                    </div>

                    <div
                        className="pending-item"
                        onClick={() => navigate("/loans")}
                        role="button"
                    >
                        <span className="action-icon yellow">
                            <HandCoins size={20} />
                        </span>

                        <div>
                            <strong>Loan Applications</strong>
                            <small>Awaiting approval</small>
                        </div>

                        <span className="count-badge">
                            {loading ? "..." : pendingLoans.length}
                        </span>
                    </div>

                    <div
                        className="pending-item"
                        onClick={() => navigate("/contributions")}
                        role="button"
                    >
                        <span className="action-icon green">
                            <Wallet size={20} />
                        </span>

                        <div>
                            <strong>Outstanding Amount</strong>
                            <small>
                                Total unpaid contribution value
                            </small>
                        </div>

                        <span className="count-badge">
                            {loading
                                ? "..."
                                : formatCurrency(pendingContributionTotal)}
                        </span>
                    </div>

                    <div
                        className="pending-item"
                        onClick={() => navigate("/contributions")}
                        role="button"
                    >
                        <span className="action-icon blue">
                            <AlertCircle size={20} />
                        </span>

                        <div>
                            <strong>Awaiting Approval</strong>
                            <small>Submitted payments to review</small>
                        </div>

                        <span className="count-badge">
                            {loading ? "..." : submittedContributions.length}
                        </span>
                    </div>

                </div>
            </section>

            {/* Statistics */}
            <section className="stats-grid">
                {stats.map(stat => {
                    const Icon = stat.icon;

                    return (
                        <div className="stat-card" key={stat.title}>
                            <div className="stat-top">
                                <div>
                                    <small>{stat.title}</small>

                                    <h3>
                                        {loading ? "..." : stat.value}
                                    </h3>

                                    <p>{loading ? "Loading..." : stat.note}</p>
                                </div>

                                <span className={`action-icon ${stat.color}`}>
                                    <Icon size={21} />
                                </span>
                            </div>
                        </div>
                    );
                })}
            </section>

            {/* Quick actions */}
            <section className="dashboard-section">
                <h5>Quick Actions</h5>

                <div className="quick-actions">
                    {actions.map(action => {
                        const Icon = action.icon;

                        return (
                            <button
                                className={`quick-action ${action.color}`}
                                key={action.name}
                                onClick={() => navigate(action.path)}
                            >
                                <Icon size={22} />
                                <span>{action.name}</span>
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* Bottom section */}
            <section className="bottom-grid">

                <div className="dashboard-section recent-card">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="mb-0">Recent Activity</h5>

                        <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={fetchDashboard}
                            title="Refresh dashboard"
                        >
                            <RefreshCw size={15} />
                        </button>
                    </div>

                    {loading ? (
                        <div className="empty-state">
                            Loading recent activity...
                        </div>
                    ) : recentActivities.length === 0 ? (
                        <div className="empty-state">
                            No recent activity recorded yet.
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table align-middle">
                                <thead>
                                    <tr>
                                        <th>Activity</th>
                                        <th>Type</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                        <th>Date</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {recentActivities.map(activity => (
                                        <tr key={activity.id}>
                                            <td>
                                                <strong>{activity.title}</strong>
                                                <div className="small text-secondary">
                                                    {activity.description}
                                                </div>
                                            </td>

                                            <td>{activity.type}</td>

                                            <td>
                                                {formatCurrency(activity.amount)}
                                            </td>

                                            <td>
                                                <span className={`badge ${
                                                    activity.status === "Paid" ||
                                                    activity.status === "Approved" ||
                                                    activity.status === "Completed"
                                                        ? "bg-success bg-opacity-10 text-success"
                                                        : activity.status === "Pending" ||
                                                          activity.status === "Submitted"
                                                            ? "bg-warning bg-opacity-10 text-warning"
                                                            : activity.status === "Rejected" ||
                                                              activity.status === "Overdue"
                                                                ? "bg-danger bg-opacity-10 text-danger"
                                                                : "bg-secondary bg-opacity-10 text-secondary"
                                                }`}>
                                                    {activity.status}
                                                </span>
                                            </td>

                                            <td className="small text-secondary">
                                                {formatDate(activity.date)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="dashboard-section summary-card">
                    <h5>This Month Summary</h5>

                    <div className="summary-row">
                        <span>
                            <ArrowUpRight size={18} />
                            Confirmed Contributions
                        </span>

                        <strong className="text-success">
                            {loading
                                ? "..."
                                : formatCurrency(monthlyContributionTotal)}
                        </strong>
                    </div>

                    <div className="summary-row">
                        <span>
                            <ArrowDownRight size={18} />
                            Recorded Expenses
                        </span>

                        <strong className="text-danger">
                            Not tracked yet
                        </strong>
                    </div>

                    <div className="summary-row net-position">
                        <span>Net Position</span>
                        <strong>Not yet available</strong>
                    </div>

                    <p className="small text-secondary mt-3 mb-0">
                        Expense and withdrawal tracking will be connected
                        when the account transaction functionality is implemented.
                    </p>
                </div>

            </section>

            {!loading && (
                <div className="text-secondary small mt-3">
                    Dashboard figures are calculated from currently recorded
                    ChamaaHub data.
                </div>
            )}

        </div>
    );
}