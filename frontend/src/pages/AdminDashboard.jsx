
import { useEffect, useState } from "react";
import axios from "axios";
import {
    Building2,
    Users,
    ShieldCheck,
    RefreshCw
} from "lucide-react";

const API_URL = "https://chamaahub.onrender.com/api/v1";

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        chamas: 0,
        chairpersons: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        setError("");

        try {
            const token = localStorage.getItem("access");

            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            const [chamasResponse, chairpersonsResponse] =
                await Promise.all([
                    axios.get(`${API_URL}/admin/chamas/`, config),
                    axios.get(`${API_URL}/admin/chairpersons/`, config)
                ]);

            const chamasData = chamasResponse.data;
            const chairpersonsData = chairpersonsResponse.data;

            const chamas = Array.isArray(chamasData)
                ? chamasData
                : chamasData.results || [];

            const chairpersons = Array.isArray(chairpersonsData)
                ? chairpersonsData
                : chairpersonsData.results || [];

            setStats({
                chamas: chamas.length,
                chairpersons: chairpersons.length
            });

            setConnected(true);

        } catch (err) {
            console.error("ADMIN DASHBOARD ERROR:", err.response?.data);
            setConnected(false);
            setError(
                err.response?.data?.detail ||
                "Unable to retrieve platform statistics."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                <div>
                    <h2 className="fw-bold">System Administrator</h2>
                    <p className="text-secondary mb-0">
                        Platform-wide management and monitoring.
                    </p>
                </div>

                <button
                    className="btn btn-light border d-flex align-items-center gap-2"
                    onClick={fetchDashboardData}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            <div className="row g-3">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-4 h-100">
                        <Building2 size={30} className="text-primary mb-3" />
                        <h6 className="text-secondary">Total Chamas</h6>
                        <h3 className="fw-bold">
                            {loading ? "..." : stats.chamas}
                        </h3>
                        <small className="text-secondary">
                            Registered groups
                        </small>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-4 h-100">
                        <Users size={30} className="text-success mb-3" />
                        <h6 className="text-secondary">Chairpersons</h6>
                        <h3 className="fw-bold">
                            {loading ? "..." : stats.chairpersons}
                        </h3>
                        <small className="text-secondary">
                            Registered Chairperson memberships
                        </small>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-4 h-100">
                        <ShieldCheck
                            size={30}
                            className={connected ? "text-success mb-3" : "text-secondary mb-3"}
                        />
                        <h6 className="text-secondary">Platform Connection</h6>
                        <h3 className="fw-bold">
                            {loading
                                ? "Checking..."
                                : connected
                                    ? "Connected"
                                    : "Unavailable"}
                        </h3>
                        <small className="text-secondary">
                            Backend connection status
                        </small>
                    </div>
                </div>
            </div>

            <div className="card border-0 shadow-sm p-4 mt-4">
                <h5 className="fw-bold">
                    Welcome to ChamaaHub Administration
                </h5>
                <p className="text-secondary mb-0">
                    Manage registered Chamas, create Chairperson accounts,
                    oversee users and monitor platform operations from one place.
                </p>
            </div>
        </div>
    );
}
