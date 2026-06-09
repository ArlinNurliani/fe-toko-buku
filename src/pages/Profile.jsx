import { useState, useEffect, useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  HiUser, HiShoppingBag, HiLogout, HiClock,
  HiCheckCircle, HiXCircle, HiRefresh, HiX,
  HiBookOpen, HiPrinter, HiMail, HiChevronRight,
} from "react-icons/hi";
import { AuthContext } from "../contexts/AuthContext";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const API = "http://localhost:3000";
const token = () => localStorage.getItem("access_token");

const fmt = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", maximumFractionDigits: 0,
  }).format(n ?? 0);

const formatDate = (d) => {
  if (!d) return "-";
  return new Date(d).toLocaleDateString("id-ID", {
    day: "numeric", month: "long", year: "numeric",
  }) + " · " + new Date(d).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
};

const STATUS_MAP = {
  pending:   { label: "Menunggu",   bg: "bg-yellow-100", text: "text-yellow-700", icon: HiClock },
  paid:      { label: "Dibayar",    bg: "bg-blue-100",   text: "text-blue-700",   icon: HiCheckCircle },
  completed: { label: "Selesai",    bg: "bg-green-100",  text: "text-green-700",  icon: HiCheckCircle },
  cancelled: { label: "Dibatalkan", bg: "bg-red-100",    text: "text-red-600",    icon: HiXCircle },
  returned:  { label: "Refund",     bg: "bg-purple-100", text: "text-purple-700", icon: HiRefresh },
};

