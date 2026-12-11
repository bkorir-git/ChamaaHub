
import { useEffect, useState } from "react";
import {
    Users,
    Wallet,
    UserRound,
    ShieldCheck,
    Save,
    Info,
} from "lucide-react";
import PageHeader from "../components/PageHeader";

const API_URL = (
    import.meta.env.VITE_API_URL || "https://chamaahub.onrender.com/api/v1"
).replace(/\/+$/, "");

export default function Settings() {
    const [activeTab, setActiveTab] = useState("group");

    const [group, setGroup] = useState({
        name: "",
        registrationNumber: "",
        location: "",
        email: "",
        phone: "",
        description: "",
    });

    const [contribution, setContribution] = useState({
        amount: "2000",
        frequency: "Monthly",
        dueDay: "15",
    });

    const [profile, setProfile] = useState({
        fullName: "",
        email: "",
        phone: "",
    });

    const [chamaId, setChamaId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("info");

    // Load Chama and contribution settings
    useEffect(() => {
        const fetchChama = async () => {
            const token = localStorage.getItem("access");

            if (!token) {
                setMessage("Your session has expired. Please log in again.");
                setMessageType("danger");
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(`${API_URL}/chamas/`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                });

                if (!response.ok) {
                    throw new Error("Unable to load Chama information.");
                }

                const data = await response.json();

                const chamas = Array.isArray(data)
                    ? data
                    : data.results || [];

                if (chamas.length === 0) {
                    throw new Error("No Chama was found for this account.");
                }

                const chama = chamas[0];

                setChamaId(chama.id);

                setGroup({
                    name: chama.name || "",
                    registrationNumber: chama.registration_number || "",
                    location: chama.location || "",
                    email: chama.contact_email || "",
                    phone: chama.contact_phone || "",
                    description: chama.description || "",
                });

                setContribution({
                    amount: String(
                        chama.default_contribution_amount ?? "2000"
                    ),
                    frequency: chama.contribution_frequency || "Monthly",
                    dueDay: String(chama.contribution_due_day ?? "15"),
                });

                setMessage("");
            } catch (error) {
                setMessage(error.message);
                setMessageType("danger");
            } finally {
                setLoading(false);
            }
        };

        fetchChama();
    }, []);

    const updateGroup = (e) => {
        setGroup({
            ...group,
            [e.target.name]: e.target.value,
        });
        setMessage("");
    };

    const updateContribution = (e) => {
        setContribution({
            ...contribution,
            [e.target.name]: e.target.value,
        });
        setMessage("");
    };

    const updateProfile = (e) => {
        setProfile({
            ...profile,
            [e.target.name]: e.target.value,
        });
        setMessage("");
    };

    // Save Chama Profile and Contribution Rules
    const handleSave = async (e) => {
        e.preventDefault();

        if (
            activeTab !== "group" &&
            activeTab !== "contributions"
        ) {
            setMessage(
                "Backend saving for this section will be connected in a later step."
            );
            setMessageType("info");
            return;
        }

        if (!chamaId) {
            setMessage("Chama information is unavailable. Please refresh.");
            setMessageType("danger");
            return;
        }

        const token = localStorage.getItem("access");

        if (!token) {
            setMessage("Your session has expired. Please log in again.");
            setMessageType("danger");
            return;
        }

        setSaving(true);
        setMessage("");

        try {
            const payload =
                activeTab === "group"
                    ? {
                        name: group.name,
                        registration_number: group.registrationNumber,
                        location: group.location,
                        contact_email: group.email,
                        contact_phone: group.phone,
                        description: group.description,
                    }
                    : {
                        default_contribution_amount: contribution.amount,
                        contribution_frequency: contribution.frequency,
                        contribution_due_day: contribution.dueDay,
                    };

            const response = await fetch(
                `${API_URL}/chamas/${chamaId}/`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                const errorMessage = Object.entries(data)
                    .map(([field, errors]) => {
                        const details = Array.isArray(errors)
                            ? errors.join(", ")
                            : typeof errors === "object"
                                ? JSON.stringify(errors)
                                : errors;

                        return `${field}: ${details}`;
                    })
                    .join(" | ");

                throw new Error(
                    errorMessage || "Unable to save settings."
                );
            }

            if (activeTab === "group") {
                setGroup({
                    name: data.name || "",
                    registrationNumber:
                        data.registration_number || "",
                    location: data.location || "",
                    email: data.contact_email || "",
                    phone: data.contact_phone || "",
                    description: data.description || "",
                });

                setMessage("Chama profile updated successfully!");
            } else {
                setContribution({
                    amount: String(
                        data.default_contribution_amount ?? "2000"
                    ),
                    frequency:
                        data.contribution_frequency || "Monthly",
                    dueDay: String(
                        data.contribution_due_day ?? "15"
                    ),
                });

                setMessage(
                    "Contribution rules updated successfully!"
                );
            }

            setMessageType("success");
        } catch (error) {
            setMessage(error.message);
            setMessageType("danger");
        } finally {
            setSaving(false);
        }
    };

    const tabs = [
        { id: "group", label: "Chama Profile", icon: Users },
        { id: "contributions", label: "Contribution Rules", icon: Wallet },
        { id: "profile", label: "My Profile", icon: UserRound },
        { id: "security", label: "Security", icon: ShieldCheck },
    ];

    return (
        <div>
            <PageHeader
                title="Settings"
                description="Manage your Chama information and account preferences."
            />

            <div className="row g-4">

                {/* Settings Navigation */}
                <div className="col-lg-3">
                    <div className="card border-0 shadow-sm p-2">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;

                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    className={`btn text-start d-flex align-items-center gap-2 p-3 mb-1 ${
                                        activeTab === tab.id
                                            ? "btn-primary"
                                            : "btn-light"
                                    }`}
                                    onClick={() => {
                                        setActiveTab(tab.id);
                                        setMessage("");
                                    }}
                                >
                                    <Icon size={18} />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Settings Content */}
                <div className="col-lg-9">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body p-4">

                            {message && (
                                <div className={`alert alert-${messageType}`}>
                                    {message}
                                </div>
                            )}

                            {loading ? (
                                <div className="text-center py-5">
                                    <div
                                        className="spinner-border text-primary"
                                        role="status"
                                    />
                                    <p className="text-secondary mt-2 mb-0">
                                        Loading settings...
                                    </p>
                                </div>
                            ) : (
                                <>
                                    {/* Chama Profile */}
                                    {activeTab === "group" && (
                                        <form onSubmit={handleSave}>
                                            <div className="mb-4">
                                                <h5 className="fw-semibold mb-1">
                                                    Chama Profile
                                                </h5>
                                                <p className="text-secondary small">
                                                    Manage your group's identity and contact information.
                                                </p>
                                            </div>

                                            <div className="mb-3">
                                                <label className="form-label">
                                                    Chama Name
                                                </label>
                                                <input
                                                    type="text"
                                                    name="name"
                                                    className="form-control"
                                                    value={group.name}
                                                    onChange={updateGroup}
                                                    required
                                                />
                                            </div>

                                            <div className="row">
                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">
                                                        Registration Number
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="registrationNumber"
                                                        className="form-control"
                                                        value={group.registrationNumber}
                                                        onChange={updateGroup}
                                                        placeholder="Enter registration number"
                                                    />
                                                </div>

                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">
                                                        Location
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="location"
                                                        className="form-control"
                                                        value={group.location}
                                                        onChange={updateGroup}
                                                        placeholder="Enter group location"
                                                    />
                                                </div>
                                            </div>

                                            <div className="row">
                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">
                                                        Contact Email
                                                    </label>
                                                    <input
                                                        type="email"
                                                        name="email"
                                                        className="form-control"
                                                        value={group.email}
                                                        onChange={updateGroup}
                                                        placeholder="group@example.com"
                                                    />
                                                </div>

                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">
                                                        Contact Phone
                                                    </label>
                                                    <input
                                                        type="tel"
                                                        name="phone"
                                                        className="form-control"
                                                        value={group.phone}
                                                        onChange={updateGroup}
                                                        placeholder="+254..."
                                                    />
                                                </div>
                                            </div>

                                            <div className="mb-4">
                                                <label className="form-label">
                                                    Group Description
                                                </label>
                                                <textarea
                                                    name="description"
                                                    className="form-control"
                                                    rows="3"
                                                    value={group.description}
                                                    onChange={updateGroup}
                                                    placeholder="Briefly describe your Chama..."
                                                />
                                            </div>

                                            <button
                                                className="btn btn-primary"
                                                type="submit"
                                                disabled={saving || !chamaId}
                                            >
                                                {saving ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2" />
                                                        Saving...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Save size={16} className="me-2" />
                                                        Save Changes
                                                    </>
                                                )}
                                            </button>
                                        </form>
                                    )}

                                    {/* Contribution Rules */}
                                    {activeTab === "contributions" && (
                                        <form onSubmit={handleSave}>
                                            <div className="mb-4">
                                                <h5 className="fw-semibold mb-1">
                                                    Contribution Rules
                                                </h5>
                                                <p className="text-secondary small">
                                                    Set your group's default contribution guidelines.
                                                </p>
                                            </div>

                                            <div className="mb-3">
                                                <label className="form-label">
                                                    Default Contribution Amount (KES)
                                                </label>
                                                <input
                                                    type="number"
                                                    name="amount"
                                                    min="0"
                                                    step="0.01"
                                                    className="form-control"
                                                    value={contribution.amount}
                                                    onChange={updateContribution}
                                                    required
                                                />
                                            </div>

                                            <div className="row">
                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">
                                                        Contribution Frequency
                                                    </label>
                                                    <select
                                                        name="frequency"
                                                        className="form-select"
                                                        value={contribution.frequency}
                                                        onChange={updateContribution}
                                                    >
                                                        <option value="Weekly">Weekly</option>
                                                        <option value="Monthly">Monthly</option>
                                                        <option value="Quarterly">Quarterly</option>
                                                        <option value="Annually">Annually</option>
                                                    </select>
                                                </div>

                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">
                                                        Monthly Due Day
                                                    </label>
                                                    <select
                                                        name="dueDay"
                                                        className="form-select"
                                                        value={contribution.dueDay}
                                                        onChange={updateContribution}
                                                    >
                                                        {Array.from(
                                                            { length: 28 },
                                                            (_, index) => index + 1
                                                        ).map((day) => (
                                                            <option
                                                                key={day}
                                                                value={day}
                                                            >
                                                                {day}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>

                                            <button
                                                className="btn btn-primary"
                                                type="submit"
                                                disabled={saving || !chamaId}
                                            >
                                                {saving ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2" />
                                                        Saving...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Save size={16} className="me-2" />
                                                        Save Rules
                                                    </>
                                                )}
                                            </button>
                                        </form>
                                    )}

                                    {/* My Profile */}
                                    {activeTab === "profile" && (
                                        <form onSubmit={handleSave}>
                                            <div className="mb-4">
                                                <h5 className="fw-semibold mb-1">
                                                    My Profile
                                                </h5>
                                                <p className="text-secondary small">
                                                    Manage your personal account information.
                                                </p>
                                            </div>

                                            <div className="mb-3">
                                                <label className="form-label">
                                                    Full Name
                                                </label>
                                                <input
                                                    type="text"
                                                    name="fullName"
                                                    className="form-control"
                                                    value={profile.fullName}
                                                    onChange={updateProfile}
                                                    placeholder="Enter your full name"
                                                />
                                            </div>

                                            <div className="row">
                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">
                                                        Email Address
                                                    </label>
                                                    <input
                                                        type="email"
                                                        name="email"
                                                        className="form-control"
                                                        value={profile.email}
                                                        onChange={updateProfile}
                                                        placeholder="Enter email"
                                                    />
                                                </div>

                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">
                                                        Phone Number
                                                    </label>
                                                    <input
                                                        type="tel"
                                                        name="phone"
                                                        className="form-control"
                                                        value={profile.phone}
                                                        onChange={updateProfile}
                                                        placeholder="+254..."
                                                    />
                                                </div>
                                            </div>

                                            <button
                                                className="btn btn-primary"
                                                type="submit"
                                            >
                                                <Save size={16} className="me-2" />
                                                Update Profile
                                            </button>
                                        </form>
                                    )}

                                    {/* Security */}
                                    {activeTab === "security" && (
                                        <div>
                                            <div className="mb-4">
                                                <h5 className="fw-semibold mb-1">
                                                    Account Security
                                                </h5>
                                                <p className="text-secondary small">
                                                    Password and account protection settings.
                                                </p>
                                            </div>

                                            <div className="border rounded p-3 mb-3">
                                                <div className="d-flex align-items-center gap-3">
                                                    <ShieldCheck
                                                        size={24}
                                                        className="text-success"
                                                    />
                                                    <div>
                                                        <h6 className="mb-1">
                                                            Authentication
                                                        </h6>
                                                        <p className="text-secondary small mb-0">
                                                            Your account uses token-based authentication.
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="border rounded p-3">
                                                <h6 className="mb-1">
                                                    Password Management
                                                </h6>
                                                <p className="text-secondary small mb-3">
                                                    Password change functionality will be connected to the backend.
                                                </p>

                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary btn-sm"
                                                    onClick={() => {
                                                        setMessage(
                                                            "Password management will be enabled when the backend endpoint is implemented."
                                                        );
                                                        setMessageType("info");
                                                    }}
                                                >
                                                    Change Password
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}

                        </div>
                    </div>

                    {/* System Information */}
                    <div className="card border-0 shadow-sm mt-4">
                        <div className="card-body p-3">
                            <div className="d-flex align-items-center gap-2">
                                <Info size={18} className="text-primary" />
                                <div>
                                    <h6 className="mb-1">
                                        ChamaaHub
                                    </h6>
                                    <p className="text-secondary small mb-0">
                                        Group Management Platform · MVP Version
                                    </p>
                                </div>
                                <span className="badge bg-primary-subtle text-primary ms-auto">
                                    MVP
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
