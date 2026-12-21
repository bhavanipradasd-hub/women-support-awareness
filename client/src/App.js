import { BrowserRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./components/Home";
import Resources from "./components/Resources";
import ResourceDetails from "./components/ResourceDetails";
import AdminLogin from "./components/AdminLogin";
import Dashboard from "./components/Dashboard";
import ResourceForm from "./components/ResourceForm";
import Register from "./components/Register";
import UserLogin from "./components/UserLogin";

function App() {
    return ( <
        BrowserRouter >
        <
        main className = "container" >
        <
        Routes >
        <
        Route path = "/"
        element = { < UserLogin / > }
        />

        <
        Route path = "/home"
        element = { < Home / > }
        /> <
        Route path = "/resources"
        element = { < Resources / > }
        /> <
        Route path = "/resources/:id"
        element = { < ResourceDetails / > }
        />

        <
        Route path = "/register"
        element = { < Register / > }
        /> <
        Route path = "/login"
        element = { < UserLogin / > }
        />

        <
        Route path = "/admin/login"
        element = { < AdminLogin / > }
        />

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

        <
        Route path = "*"
        element = { < p > Page not found < /p>} / >
            <
            /Routes> <
            /main> <
            /BrowserRouter>
        );
    }

    export default App;