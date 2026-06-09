import { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export default function AuthProvider({ children }) {
    const [isLogin, setIsLogin] = useState(localStorage.getItem("access_token"));
    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("user")) || null;
        } catch {
            return null;
        }
    });

    // Ambil data user dari API saat pertama load / login
    useEffect(() => {
        const token = localStorage.getItem("access_token");
        if (token && !user) {
            fetchUser(token);
        }
    }, []);

    async function fetchUser(token) {
        try {
            const res = await fetch("http://localhost:3000/api/profile", {
                headers: { Authorization: token },
            });
            if (res.ok) {
                const data = await res.json();
                const userData = data.data || data;
                setUser(userData);
                localStorage.setItem("user", JSON.stringify(userData));
            }
        } catch {
            // Jika tidak ada endpoint /api/profile, biarkan user dari localStorage
        }
    }

    function checkLogin() {
        const token = localStorage.getItem("access_token");
        if (token) {
            setIsLogin(token);
            // Coba load user dari localStorage dulu
            try {
                const saved = JSON.parse(localStorage.getItem("user"));
                if (saved) setUser(saved);
            } catch { }
        }
    }

    // Dipanggil setelah login berhasil, simpan token + user
    function login(token, userData) {
        localStorage.setItem("access_token", token);
        localStorage.setItem("user", JSON.stringify(userData));
        setIsLogin(token);
        setUser(userData);
    }

    function logout() {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user");
        setIsLogin(null);
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ isLogin, user, login, checkLogin, logout }}>
            {children}
        </AuthContext.Provider>
    );
}