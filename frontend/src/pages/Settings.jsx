
import { useState } from "react";
import {
    Users,
    Wallet,
    UserRound,
    ShieldCheck,
    Save,
    Settings as SettingsIcon,
    Info,
} from "lucide-react";
import PageHeader from "../components/PageHeader";

export default function Settings() {
    const [activeTab, setActiveTab] = useState("group");

    const [group, setGroup] = useState({
        name: "Furaha Investment Club",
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

    const [message, setMessage] = useState("");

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

    const handleSave = (e) => {
        e.preventDefault();

        setMessage(
            "These settings are currently a preview. Backend saving will be connected in a later step."
        );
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
                                <div className="alert alert-info">
                                    {message}
                                </div>
                            )}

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

                                    <button className="btn btn-primary" type="submit">
                                        <Save size={16} className="me-2" />
                                        Save Changes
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
                                                <option>Weekly</option>
                                                <option>Monthly</option>
                                                <option>Quarterly</option>
                                                <option>Annually</option>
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
                                                    <option key={day} value={day}>
                                                        {day}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <button className="btn btn-primary" type="submit">
                                        <Save size={16} className="me-2" />
                                        Save Rules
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

                                    <button className="btn btn-primary" type="submit">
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
                                            onClick={() => setMessage(
                                                "Password management will be enabled when the backend endpoint is implemented."
                                            )}
                                        >
                                            Change Password
                                        </button>
                                    </div>
                                </div>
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
