const API = "/api";

const Auth = {
    get token() {
        return localStorage.getItem("admin_token");
    },
    get user() {
        try {
            return JSON.parse(localStorage.getItem("admin_user"));
        } catch {
            return null;
        }
    },
    set(token, user) {
        localStorage.setItem("admin_token", token);
        localStorage.setItem("admin_user", JSON.stringify(user));
    },
    clear() {
        localStorage.removeItem("admin_token");
        localStorage.removeItem("admin_user");
    },
};

async function api(path, { method = "GET", body } = {}) {
    const isFormData = body instanceof FormData;
    const res = await fetch(API + path, {
        method,
        headers: {
            Accept: "application/json",
            ...(!isFormData ? { "Content-Type": "application/json" } : {}),
            ...(Auth.token ? { Authorization: `Bearer ${Auth.token}` } : {}),
        },
        body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
    });

    const data = await res.json().catch(() => null);

    if (res.status === 401 && Auth.token && path !== "/logout") {
        const loginPath = Auth.user?.role === "admin" ? "/admin/login" : "/login";
        Auth.clear(); // token hết hạn hoặc không hợp lệ
        location.href = loginPath;
        return;
    }
    if (!res.ok) throw { status: res.status, ...data };
    return data;
}

function requireAdmin() {
    if (!Auth.token || Auth.user?.role !== "admin") {
        location.href = "/admin/login";
        return false;
    }
    return true;
}

async function logout() {
    try {
        await api("/logout", { method: "POST" });
    } catch (e) {}
    Auth.clear();
    location.href = "/admin/login";
}

// Escape HTML khi chèn dữ liệu từ server vào trang
function esc(s) {
    return String(s ?? "").replace(
        /[&<>"']/g,
        (c) =>
            ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;",
            })[c],
    );
}
