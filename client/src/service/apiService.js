const API_URL = "http://localhost:5000/api/resources";

// Get All Resources
export const getResources = async() => {
    const response = await fetch(API_URL);

    if (!response.ok) {
        throw new Error("Failed to fetch resources");
    }

    return await response.json();
};

// Get Resource By ID
export const getResourceById = async(id) => {
    const response = await fetch(`${API_URL}/${id}`);

    if (!response.ok) {
        throw new Error("Resource not found");
    }

    return await response.json();
};

// Add Resource
export const addResource = async(resource) => {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(resource)
    });

    if (!response.ok) {
        throw new Error("Failed to add resource");
    }

    return await response.json();
};

// Update Resource
export const updateResource = async(id, resource) => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(resource)
    });

    if (!response.ok) {
        throw new Error("Failed to update resource");
    }

    return await response.json();
};

// Delete Resource
export const deleteResource = async(id) => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to delete resource");
    }

    return data;
};