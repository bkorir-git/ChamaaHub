
import { useEffect, useState } from "react";
import axios from "axios";
import {
    User,
    Mail,
    Phone,
    ShieldCheck,
    Users,
    CalendarDays,
    MapPin,
    BadgeCheck,
    RefreshCw,
    AlertCircle
} from "lucide-react";

import PageHeader from "../components/PageHeader";

const API = (
    import.meta.env.VITE_API_URL ||
    "https://chamaahub.onrender.com/api/v1"
).replace(/\/+$/, "");

export default function MemberProfile() {
    const [member, setMember] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchProfile = async () => {
        const token = localStorage.getItem("access");

        if (!token) {
            setError("Your session has expired. Please log in again.");
            setLoading(false);
            return;
        }

        const headers = {
            Authorization: `Bearer ${token}`
        };

        try {
            setLoading(true);
            setError("");

            // Get the logged-in user's account and membership information.
            const userResponse = await axios.get(
                `${API}/auth/me/`,
                { headers }
            );

            const userData = userResponse.data;
            const memberships = userData.memberships || [];

            const memberMembership = memberships.find(
                (membership) => membership.role === "Member"
            );

            if (!memberMembership) {
                setError("No active Member membership was found.");
                return;
            }

            // Retrieve membership details using the actual membership ID.
            const membersResponse = await axios.get(
                `${API}/members/`,
                { headers }
            );

            const membersData = membersResponse.data;

            const allMembers = Array.isArray(membersData)
                ? membersData
                : membersData.results || [];

            const membershipDetails = allMembers.find(
                (item) => item.id === memberMembership.membership_id
            );

            if (!membershipDetails) {
                setError("Your membership details could not be retrieved.");
                return;
            }

            setMember({
                fullName: membershipDetails.full_name || "Name not provided",
                username: userData.username || "—",
                email: membershipDetails.email || "Not provided",
                phone: membershipDetails.phone_number || "Not provided",
                chama: memberMembership.chama_name || "—",
                registrationNumber:
                    membershipDetails.chama_registration_number || "Not available",
                role: membershipDetails.role || memberMembership.role,
                status: membershipDetails.status || "Active",
                dateJoined: membershipDetails.date_joined || null,
                location: membershipDetails.chama_location || "Not provided",
                membershipId: memberMembership.membership_id
            });

        } catch (err) {
            console.error("Profile loading error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to load your profile information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    };

    const getInitials = (name) => {
        if (!name || name === "Name not provided") return "MB";

        return name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0].toUpperCase())
            .join("");
    };

    if (loading) {
        return (
            <div>
                <PageHeader
                    title="My Profile"
                    description="View your personal and Chama membership information."
                />

                <div className="text-center py-5">
                    <div className="spinner-border text-success" />
                    <p className="text-muted mt-2">
                        Loading your profile...
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div>
                <PageHeader
                    title="My Profile"
                    description="View your personal and Chama membership information."
                />

                <div className="alert alert-danger d-flex justify-content-between align-items-center">
                    <span>
                        <AlertCircle size={17} className="me-2" />
                        {error}
                    </span>

                    <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={fetchProfile}
                    >
                        <RefreshCw size={15} className="me-1" />
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div>
            <PageHeader
                title="My Profile"
                description="View your personal and Chama membership information."
            />

            {/* Profile header */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body p-4">
                    <div className="d-flex flex-wrap align-items-center gap-4">
                        <div
                            className="rounded-circle bg-success-subtle text-success d-flex align-items-center justify-content-center fw-bold"
                            style={{
                                width: "85px",
                                height: "85px",
                                fontSize: "28px"
                            }}
                        >
                            {getInitials(member.fullName)}
                        </div>

                        <div className="flex-grow-1">
                            <h4 className="fw-bold mb-1">
                                {member.fullName}
                            </h4>

                            <p className="text-muted mb-2">
                                @{member.username}
                            </p>

                            <div className="d-flex flex-wrap gap-2">
                                <span className="badge bg-success-subtle text-success">
                                    <BadgeCheck size={13} className="me-1" />
                                    {member.status}
                                </span>

                                <span className="badge bg-primary-subtle text-primary">
                                    {member.role}
                                </span>
                            </div>
                        </div>

                        <button
                            className="btn btn-outline-secondary"
                            onClick={fetchProfile}
                        >
                            <RefreshCw size={16} className="me-2" />
                            Refresh
                        </button>
                    </div>
                </div>
            </div>

            <div className="row g-4">
                {/* Personal information */}
                <div className="col-lg-6">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body p-4">
                            <h5 className="fw-bold mb-4">
                                <User size={19} className="me-2 text-success" />
                                Personal Information
                            </h5>

                            <div className="mb-4">
                                <small className="text-muted">Full Name</small>
                                <p className="fw-semibold mb-0">
                                    {member.fullName}
                                </p>
                            </div>

                            <div className="mb-4">
                                <small className="text-muted">
                                    <Mail size={15} className="me-2" />
                                    Email Address
                                </small>
                                <p className="fw-semibold mb-0">
                                    {member.email}
                                </p>
                            </div>

                            <div className="mb-4">
                                <small className="text-muted">
                                    <Phone size={15} className="me-2" />
                                    Phone Number
                                </small>
                                <p className="fw-semibold mb-0">
                                    {member.phone}
                                </p>
                            </div>

                            <div>
                                <small className="text-muted">
                                    <MapPin size={15} className="me-2" />
                                    Location
                                </small>
                                <p className="fw-semibold mb-0">
                                    {member.location}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Membership information */}
                <div className="col-lg-6">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body p-4">
                            <h5 className="fw-bold mb-4">
                                <Users size={19} className="me-2 text-success" />
                                Chama Membership
                            </h5>

                            <div className="mb-4">
                                <small className="text-muted">Chama Name</small>
                                <p className="fw-semibold mb-0">
                                    {member.chama}
                                </p>
                            </div>

                            <div className="mb-4">
                                <small className="text-muted">
                                    Registration Number
                                </small>
                                <p className="fw-semibold mb-0">
                                    {member.registrationNumber}
                                </p>
                            </div>

                            <div className="mb-4">
                                <small className="text-muted">
                                    <ShieldCheck size={15} className="me-2" />
                                    Membership Role
                                </small>
                                <p className="fw-semibold mb-0">
                                    {member.role}
                                </p>
                            </div>

                            <div className="mb-4">
                                <small className="text-muted">
                                    <CalendarDays size={15} className="me-2" />
                                    Date Joined
                                </small>
                                <p className="fw-semibold mb-0">
                                    {formatDate(member.dateJoined)}
                                </p>
                            </div>

                            <div className="mb-4">
                                <small className="text-muted">
                                    Membership Status
                                </small>
                                <p className={`fw-semibold mb-0 ${
                                    member.status === "Active"
                                        ? "text-success"
                                        : "text-danger"
                                }`}>
                                    {member.status}
                                </p>
                            </div>

                            <div>
                                <small className="text-muted">
                                    Membership ID
                                </small>
                                <p className="fw-semibold mb-0">
                                    #{member.membershipId}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="alert alert-info mt-4">
                Your membership information is read-only.
                Contact your Chama Chairperson if any details need correction.
            </div>
        </div>
    );
}
