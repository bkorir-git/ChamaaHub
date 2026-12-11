
import { BrowserRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./components/AppLayout";
import MemberLayout from "./components/MemberLayout";
import AdminLayout from "./components/AdminLayout";

import Login from "./pages/Login";

import Dashboard from "./pages/Dashboard";
import Members from "./pages/Members";
import Contributions from "./pages/Contributions";
import Loans from "./pages/Loans";
import Accounts from "./pages/Accounts";
import Transactions from "./pages/Transactions";
import Reports from "./pages/Reports";
import Accounting from "./pages/Accounting";
import Settings from "./pages/Settings";

import MemberDashboard from "./pages/MemberDashboard";
import MemberContributions from "./pages/MemberContributions";
import MemberLoans from "./pages/MemberLoans";
import MemberTransactions from "./pages/MemberTransactions";
import MemberProfile from "./pages/MemberProfile";

import AdminDashboard from "./pages/AdminDashboard";
import AdminChamas from "./pages/AdminChamas";
import AdminChairpersons from "./pages/AdminChairpersons";
import AdminUsers from "./pages/AdminUsers";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>

                <Route path="/login" element={<Login />} />

                {/* SYSTEM ADMINISTRATOR */}
                <Route element={
                    <ProtectedRoute allowedRoles={["SystemAdmin"]} />
                }>
                    <Route element={<AdminLayout />}>
                        <Route path="/admin" element={<AdminDashboard />} />
                        <Route path="/admin/chamas" element={<AdminChamas />} />
                        <Route path="/admin/chairpersons" element={<AdminChairpersons />} />
                        <Route path="/admin/users" element={<AdminUsers />} />
                    </Route>
                </Route>

                {/* CHAIRPERSON / TREASURER / SECRETARY */}
                <Route element={
                    <ProtectedRoute allowedRoles={[
                        "Chairperson",
                        "Treasurer",
                        "Secretary"
                    ]} />
                }>
                    <Route element={<AppLayout />}>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/members" element={<Members />} />
                        <Route path="/contributions" element={<Contributions />} />
                        <Route path="/loans" element={<Loans />} />
                        <Route path="/accounts" element={<Accounts />} />
                        <Route path="/transactions" element={<Transactions />} />
                        <Route path="/reports" element={<Reports />} />
                        <Route path="/accounting" element={<Accounting />} />
                        <Route path="/settings" element={<Settings />} />
                    </Route>
                </Route>

                {/* MEMBERS */}
                <Route element={
                    <ProtectedRoute allowedRoles={["Member"]} />
                }>
                    <Route element={<MemberLayout />}>
                        <Route path="/member/dashboard" element={<MemberDashboard />} />
                        <Route path="/member/contributions" element={<MemberContributions />} />
                        <Route path="/member/loans" element={<MemberLoans />} />
                        <Route path="/member/transactions" element={<MemberTransactions />} />
                        <Route path="/member/profile" element={<MemberProfile />} />
                    </Route>
                </Route>

            </Routes>
        </BrowserRouter>
    );
}
