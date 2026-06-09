import { useEffect, useState } from "react";
import { Loader2, ChevronDown, RefreshCw } from "lucide-react";

const BASE = "http://localhost:3000";
const token = () => localStorage.getItem("access_token");

const STATUS_OPTIONS = ["pending", "paid", "completed", "cancelled", "returned"];

const statusBadge = (status) => {
    const map = {
        pending: "bg-yellow-100 text-yellow-700",
        paid: "bg-blue-100 text-blue-700",
        completed: "bg-green-100 text-green-700",
        cancelled: "bg-red-100 text-red-700",
        returned: "bg-purple-100 text-purple-700",
    };
    return map[status] || "bg-gray-100 text-gray-600";
};

const statusLabel = (status) => {
    const map = {
        pending: "Menunggu",
        paid: "Dibayar",
        completed: "Selesai",
        cancelled: "Dibatalkan",
        returned: "Refund",
    };
    return map[status] || status;
};

export default function AdminTransactions() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => { fetchTransactions(); }, []);

    const fetchTransactions = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetch(`${BASE}/admin/transactions`, {
                headers: { Authorization: token() }
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data?.message || "Gagal memuat transaksi");
            setTransactions(data.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (id, status) => {
        setUpdating(id);
        try {
            const res = await fetch(`${BASE}/admin/transactions/${id}/status`, {
                method: "PUT",
                headers: {
                    Authorization: token(),
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ status })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data?.message || "Gagal update status");

            // Update state langsung tanpa refetch
            setTransactions(prev =>
                prev.map(t => t.id === id ? { ...t, status } : t)
            );
        } catch (err) {
            setError(err.message);
        } finally {
            setUpdating(null);
        }
    };

    return (
        <div className="p-6">
            <div className="mb-6 flex justify-between items-center">
                <div>
                    <h1 className="text-xl font-bold text-amber-900">Data Transaksi</h1>
                    <p className="text-amber-700/60 text-sm mt-0.5">Kelola dan update status transaksi</p>
                </div>
                <button onClick={fetchTransactions}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm text-amber-600 hover:bg-amber-50 rounded-lg transition font-medium">
                    <RefreshCw size={14} /> Refresh
                </button>
            </div>

            {error && (
                <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                    {error}
                </div>
            )}

            <div className="bg-white rounded-2xl border border-amber-200/50 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 size={24} className="animate-spin text-amber-500" />
                    </div>
                ) : transactions.length === 0 ? (
                    <div className="text-center py-16">
                        <p className="text-amber-700/60 text-sm font-medium">Belum ada transaksi</p>
                        <p className="text-amber-600/40 text-xs mt-1">Transaksi akan muncul setelah customer checkout</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-amber-50 border-b border-amber-100">
                                <tr>
                                    {["ID", "Pelanggan", "Buku", "Total", "Status", "Ubah Status"].map(h => (
                                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-amber-700/60 uppercase tracking-wide">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-amber-50">
                                {transactions.map(transactions => (
                                    <tr key={transactions.id} className="hover:bg-amber-50/50 transition-all">
                                        <td className="px-4 py-3 text-amber-700/50 text-xs font-medium">
                                            {transactions.id}
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="font-semibold text-amber-900">{transactions.user?.name || "-"}</p>
                                            <p className="text-amber-600/60 text-xs">{transactions.user?.email || "-"}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="space-y-1.5">
                                                {(transactions.details || []).slice(0, 2).map((d, i) => (
                                                    <div key={i} className="flex items-center gap-2">
                                                        {d.book?.image ? (
                                                            <img src={d.book.image} alt=""
                                                                className="w-7 h-9 object-cover rounded-lg border border-amber-100" />
                                                        ) : (
                                                            <div className="w-7 h-9 bg-amber-50 rounded-lg border border-amber-100 flex items-center justify-center">
                                                                <span className="text-[10px]">📚</span>
                                                            </div>
                                                        )}
                                                        <div>
                                                            <p className="text-amber-900 text-xs font-medium max-w-[140px] truncate">
                                                                {d.book?.title || "-"}
                                                            </p>
                                                            <p className="text-amber-600/50 text-[10px]">x{d.qty}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                                {(transactions.details || []).length > 2 && (
                                                    <p className="text-[10px] text-amber-600/50">
                                                        +{(transactions.details || []).length - 2} lainnya
                                                    </p>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 font-bold text-amber-900">
                                            Rp{Number(transactions.total_price).toLocaleString("id-ID")}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusBadge(transactions.status)}`}>
                                                {statusLabel(transactions.status)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="relative">
                                                <select
                                                    value={transactions.status}
                                                    disabled={updating === transactions.id}
                                                    onChange={e => handleStatusChange(transactions.id, e.target.value)}
                                                    className="appearance-none w-32 px-3 py-1.5 pr-7 border border-amber-200 rounded-lg text-xs text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white cursor-pointer disabled:opacity-50 hover:border-amber-400 transition"
                                                >
                                                    {STATUS_OPTIONS.map(s => (
                                                        <option key={s} value={s}>{statusLabel(s)}</option>
                                                    ))}
                                                </select>
                                                {updating === transactions.id ? (
                                                    <Loader2 size={12} className="absolute right-2 top-1/2 -translate-y-1/2 animate-spin text-amber-500" />
                                                ) : (
                                                    <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-amber-400 pointer-events-none" />
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
