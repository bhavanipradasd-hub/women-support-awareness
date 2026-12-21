const API = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

export async function request(path, options = {}) {
    const headers = { "Content-Type": "application/json" };
    if (options.auth) {
        headers.Authorization = `Bearer ${localStorage.getItem("token")}`;
    }

    const res = await fetch(`${API}${path}`, {
        method: options.method || "GET",
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
    });

    const data = await res.json().catch(() => ({}));

    if (res.status === 401 && options.auth) {
        localStorage.removeItem("token");
        window.location.href = "/admin/login";
    }
    if (!res.ok) throw new Error(data.message || "Something went wrong");
    return data;
}