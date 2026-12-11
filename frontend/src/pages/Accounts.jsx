
import { useEffect, useState } from "react";
import axios from "axios";
import {
    Wallet,
    Banknote,
    Smartphone,
    Building2,
    Plus,
    Search,
    RefreshCw,
    Pencil,
    Power,
    X,
    AlertCircle
} from "lucide-react";

import PageHeader from "../components/PageHeader";

const API = "https://chamaahub.onrender.com/api/v1";

export default function Accounts() {
    const [accounts, setAccounts] = useState([]);
    const [chamas, setChamas] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [showModal, setShowModal] = useState(false);
    const [editingAccount, setEditingAccount] = useState(null);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        chama: "",
        account_name: "",
        account_type: "Cash",
        account_number: "",
        opening_balance: "",
        description: ""
    });

    const token = localStorage.getItem("access");

    const headers = {
        Authorization: `Bearer ${token}`
    };

    const fetchAccounts = async () => {
        try {
            setLoading(true);
            setError("");

            const [accountResponse, userResponse] = await Promise.all([
                axios.get(`${API}accounts/`, { headers }),
                axios.get(`${API}auth/me/`, { headers })
            ]);

            const accountData = accountResponse.data;
            setAccounts(
                Array.isArray(accountData)
                    ? accountData
                    : accountData.results || []
            );

            const memberships = userResponse.data.memberships || [];

            const authorizedChamas = memberships.filter(
                membership =>
                    ["Chairperson", "Treasurer"].includes(membership.role)
            );

            setChamas(authorizedChamas);

            if (authorizedChamas.length > 0) {
                setForm(previous => ({
                    ...previous,
                    chama: String(authorizedChamas[0].chama_id)
                }));
            }

        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.detail ||
                "Unable to load financial accounts."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAccounts();
    }, []);

    const openAddModal = () => {
        setEditingAccount(null);

        setForm({
            chama: chamas.length > 0
                ? String(chamas[0].chama_id)
                : "",
            account_name: "",
            account_type: "Cash",
            account_number: "",
            opening_balance: "",
            description: ""
        });

        setError("");
        setShowModal(true);
    };

    const openEditModal = account => {
        setEditingAccount(account);

        setForm({
            chama: String(account.chama),
            account_name: account.account_name,
            account_type: account.account_type,
            account_number: account.account_number || "",
            opening_balance: account.opening_balance,
            description: account.description || ""
        });

        setError("");
        setShowModal(true);
    };

    const handleChange = e => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async e => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const payload = {
                ...form,
                opening_balance: Number(form.opening_balance || 0)
            };

            if (editingAccount) {
                delete payload.chama;
                delete payload.opening_balance;

                await axios.patch(
                    `${API}accounts/${editingAccount.id}/`,
                    payload,
                    { headers }
                );

                setSuccess("Account updated successfully.");

            } else {
                await axios.post(
                    `${API}accounts/`,
                    payload,
                    { headers }
                );

                setSuccess("Account created successfully.");
            }

            setShowModal(false);
            await fetchAccounts();

        } catch (err) {
            console.error(err);

            const data = err.response?.data;

            setError(
                data?.detail ||
                Object.values(data || {}).flat().join(" ") ||
                "Something went wrong. Please try again."
            );

        } finally {
            setSaving(false);
        }
    };

    const toggleStatus = async account => {
        const newStatus =
            account.status === "Active" ? "Inactive" : "Active";

        const confirmed = window.confirm(
            `Are you sure you want to ${newStatus === "Active" ? "activate" : "deactivate"} this account?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await axios.patch(
                `${API}accounts/${account.id}/`,
                { status: newStatus },
                { headers }
            );

            setSuccess(`Account ${newStatus.toLowerCase()} successfully.`);
            await fetchAccounts();

        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.detail ||
                "Unable to update account status."
            );
        }
    };

    const filteredAccounts = accounts.filter(account => {
        const matchesSearch =
            account.account_name.toLowerCase().includes(search.toLowerCase()) ||
            account.account_type.toLowerCase().includes(search.toLowerCase()) ||
            (account.account_number || "").toLowerCase().includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "All" || account.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const totalBalance = accounts
        .filter(account => account.status === "Active")
        .reduce(
            (total, account) => total + Number(account.current_balance || 0),
            0
        );

    const activeAccounts = accounts.filter(
        account => account.status === "Active"
    ).length;

    const getAccountIcon = type => {
        switch (type) {
            case "Bank":
                return <Building2 size={22} />;
            case "M-Pesa":
                return <Smartphone size={22} />;
            default:
                return <Banknote size={22} />;
        }
    };

    const formatCurrency = amount =>
        new Intl.NumberFormat("en-KE", {
            style: "currency",
            currency: "KES",
            maximumFractionDigits: 2
        }).format(Number(amount || 0));

    return (
        <div>
            <PageHeader
                title="Accounts"
                description="Manage your Chama's financial accounts and balances."
            />

            {error && !showModal && (
                <div className="alert alert-danger d-flex align-items-center gap-2">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {success && (
                <div className="alert alert-success">
                    {success}
                </div>
            )}

            {/* Summary cards */}
            <div className="row g-3 mb-4">

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3 h-100">
                        <div className="d-flex justify-content-between">
                            <div>
                                <p className="text-secondary mb-1">
                                    Total Account Balance
                                </p>
                                <h4 className="fw-bold mb-0">
                                    {formatCurrency(totalBalance)}
                                </h4>
                            </div>

                            <div className="bg-primary bg-opacity-10 text-primary rounded p-3">
                                <Wallet size={23} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3 h-100">
                        <div className="d-flex justify-content-between">
                            <div>
                                <p className="text-secondary mb-1">
                                    Total Accounts
                                </p>
                                <h4 className="fw-bold mb-0">
                                    {accounts.length}
                                </h4>
                            </div>

                            <div className="bg-info bg-opacity-10 text-info rounded p-3">
                                <Building2 size={23} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3 h-100">
                        <div className="d-flex justify-content-between">
                            <div>
                                <p className="text-secondary mb-1">
                                    Active Accounts
                                </p>
                                <h4 className="fw-bold mb-0">
                                    {activeAccounts}
                                </h4>
                            </div>

                            <div className="bg-success bg-opacity-10 text-success rounded p-3">
                                <Banknote size={23} />
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            {/* Account records */}
            <div className="card border-0 shadow-sm">

                <div className="card-body">

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                        <div>
                            <h5 className="fw-semibold mb-1">
                                Financial Accounts
                            </h5>
                            <p className="text-secondary small mb-0">
                                Manage cash, bank and mobile money accounts.
                            </p>
                        </div>

                        <div className="d-flex gap-2">
                            <button
                                className="btn btn-outline-secondary"
                                onClick={fetchAccounts}
                                title="Refresh accounts"
                            >
                                <RefreshCw size={17} />
                            </button>

                            <button
                                className="btn btn-primary d-flex align-items-center gap-2"
                                onClick={openAddModal}
                                disabled={chamas.length === 0}
                            >
                                <Plus size={18} />
                                Add Account
                            </button>
                        </div>

                    </div>

                    <div className="row g-2 mb-4">

                        <div className="col-md-7">
                            <div className="input-group">
                                <span className="input-group-text bg-white">
                                    <Search size={17} />
                                </span>

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search accounts..."
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="col-md-3">
                            <select
                                className="form-select"
                                value={statusFilter}
                                onChange={e => setStatusFilter(e.target.value)}
                            >
                                <option value="All">All statuses</option>
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>

                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" />
                            <p className="text-secondary mt-2">
                                Loading accounts...
                            </p>
                        </div>
                    ) : filteredAccounts.length === 0 ? (
                        <div className="text-center py-5">
                            <Wallet
                                size={42}
                                className="text-secondary mb-3"
                            />
                            <h6>No accounts found</h6>
                            <p className="text-secondary small">
                                Add a financial account to get started.
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table align-middle">

                                <thead className="table-light">
                                    <tr>
                                        <th>Account</th>
                                        <th>Type</th>
                                        <th>Account Number</th>
                                        <th>Balance</th>
                                        <th>Status</th>
                                        <th className="text-end">Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredAccounts.map(account => (
                                        <tr key={account.id}>

                                            <td>
                                                <div className="d-flex align-items-center gap-2">
                                                    <div className="bg-light rounded p-2">
                                                        {getAccountIcon(account.account_type)}
                                                    </div>

                                                    <div>
                                                        <div className="fw-semibold">
                                                            {account.account_name}
                                                        </div>
                                                        <small className="text-secondary">
                                                            {account.chama_name}
                                                        </small>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>{account.account_type}</td>

                                            <td>
                                                {account.account_number || "—"}
                                            </td>

                                            <td className="fw-semibold">
                                                {formatCurrency(account.current_balance)}
                                            </td>

                                            <td>
                                                <span
                                                    className={`badge ${
                                                        account.status === "Active"
                                                            ? "bg-success bg-opacity-10 text-success"
                                                            : "bg-secondary bg-opacity-10 text-secondary"
                                                    }`}
                                                >
                                                    {account.status}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="d-flex justify-content-end gap-2">

                                                    <button
                                                        className="btn btn-sm btn-outline-primary"
                                                        onClick={() => openEditModal(account)}
                                                        title="Edit account"
                                                    >
                                                        <Pencil size={15} />
                                                    </button>

                                                    <button
                                                        className={`btn btn-sm ${
                                                            account.status === "Active"
                                                                ? "btn-outline-danger"
                                                                : "btn-outline-success"
                                                        }`}
                                                        onClick={() => toggleStatus(account)}
                                                        title="Change account status"
                                                    >
                                                        <Power size={15} />
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>

                            </table>
                        </div>
                    )}

                </div>
            </div>

            {/* Add/Edit Account Modal */}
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
                                    <h5 className="modal-title fw-semibold">
                                        {editingAccount ? "Edit Account" : "Add Financial Account"}
                                    </h5>
                                    <small className="text-secondary">
                                        Enter the account information below.
                                    </small>
                                </div>

                                <button
                                    className="btn-close"
                                    onClick={() => setShowModal(false)}
                                />
                            </div>

                            <form onSubmit={handleSubmit}>

                                <div className="modal-body">

                                    {error && (
                                        <div className="alert alert-danger">
                                            {error}
                                        </div>
                                    )}

                                    {!editingAccount && (
                                        <div className="mb-3">
                                            <label className="form-label">
                                                Chama
                                            </label>

                                            <select
                                                name="chama"
                                                className="form-select"
                                                value={form.chama}
                                                onChange={handleChange}
                                                required
                                            >
                                                {chamas.map(membership => (
                                                    <option
                                                        key={membership.chama_id}
                                                        value={membership.chama_id}
                                                    >
                                                        {membership.chama_name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}

                                    <div className="mb-3">
                                        <label className="form-label">
                                            Account Name
                                        </label>

                                        <input
                                            type="text"
                                            name="account_name"
                                            className="form-control"
                                            placeholder="e.g. Main Savings Account"
                                            value={form.account_name}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">
                                            Account Type
                                        </label>

                                        <select
                                            name="account_type"
                                            className="form-select"
                                            value={form.account_type}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="Cash">Cash</option>
                                            <option value="Bank">Bank</option>
                                            <option value="M-Pesa">M-Pesa</option>
                                        </select>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">
                                            Account Number
                                        </label>

                                        <input
                                            type="text"
                                            name="account_number"
                                            className="form-control"
                                            placeholder="Optional"
                                            value={form.account_number}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    {!editingAccount && (
                                        <div className="mb-3">
                                            <label className="form-label">
                                                Opening Balance (KES)
                                            </label>

                                            <input
                                                type="number"
                                                name="opening_balance"
                                                className="form-control"
                                                min="0"
                                                step="0.01"
                                                value={form.opening_balance}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    )}

                                    <div className="mb-3">
                                        <label className="form-label">
                                            Description
                                        </label>

                                        <textarea
                                            name="description"
                                            className="form-control"
                                            rows="3"
                                            placeholder="Optional account description"
                                            value={form.description}
                                            onChange={handleChange}
                                        />
                                    </div>

                                </div>

                                <div className="modal-footer">
                                    <button
                                        type="button"
                                        className="btn btn-light"
                                        onClick={() => setShowModal(false)}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={saving}
                                    >
                                        {saving
                                            ? "Saving..."
                                            : editingAccount
                                                ? "Save Changes"
                                                : "Create Account"}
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
