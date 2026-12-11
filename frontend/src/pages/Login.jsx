import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_URL = "https://chamaahub.onrender.com/api/v1";

export default function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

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
        <div className="container d-flex justify-content-center align-items-center min-vh-100">
            <div
                className="card shadow-sm border-0 p-4"
                style={{ width: "400px" }}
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
            </div>
        </div>
    );
}