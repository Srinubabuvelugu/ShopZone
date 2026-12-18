import axios from "axios";

// "/api" is forwarded to Flask (port 5000) by the proxy in vite.config.js
const API = axios.create({
    baseURL: "/api",
    withCredentials: true
});

API.interceptors.response.use(
    (response) => {
        // Some database errors come back with a success status,
        // only the text ("Somethig wrong in ...") tells that something failed.
        const { msg, data } = response.data || {};
        const text = [msg, data].find(
            (value) => typeof value === "string" && /^somethin?g wrong/i.test(value)
        );
        if (text) {
            console.error(text);
            return Promise.reject(new Error("Something went wrong in the database"));
        }
        return response;
    },
    (error) => {
        // Session expired: go to login (except when we are only checking the session)
        if (error.response?.status === 401 && error.config.url !== "/auth/me") {
            window.location.assign("/login");
        }
        return Promise.reject(error);
    }
);

// Readable message for any failed request
export function getErrorMessage(error) {
    if (error.response?.data?.msg) return error.response.data.msg;
    if (error.response) {
        return `Server error (${error.response.status}). Check that Flask is running.`;
    }
    return error.message || "Something went wrong";
}

export default API;