// ── PDF Generator (hitam putih) ───────────────────────────────────────────────
const downloadPDF = (trx) => {
  try {
    const doc = new jsPDF();
    const black    = [0, 0, 0];
    const darkGray = [40, 40, 40];
    const midGray  = [100, 100, 100];
    const lightGray= [180, 180, 180];
    const bgGray   = [245, 245, 245];
    const pageW    = doc.internal.pageSize.getWidth();

    // ── Header ──
    doc.setFillColor(...bgGray);
    doc.rect(0, 0, pageW, 40, "F");

    doc.setFontSize(22);
    doc.setTextColor(...black);
    doc.setFont("helvetica", "bold");
    doc.text("INVOICE", 14, 20);

    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...midGray);
    doc.text("An Book Store · Toko Buku Online", 14, 28);
    doc.text("bookstore@anbook.id  |  www.anbook.id", 14, 34);

    // Invoice number kanan atas
    doc.setFontSize(9);
    doc.setTextColor(...darkGray);
    doc.setFont("helvetica", "bold");
    doc.text(`#${String(trx.id).padStart(6, "0")}`, pageW - 14, 18, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...midGray);
    doc.text(new Date(trx.createdAt).toLocaleDateString("id-ID", {
      day: "numeric", month: "long", year: "numeric"
    }), pageW - 14, 26, { align: "right" });

    const statusLabel = STATUS_MAP[trx.status]?.label || trx.status;
    doc.setFontSize(8);
    doc.setTextColor(...midGray);
    doc.text(`Status: ${statusLabel}`, pageW - 14, 34, { align: "right" });

    // Garis bawah header
    doc.setDrawColor(...lightGray);
    doc.setLineWidth(0.5);
    doc.line(14, 42, pageW - 14, 42);

    // ── Info Pelanggan & Transaksi ──
    let y = 50;

    doc.setFontSize(7);
    doc.setTextColor(...midGray);
    doc.setFont("helvetica", "bold");
    doc.text("PELANGGAN", 14, y);

    doc.setFontSize(9);
    doc.setTextColor(...darkGray);
    doc.setFont("helvetica", "bold");
    doc.text(trx.user?.name || "Customer", 14, y + 7);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...midGray);
    doc.text(trx.user?.email || "-", 14, y + 13);

    // Kolom kanan
    doc.setFontSize(7);
    doc.setTextColor(...midGray);
    doc.setFont("helvetica", "bold");
    doc.text("DETAIL TRANSAKSI", pageW / 2, y);

    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...midGray);
    doc.text("No. Order :", pageW / 2, y + 7);
    doc.text("Tanggal   :", pageW / 2, y + 13);
    doc.text("Status    :", pageW / 2, y + 19);

    doc.setTextColor(...darkGray);
    doc.setFont("helvetica", "bold");
    doc.text(`#${String(trx.id).padStart(6, "0")}`, pageW / 2 + 25, y + 7);
    doc.setFont("helvetica", "normal");
    doc.text(new Date(trx.createdAt).toLocaleDateString("id-ID", {
      day: "numeric", month: "short", year: "numeric"
    }), pageW / 2 + 25, y + 13);
    doc.text(statusLabel, pageW / 2 + 25, y + 19);

    // Garis pemisah
    y += 28;
    doc.setDrawColor(...lightGray);
    doc.setLineWidth(0.3);
    doc.line(14, y, pageW - 14, y);

    // ── Daftar Buku ──
    y += 6;
    doc.setFontSize(7);
    doc.setTextColor(...midGray);
    doc.setFont("helvetica", "bold");
    doc.text("DAFTAR BUKU", 14, y);
    y += 4;

    const items = (trx.details || []).map(d => [
      d.book?.title?.substring(0, 40) || "-",
      d.qty,
      fmt(d.book?.price || 0),
      fmt(d.subtotal || (d.book?.price || 0) * d.qty),
    ]);

    autoTable(doc, {
      startY: y,
      head: [["Judul Buku", "Qty", "Harga Satuan", "Subtotal"]],
      body: items,
      theme: "plain",
      headStyles: {
        fillColor: [220, 220, 220],
        textColor: black,
        fontSize: 8.5,
        fontStyle: "bold",
        halign: "left",
        cellPadding: 4,
      },
      bodyStyles: {
        fontSize: 8,
        textColor: darkGray,
        cellPadding: 3.5,
      },
      alternateRowStyles: {
        fillColor: bgGray,
      },
      columnStyles: {
        0: { cellWidth: 80 },
        1: { cellWidth: 15, halign: "center" },
        2: { cellWidth: 40, halign: "right" },
        3: { cellWidth: 40, halign: "right", fontStyle: "bold" },
      },
      margin: { left: 14, right: 14 },
      tableLineColor: lightGray,
      tableLineWidth: 0.1,
    });

    let finalY = (doc.lastAutoTable?.finalY || 150) + 8;

    // Garis total
    doc.setDrawColor(...lightGray);
    doc.setLineWidth(0.3);
    doc.line(pageW - 80, finalY, pageW - 14, finalY);

    finalY += 6;
    doc.setFontSize(9);
    doc.setTextColor(...midGray);
    doc.setFont("helvetica", "normal");
    doc.text("Total Pembayaran", pageW - 80, finalY);

    doc.setFontSize(12);
    doc.setTextColor(...black);
    doc.setFont("helvetica", "bold");
    doc.text(fmt(Number(trx.total_price)), pageW - 14, finalY + 7, { align: "right" });

    finalY += 20;

    // ── Catatan ──
    doc.setDrawColor(...lightGray);
    doc.setLineWidth(0.3);
    doc.line(14, finalY, pageW - 14, finalY);
    finalY += 8;

    doc.setFontSize(7.5);
    doc.setTextColor(...midGray);
    doc.setFont("helvetica", "italic");
    doc.text("Terima kasih telah berbelanja di An Book Store.", 14, finalY);
    doc.text("Simpan invoice ini sebagai bukti transaksi Anda.", 14, finalY + 6);

    // ── Nomor halaman ──
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(7);
      doc.setTextColor(...lightGray);
      doc.setFont("helvetica", "normal");
      doc.text(`Halaman ${i} dari ${pageCount}`, pageW / 2, 290, { align: "center" });
      doc.text("An Book Store © 2025", pageW - 14, 290, { align: "right" });
    }

    doc.save(`Invoice_AnBookStore_${String(trx.id).padStart(6, "0")}.pdf`);
  } catch (err) {
    console.error("PDF Error:", err);
    alert("Gagal membuat PDF: " + err.message);
  }
};

