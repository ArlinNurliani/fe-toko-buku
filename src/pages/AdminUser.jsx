import { useEffect, useState } from "react";
import { Loader2, Pencil, Trash2, X } from "lucide-react";

const BASE = "http://localhost:3000";
const token = () => localStorage.getItem("access_token");

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(false);
    const [selected, setSelected] = useState(null);
    const [form, setForm] = useState({});
    const [saving, setSaving] = useState(false);

    useEffect(() => { fetchUsers(); }, []);

    const fetchUsers = async () => {
        setLoading(true);
        const res = await fetch(`${BASE}/admin/users`, { headers: { Authorization: token() } });
        const data = await res.json();
        setUsers(data.data || []);
        setLoading(false);
    };

    const openEdit = (user) => {
        setSelected(user);
        setForm({ name: user.name, email: user.email || "", role: user.role || "user" });
        setModal(true);
    };

    const handleSave = async () => {
        setSaving(true);
        await fetch(`${BASE}/admin/users/${selected.id}`, {
            method: "PUT",
            headers: { Authorization: token(), "Content-Type": "application/json" },
            body: JSON.stringify(form)
        });
        setSaving(false);
        setModal(false);
        fetchUsers();
    };

    const handleDelete = async (id) => {
        if (!confirm("Hapus user ini?")) return;
        await fetch(`${BASE}/admin/users/${id}`, { method: "DELETE", headers: { Authorization: token() } });
        fetchUsers();
    };

    const roleBadge = (role) => {
        const map = {
            admin: "bg-red-100 text-red-600",
            user: "bg-blue-100 text-blue-600",
        };
        return map[role] || "bg-gray-100 text-gray-600";
    };

    return (
        <div className="p-6">
            <div className="mb-6">
                <h1 className="text-xl font-bold text-gray-800">Data User</h1>
                <p className="text-gray-500 text-sm mt-0.5">Kelola semua pengguna</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 size={24} className="animate-spin text-amber-500" />
                    </div>
                ) : (
                    <table className="w-full text-sm">
                        <thead className="bg-amber-50 border-b border-amber-100">
                            <tr>
                                {["ID", "Nama", "Email", "Role", "Aksi"].map(h => (
                                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-amber-700/60 uppercase tracking-wide">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {users.map(user => (
                                <tr key={user.id} className="hover:bg-gray-50 transition-all">
                                    <td className="px-4 py-3 text-gray-500 text-xs">{user.id}</td>
                                    <td className="px-4 py-3 font-medium text-gray-800">{user.name}</td>
                                    <td className="px-4 py-3 text-gray-600">{user.email}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${roleBadge(user.role)}`}>
                                            {user.role || "user"}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex gap-2">
                                            <button onClick={() => openEdit(user)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-all">
                                                <Pencil size={14} />
                                            </button>
                                            <button onClick={() => handleDelete(user.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-all">
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal Edit */}
            {modal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                            <h2 className="font-semibold text-gray-800">Edit User</h2>
                            <button onClick={() => setModal(false)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
                        </div>
                        <div className="px-5 py-4 space-y-3">
                            {[
                                { key: "name", label: "Nama" },
                                { key: "email", label: "Email", type: "email" },
                            ].map(f => (
                                <div key={f.key}>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                                    <input
                                        type={f.type || "text"}
                                        value={form[f.key] || ""}
                                        onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                                    />
                                </div>
                            ))}
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Role</label>
                                <select
                                    value={form.role || "user"}
                                    onChange={e => setForm({ ...form, role: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                                >
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex gap-2 px-5 py-4 border-t border-gray-100">
                            <button onClick={() => setModal(false)} className="flex-1 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium">Batal</button>
                            <button onClick={handleSave} disabled={saving} className="flex-1 py-2 bg-amber-500 text-white rounded-xl text-sm font-medium hover:bg-amber-600 disabled:opacity-60 flex items-center justify-center gap-2">
                                {saving && <Loader2 size={14} className="animate-spin" />}
                                Simpan
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}