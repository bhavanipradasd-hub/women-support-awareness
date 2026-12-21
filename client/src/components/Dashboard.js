import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { request } from "../api";
import { categoryLabel } from "../constants";
import Logout from "./Logout";

export default function Dashboard() {
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const load = async () => {
            try {
                setResources(await request("/resources"));
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const handleDelete = async (id, title) => {
        if (!window.confirm(`Delete "${title}"?`)) return;

        try {
            await request(`/resources/${id}`, {
                method: "DELETE",
                auth: true,
            });

            setResources((currentResources) =>
                currentResources.filter((resource) => resource._id !== id)
            );
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div aria-busy={loading}>
            <div className="row">
                <h2>Admin Dashboard</h2>

                <div>
                    <Link to="/admin/resources/new" className="btn">
                        +Add Resource
                    </Link>{" "}
                    <Logout />
                </div>
            </div>

            {loading && <p>Loading...</p>}
            {error && <p className="error">{error}</p>}

            {!loading && (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Category</th>
                                <th>Date Added</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {resources.length === 0 ? (
                                <tr>
                                    <td colSpan="4">No resources yet.</td>
                                </tr>
                            ) : (
                                resources.map((resource) => (
                                    <tr key={resource._id}>
                                        <td>{resource.title}</td>
                                        <td>{categoryLabel(resource.category)}</td>
                                        <td>{new Date(resource.dateAdded).toLocaleDateString()}</td>
                                        <td>
                                            <Link
                                                to={`/admin/resources/${resource._id}/edit`}
                                                className="btn btn-small"
                                            >
                                                Edit
                                            </Link>{" "}
                                            <button
                                                className="btn btn-small btn-danger"
                                                onClick={() =>
                                                    handleDelete(resource._id, resource.title)
                                                }
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}