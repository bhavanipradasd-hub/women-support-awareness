import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { request } from "../api";
import { categoryLabel } from "../constants";

export default function ResourceDetails() {
    const { id } = useParams();
    const [resource, setResource] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        const load = async () => {
            try {
                setResource(await request(`/resources/${id}`));
            } catch (err) {
                setError(err.message);
            }
        };
        load();
    }, [id]);

    if (error) return <p className="error">{error}</p>;
    if (!resource) return <p>Loading...</p>;

    return (
        <div className="card details">
            <span className="badge">{categoryLabel(resource.category)}</span>
            <h2>{resource.title}</h2>
            <p>{resource.description}</p>

            {resource.contactNumber && (
                <p><strong>Contact:</strong> {resource.contactNumber}</p>
            )}
            {resource.websiteLink && (
                <p>
                    <strong>Website:</strong>{" "}
                    <a
                        href={resource.websiteLink}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {resource.websiteLink}
                    </a>
                </p>
            )}
            <p className="muted">
                Added on {new Date(resource.dateAdded).toLocaleDateString()}
            </p>

            <Link to="/resources" className="btn btn-small">
                ← Back to resources
            </Link>
        </div>
    );
}