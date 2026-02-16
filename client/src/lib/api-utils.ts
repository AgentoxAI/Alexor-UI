/**
 * Utility function for making authenticated API requests
 * Automatically adds Authorization header with bearer token
 * Handles token expiry and unauthorized access
 */

export async function fetchWithAuth(
    url: string,
    options: RequestInit = {}
): Promise<Response> {
    // Get token from localStorage
    const token = (() => {
        try {
            const userStr = localStorage.getItem("user");
            if (!userStr) return null;
            const user = JSON.parse(userStr);
            return user.token || null;
        } catch {
            return null;
        }
    })();

    // Add Authorization header
    const headers = new Headers(options.headers);
    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    // Make request
    const response = await fetch(url, {
        ...options,
        headers,
    });

    // Handle 401 errors - always logout and redirect
    if (response.status === 401) {
        // Clear all storage
        localStorage.removeItem("user");
        sessionStorage.clear();

        // Redirect to auth page
        window.location.href = "/auth";

        // Throw error with appropriate message
        const errorText = await response.text().catch(() => "Unauthorized Access");
        if (errorText.includes("Token expired")) {
            throw new Error("Session expired. Please login again.");
        }
        throw new Error("Unauthorized Access. Please login again.");
    }

    return response;
}

/**
 * Helper to get current auth token
 */
export function getAuthToken(): string | null {
    try {
        const userStr = localStorage.getItem("user");
        if (!userStr) return null;
        const user = JSON.parse(userStr);
        return user.token || null;
    } catch {
        return null;
    }
}
