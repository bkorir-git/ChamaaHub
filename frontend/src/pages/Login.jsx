
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_URL = "https://chamaahub.onrender.com/api/v1";

const DEMO_ACCOUNTS = [
    {
        role: "Chairperson",
        username: "brian",
        password: "12345@korir",
        description: "Explore group administration and financial management."
    },
    {
        role: "Member",
        username: "jane",
        password: "12345678",
        description: "Explore the member dashboard and group activities."
    }
];

export default function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const selectDemoAccount = (account) => {
        setUsername(account.username);
        setPassword(account.password);
        setError("");
    };

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await axios.post(
                `${API_URL}/auth/login/`,
                { username, password }
            );

            const { access, refresh } = response.data;

            if (!access || !refresh) {
                throw new Error("Authentication tokens were not returned.");
            }

            localStorage.setItem("access", access);
            localStorage.setItem("refresh", refresh);

            const userResponse = await axios.get(
                `${API_URL}/auth/me/`,
                {
                    headers: {
                        Authorization: `Bearer ${access}`
                    }
                }
            );

            const user = userResponse.data;

            // System Administrator login
            if (user.is_superuser === true) {
                localStorage.setItem("role", "SystemAdmin");
                localStorage.removeItem("chama_id");
                localStorage.removeItem("membership_id");

                navigate("/admin");
                return;
            }

            // Existing Chama user login
            const memberships = user.memberships || [];

            if (memberships.length === 0) {
                localStorage.clear();
                setError(
                    "Your account is not linked to an active Chama membership."
                );
                return;
            }

            const membership =
                memberships.find(item => item.role === "Chairperson") ||
                memberships.find(item => item.role === "Treasurer") ||
                memberships.find(item => item.role === "Secretary") ||
                memberships[0];

            const role = membership.role;

            localStorage.setItem("role", role);
            localStorage.setItem("chama_id", membership.chama_id);
            localStorage.setItem("membership_id", membership.membership_id);

            if (role === "Member") {
                navigate("/member/dashboard");
            } else if (
                ["Chairperson", "Treasurer", "Secretary"].includes(role)
            ) {
                navigate("/");
            } else {
                localStorage.clear();
                setError("Your account has an unrecognized role.");
            }

        } catch (err) {
            console.error("LOGIN ERROR:", err);
            console.error("SERVER RESPONSE:", err.response?.data);

            localStorage.removeItem("access");
            localStorage.removeItem("refresh");
            localStorage.removeItem("role");
            localStorage.removeItem("chama_id");
            localStorage.removeItem("membership_id");

            if (err.response?.status === 401) {
                setError("Invalid username or password. Please try again.");
            } else if (err.response?.status === 403) {
                setError("You do not have permission to access this account.");
            } else {
                setError(
                    err.response?.data?.detail ||
                    err.message ||
                    "Unable to log in. Please try again later."
                );
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container d-flex justify-content-center align-items-center min-vh-100 py-4">
            <div
                className="card shadow-sm border-0 p-4"
                style={{ width: "400px", maxWidth: "100%" }}
            >
                <div className="text-center mb-3">
                    <img
                        src="/chamaahub-logo.webp"
                        alt="ChamaaHub Logo"
                        style={{
                            width: "190px",
                            maxWidth: "100%",
                            height: "auto",
                            objectFit: "contain"
                        }}
                    />
                </div>

                <h3 className="fw-bold text-center mb-2">
                    Welcome Back
                </h3>

                <p className="text-secondary text-center mb-4">
                    Sign in to your account
                </p>

                <form onSubmit={handleLogin}>
                    <div className="mb-3">
                        <label className="form-label">
                            Username
                        </label>

                        <input
                            type="text"
                            className="form-control"
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            autoComplete="username"
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">
                            Password
                        </label>

                        <input
                            type="password"
                            className="form-control"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="btn btn-primary w-100"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Login"}
                    </button>
                </form>

                {/* Recruiter Demo Access */}
                <div className="mt-4 pt-3 border-top">
                    <div className="text-center mb-3">
                        <h6 className="fw-bold mb-1">
                            Explore ChamaaHub
                        </h6>

                        <small className="text-secondary">
                            Recruiters and visitors can use the
                            demo accounts below to explore the platform.
                        </small>
                    </div>

                    {DEMO_ACCOUNTS.map((account) => (
                        <div
                            key={account.role}
                            className="border rounded p-3 mb-2"
                        >
                            <div className="d-flex justify-content-between align-items-center mb-2">
                                <span className="fw-semibold">
                                    {account.role} Demo
                                </span>

                                <span className="badge bg-primary-subtle text-primary">
                                    Demo Account
                                </span>
                            </div>

                            <small className="text-secondary d-block mb-2">
                                {account.description}
                            </small>

                            <div className="small mb-2">
                                <div>
                                    <strong>Username:</strong>{" "}
                                    {account.username}
                                </div>

                                <div>
                                    <strong>Password:</strong>{" "}
                                    {account.password}
                                </div>
                            </div>

                            <button
                                type="button"
                                className="btn btn-outline-primary btn-sm w-100"
                                onClick={() => selectDemoAccount(account)}
                            >
                                Use {account.role} Account
                            </button>
                        </div>
                    ))}

                    <p className="text-center text-secondary mb-0 mt-3">
                        <small>
                            Demo access is provided for evaluation purposes.
                        </small>
                    </p>
                </div>
            </div>
        </div>
    );
}
