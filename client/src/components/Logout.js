import { useNavigate } from "react-router-dom";

export default function Logout() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("admin");
        localStorage.removeItem("token");

        navigate("/login");
    };

    return (
        <button onClick={handleLogout}>
            Logout
        </button>
    );
}