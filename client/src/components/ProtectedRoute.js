import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
    const admin = JSON.parse(localStorage.getItem("admin") || "null");

    return admin && admin.role === "admin" ?
        children :
        <
        Navigate to = "/admin/login"
    replace / > ;
}