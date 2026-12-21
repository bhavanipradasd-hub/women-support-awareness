import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
    getResources,
    addResource,
    updateResource,
    deleteResource
} from "../service/apiService";
import { CATEGORIES, categoryLabel } from "../constants";

const emptyForm = {
    title: "",
    category: "",
    description: "",
    contactNumber: "",
    websiteLink: ""
};

export default function Resources() {
    const [searchParams, setSearchParams] = useSearchParams();
    const category = searchParams.get("category") || "";

    const [search, setSearch] = useState("");
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);

    // Fetch all resources
    const loadResources = async() => {
        try {
            setLoading(true);
            setError("");
            const data = await getResources();
            setResources(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadResources();
    }, []);

    // Search and category filter
    const filteredResources = resources.filter((r) => {
        const matchesCategory = !category || r.category === category;
        const matchesSearch = r.title
            .toLowerCase()
            .includes(search.toLowerCase());

        return matchesCategory && matchesSearch;
    });

    const changeCategory = (e) => {
        const value = e.target.value;
        setSearchParams(value ? { category: value } : {});
    };

    // Open Add Form
    const openAddForm = () => {
        setEditingId(null);
        setForm(emptyForm);
        setShowForm(true);
        setError("");
    };

    // Open Edit Form
    const openEditForm = (resource) => {
        setEditingId(resource._id);
        setForm({
            title: resource.title || "",
            category: resource.category || "",
            description: resource.description || "",
            contactNumber: resource.contactNumber || "",
            websiteLink: resource.websiteLink || ""
        });
        setShowForm(true);
        setError("");
    };

    // Form input changes
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // Add or Update Resource
    const handleSubmit = async(e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");

            if (editingId) {
                await updateResource(editingId, form);
            } else {
                await addResource(form);
            }

            setShowForm(false);
            setEditingId(null);
            setForm(emptyForm);

            await loadResources();

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // Delete Resource
    const handleDelete = async(id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this resource?"
        );

        if (!confirmDelete) return;

        try {
            setError("");
            await deleteResource(id);
            await loadResources();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div>
            <h2>Resources</h2>

            <div className="resource-actions">
                <button type="button" className="btn" onClick={openAddForm}>
                    +Add Resource
                </button>
            </div>

            {showForm && (
                <div className="resource-form">
                    <h3>{editingId ? "Update Resource" : "Add Resource"}</h3>

                    <form onSubmit={handleSubmit}>
                        <input
                            type="text"
                            name="title"
                            placeholder="Resource title"
                            value={form.title}
                            onChange={handleChange}
                            required
                        />

                        <select
                            name="category"
                            value={form.category}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select category</option>
                            {CATEGORIES.map((c) => (
                                <option key={c.value} value={c.value}>{c.label}</option>
                            ))}
                        </select>

                        <textarea
                            name="description"
                            placeholder="Enter description (minimum 20 characters)"
                            value={form.description}
                            onChange={handleChange}
                            minLength={20}
                            required
                        />

                        <input
                            type="text"
                            name="contactNumber"
                            placeholder="Contact number (optional)"
                            value={form.contactNumber}
                            onChange={handleChange}
                        />

                        <input
                            type="url"
                            name="websiteLink"
                            placeholder="Website link (optional)"
                            value={form.websiteLink}
                            onChange={handleChange}
                        />

                        <button type="submit" disabled={saving}>
                            {saving
                                ? "Saving..."
                                : editingId
                                    ? "Update Resource"
                                    : "Add Resource"}
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setShowForm(false);
                                setEditingId(null);
                                setForm(emptyForm);
                            }}
                        >
                            Cancel
                        </button>
                    </form>
                </div>
            )}

            <div className="filters">
                <input
                    type="text"
                    placeholder="Search by title..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select value={category} onChange={changeCategory}>
                    <option value="">All categories</option>
                    {CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                </select>
            </div>

            {loading && <p>Loading...</p>}

            {error && <p className="error">{error}</p>}

            {!loading && filteredResources.length === 0 && (
                <p>No resources found.</p>
            )}

            <div className="grid">
                {filteredResources.map((r) => (
                    <div key={r._id} className="card">
                        <span className="badge">{categoryLabel(r.category)}</span>

                        <h3>{r.title}</h3>

                        <p>
                            {r.description.length > 110
                                ? r.description.slice(0, 110) + "..."
                                : r.description}
                        </p>

                        <div className="resource-buttons">
                            <Link
                                to={`/resources/${r._id}`}
                                className="btn btn-small"
                            >
                                View Details
                            </Link>

                            <button
                                type="button"
                                className="btn btn-small"
                                onClick={() => openEditForm(r)}
                            >
                                Edit
                            </button>

                            <button
                                type="button"
                                className="btn btn-small delete-btn"
                                onClick={() => handleDelete(r._id)}
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}