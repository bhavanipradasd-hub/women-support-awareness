
import { BrowserRouter, Routes, Route, Link, Outlet, useNavigate } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./components/Home";
import Resources from "./components/Resources";
import ResourceDetails from "./components/ResourceDetails";
import AdminLogin from "./components/AdminLogin";
import Dashboard from "./components/Dashboard";
import ResourceForm from "./components/ResourceForm";
import Register from "./components/Register";
import UserLogin from "./components/UserLogin";

// Top Navigation Bar
function Navbar() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("adminToken");
        localStorage.removeItem("user");

        navigate("/login");
    };

    return (
        <nav style={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: "15px",
            padding: "15px 30px",
            backgroundColor: "#5e35a5",
            marginBottom: "25px"
        }}>
            <Link
                to="/admin/dashboard"
                style={{
                    color: "white",
                    textDecoration: "none",
                    fontWeight: "bold"
                }}
            >
                Dashboard
            </Link>

            <button
                onClick={handleLogout}
                style={{
                    backgroundColor: "#e74c3c",
                    color: "white",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "5px",
                    cursor: "pointer"
                }}
            >
                Logout
            </button>
        </nav>
    );
}

// Layout for Resources pages
function ResourcesLayout() {
    return (
        <>
            <Navbar />
            <Outlet />
        </>
    );
}

function App() {
    return (
        <BrowserRouter>
            <main className="container">
                <Routes>

                    <Route path="/" element={<UserLogin />} />

                    <Route path="/home" element={<Home />} />

                    <Route element={<ResourcesLayout />}>
                        <Route path="/resources" element={<Resources />} />
                        <Route
                            path="/resources/:id"
                            element={<ResourceDetails />}
                        />
                    </Route>

                    <Route path="/register" element={<Register />} />
                    <Route path="/login" element={<UserLogin />} />

                    <Route path="/admin/login" element={<AdminLogin />} />

                    <Route
                        path="/admin/dashboard"
                        element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin/resources/new"
                        element={
                            <ProtectedRoute>
                                <ResourceForm />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin/resources/:id/edit"
                        element={
                            <ProtectedRoute>
                                <ResourceForm />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="*"
                        element={<p>Page not found</p>}
                    />

                </Routes>
            </main>
        </BrowserRouter>
    );
}

export default App;
