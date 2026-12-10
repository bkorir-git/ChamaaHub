
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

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
                "http://127.0.0.1:8000/api/v1/auth/login/",
                { username, password }
            );

            const access = response.data.access;
            const refresh = response.data.refresh;

            localStorage.setItem("access", access);
            localStorage.setItem("refresh", refresh);

            const userResponse = await axios.get(
                "http://127.0.0.1:8000/api/v1/auth/me/",
                {
                    headers: {
                        Authorization: `Bearer ${access}`
                    }
                }
            );

            const memberships = userResponse.data.memberships || [];

            if (memberships.length === 0) {
                localStorage.clear();

                setError(
                    "Your account is not linked to an active Chama membership."
                );

                return;
            }

            // Prefer a Chairperson or Treasurer membership
            // when a user belongs to multiple Chamas.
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
            } else {
                setError(
                    err.response?.data?.detail ||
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
                <h3 className="fw-bold text-center mb-2">
                    ChamaaHub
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
