import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { request } from "../api";
import { CATEGORIES } from "../constants";

const emptyForm = {
  title: "",
  category: "",
  description: "",
  contactNumber: "",
  websiteLink: "",
};

const isValidUrl = (v) => {
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
};

export default function ResourceForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        const r = await request(`/resources/${id}`);
        setForm({
          title: r.title,
          category: r.category,
          description: r.description,
          contactNumber: r.contactNumber || "",
          websiteLink: r.websiteLink || "",
        });
      } catch (err) {
        setServerError(err.message);
      }
    };
    load();
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.category) e.category = "Select a category";
    if (!form.description.trim()) e.description = "Description is required";
    else if (form.description.trim().length < 20) e.description = "Minimum 20 characters";
    if (form.websiteLink.trim() && !isValidUrl(form.websiteLink.trim())) {
      e.websiteLink = "Enter a valid URL (https://...)";
    }
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) return;

    setSaving(true);
    try {
      await request(id ? `/resources/${id}` : "/resources", {
        method: id ? "PUT" : "POST",
        body: form,
        auth: true,
      });
      navigate("/admin/dashboard");
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card form-card">
      <h2>{id ? "Edit Resource" : "Add Resource"}</h2>
      {serverError && <p className="error">{serverError}</p>}

      <form onSubmit={handleSubmit} noValidate>
        <label>Title *</label>
        <input name="title" value={form.title} onChange={handleChange} />
        {errors.title && <small className="error">{errors.title}</small>}

        <label>Category *</label>
        <select name="category" value={form.category} onChange={handleChange}>
          <option value="">Select category</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
        {errors.category && <small className="error">{errors.category}</small>}

        <label>Description * (min 20 characters)</label>
        <textarea name="description" rows="4" value={form.description} onChange={handleChange} />
        {errors.description && <small className="error">{errors.description}</small>}

        <label>Contact Number (optional)</label>
        <input name="contactNumber" value={form.contactNumber} onChange={handleChange} />

        <label>Website Link (optional)</label>
        <input name="websiteLink" value={form.websiteLink} onChange={handleChange} placeholder="https://..." />
        {errors.websiteLink && <small className="error">{errors.websiteLink}</small>}

        <div className="row">
          <button className="btn" disabled={saving}>
            {saving ? "Saving..." : id ? "Update" : "Add Resource"}
          </button>
          <button type="button" className="btn btn-light" onClick={() => navigate("/admin/dashboard")}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}