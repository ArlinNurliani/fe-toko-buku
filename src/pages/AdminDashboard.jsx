import { useEffect, useState } from "react";
import { BookOpen, Users, ShoppingBag, DollarSign, Loader2 } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("access_token");

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch("http://localhost:3000/admin/dashboard", {
        headers: { Authorization: token }
      });
      const data = await res.json();
      setStats(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const cards = stats ? [
    { label: "Total Pendapatan", value: `Rp${Number(stats.totalRevenue).toLocaleString("id-ID")}`, icon: <DollarSign size={20} />, color: "bg-green-100 text-green-600" },
    { label: "Total Pesanan", value: stats.totalTransactions, icon: <ShoppingBag size={20} />, color: "bg-blue-100 text-blue-600" },
    { label: "Total Pelanggan", value: stats.totalUsers, icon: <Users size={20} />, color: "bg-purple-100 text-purple-600" },
    { label: "Total Buku", value: stats.totalBooks, icon: <BookOpen size={20} />, color: "bg-amber-100 text-amber-600" },
  ] : [];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-0.5">Ringkasan data toko buku</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={28} className="animate-spin text-amber-500" />
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cards.map((card, i) => (
            <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${card.color}`}>
                {card.icon}
              </div>
              <p className="text-gray-500 text-xs">{card.label}</p>
              <p className="text-gray-800 text-xl font-bold mt-1">{card.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}