// ── Modal Detail ──────────────────────────────────────────────────────────────
function TransactionModal({ transactions, onClose }) {
  const s = STATUS_MAP[transactions.status] || STATUS_MAP.pending;
  const StatusIcon = s.icon;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md max-h-[85vh] overflow-y-auto shadow-2xl border border-amber-100"
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-amber-100">
          <div className="flex items-center gap-2">
            <HiBookOpen size={16} className="text-amber-500" />
            <h2 className="text-sm font-bold text-amber-900">Detail Order {transactions.id}</h2>
          </div>
          <button onClick={onClose} className="text-amber-400 hover:text-amber-700 transition-colors">
            <HiX size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${s.bg} ${s.text}`}>
              <StatusIcon size={12} /> {s.label}
            </span>
            <p className="text-xs text-amber-600/60">{formatDate(transactions.createdAt)}</p>
          </div>

          {transactions.payment && (
            <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-xs text-amber-700 space-y-1">
              <p className="font-semibold">Metode Pembayaran</p>
              <p>Metode: <span className="font-medium uppercase">{transactions.payment.method}</span></p>
              {transactions.payment.bank_number && (
                <p>No. Rekening: <span className="font-medium">{transactions.payment.bank_number}</span></p>
              )}
              <p>Status Bayar: <span className="font-medium capitalize">{transactions.payment.status}</span></p>
            </div>
          )}

          <div>
            <p className="text-[10px] font-bold text-amber-700/50 uppercase tracking-wide mb-2.5">Daftar Buku</p>
            <div className="space-y-3">
              {(transactions.details || []).map((d, i) => (
                <div key={i} className="flex items-center gap-3">
                  {d.book?.image ? (
                    <img src={d.book.image} alt={d.book.title}
                      className="w-10 h-14 rounded-lg object-cover border border-amber-100" />
                  ) : (
                    <div className="w-10 h-14 bg-amber-50 rounded-lg flex items-center justify-center">
                      <HiBookOpen size={14} className="text-amber-300" />
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-amber-900">{d.book?.title || "-"}</p>
                    <p className="text-xs text-amber-600/50">Qty: {d.qty} × {fmt(d.book?.price || 0)}</p>
                  </div>
                  <p className="text-sm font-bold text-amber-600">{fmt(d.subtotal || 0)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
            <div className="flex justify-between text-sm font-bold text-amber-900">
              <span>Total</span>
              <span className="text-amber-500">{fmt(transactions.total_price)}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3 p-5 border-t border-amber-100">
          <button onClick={onClose}
            className="flex-1 py-2.5 border border-amber-200 rounded-xl text-sm font-semibold text-amber-700 hover:bg-amber-50 transition">
            Tutup
          </button>
          <button onClick={() => downloadPDF(transactions)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-bold transition">
            <HiPrinter size={15} /> Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function Profile() {
  const { isLogin, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState({});
  const [activeTab, setActiveTab] = useState("riwayat");
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedtransactions, setSelectedtransactions] = useState(null);
  const [transactionsError, settransactionsError] = useState("");

  useEffect(() => {
    if (!isLogin) { navigate("/login"); return; }
    const saved = localStorage.getItem("user");
    if (saved) { try { setUser(JSON.parse(saved)); } catch { setUser({}); } }
  }, [isLogin]);

  useEffect(() => {
    if (!isLogin) return;
    if (location.state?.tab) setActiveTab(location.state.tab);
    loadTransactions();
  }, [location.state?.refresh, isLogin]);

  const loadTransactions = async () => {
    setLoading(true);
    settransactionsError("");
    try {
      const res = await fetch(`${API}/transactions`, {
        headers: { Authorization: token() }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Gagal memuat transaksi");
      setTransactions(Array.isArray(data.data) ? data.data : []);
    } catch (err) {
      settransactionsError(err.message || "Gagal memuat transaksi");
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => { logout(); navigate("/login"); };
  const initials = (user?.name || "U").substring(0, 2).toUpperCase();

  return (
    <div className="flex-1 bg-amber-50 min-h-screen overflow-y-auto">
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-6">
        <div className="grid md:grid-cols-[240px_1fr] gap-5">

          <div className="space-y-3">
            <div className="bg-white rounded-2xl border border-amber-200/50 shadow-sm p-6 text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-200 to-amber-400
                flex items-center justify-center mx-auto mb-3 text-2xl font-bold text-white shadow-md">
                {initials}
              </div>
              <h2 className="text-base font-bold text-amber-900">{user?.name || "-"}</h2>
              <p className="text-xs text-amber-600/60 mt-0.5">{user?.email || "-"}</p>
            </div>

            <div className="bg-white rounded-2xl border border-amber-200/50 shadow-sm overflow-hidden">
              {[
                { key: "riwayat", label: "Riwayat Belanja", icon: HiShoppingBag },
                { key: "akun", label: "Informasi Akun", icon: HiUser },
              ].map(({ key, label, icon: Icon }) => (
                <button key={key} onClick={() => setActiveTab(key)}
                  className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm transition-all text-left
                    ${activeTab === key
                      ? "bg-amber-50 text-amber-900 font-bold border-l-[3px] border-amber-500"
                      : "text-amber-700/60 hover:bg-amber-50/60"}`}>
                  <Icon size={16} />
                  <span className="flex-1">{label}</span>
                  <HiChevronRight size={14} className="text-amber-300" />
                </button>
              ))}
              <div className="border-t border-amber-100 p-3">
                <button onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm
                    text-red-400 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all">
                  <HiLogout size={16} /> Keluar Akun
                </button>
              </div>
            </div>
          </div>

          <div>
            {activeTab === "riwayat" && (
              <div className="bg-white rounded-2xl border border-amber-200/50 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-amber-100">
                  <div className="flex items-center gap-2">
                    <span className="w-1 h-4 bg-amber-500 rounded-full" />
                    <h2 className="text-sm font-bold text-amber-900">Riwayat Transaksi</h2>
                  </div>
                  <button onClick={loadTransactions}
                    className="text-xs text-amber-500 hover:text-amber-700 font-medium flex items-center gap-1 transition">
                    <HiRefresh size={13} /> Refresh
                  </button>
                </div>

                {transactionsError && (
                  <div className="mx-5 mt-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs">
                    {transactionsError}
                  </div>
                )}

                {loading ? (
                  <div className="flex items-center justify-center h-40">
                    <div className="w-7 h-7 border-[3px] border-amber-400 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : transactions.length === 0 ? (
                  <div className="flex flex-col items-center py-16 text-center">
                    <HiShoppingBag size={32} className="text-amber-200 mb-3" />
                    <p className="text-sm font-semibold text-amber-900 mb-1">Belum ada transaksi</p>
                    <p className="text-xs text-amber-600/50 mb-4">Transaksi kamu akan muncul di sini.</p>
                    <button onClick={() => navigate("/collectionbook")}
                      className="px-4 py-2 bg-amber-500 text-white rounded-xl text-sm font-medium hover:bg-amber-600 transition">
                      Mulai Belanja
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-amber-50">
                    {transactions.map(trx => {
                      const s = STATUS_MAP[trx.status] || STATUS_MAP.pending;
                      const StatusIcon = s.icon;
                      return (
                        <div key={trx.id} className="hover:bg-amber-50/60 transition-colors">
                          <div className="flex items-center gap-4 px-5 py-4">
                            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                              <span className="text-xs font-bold text-amber-700">{trx.id}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-amber-900">
                                {trx.details?.length || 0} buku
                              </p>
                              <p className="text-xs text-amber-600/50 mt-0.5">
                                {formatDate(trx.createdAt)} · {fmt(trx.total_price)}
                              </p>
                            </div>
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 flex-shrink-0 ${s.bg} ${s.text}`}>
                              <StatusIcon size={10} /> {s.label}
                            </span>
                            <div className="flex gap-1">
                              <button onClick={() => downloadPDF(trx)}
                                className="p-2 text-amber-400 hover:text-amber-600 rounded-lg hover:bg-amber-50 transition"
                                title="Download PDF">
                                <HiPrinter size={16} />
                              </button>
                              <button onClick={() => setSelectedtransactions(trx)}
                                className="p-2 text-amber-400 hover:text-amber-600 rounded-lg hover:bg-amber-50 transition">
                                <HiChevronRight size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === "akun" && (
              <div className="bg-white rounded-2xl border border-amber-200/50 shadow-sm p-6">
                <h2 className="text-sm font-bold text-amber-900 mb-5 flex items-center gap-2">
                  <HiUser size={15} className="text-amber-500" /> Informasi Akun
                </h2>
                <div className="space-y-3">
                  {[
                    { label: "Nama Lengkap", value: user?.name, icon: HiUser },
                    { label: "Email", value: user?.email, icon: HiMail },
                  ].map(({ label, value, icon: Icon }) => (
                    <div key={label}
                      className="flex items-center gap-4 p-4 bg-amber-50/60 rounded-xl border border-amber-100">
                      <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                        <Icon size={15} className="text-amber-600" />
                      </div>
                      <div>
                        <p className="text-[11px] text-amber-600/50 mb-0.5">{label}</p>
                        <p className="text-sm font-semibold text-amber-900">{value || "-"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedtransactions && (
        <TransactionModal transactions={selectedtransactions} onClose={() => setSelectedtransactions(null)} />
      )}
    </div>
  );
}