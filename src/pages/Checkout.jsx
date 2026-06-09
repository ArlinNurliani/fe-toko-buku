import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { CartContext } from "../contexts/CartContext";
import { AuthContext } from "../contexts/AuthContext";
import {
    ArrowLeft, MapPin, Pencil, Truck, Banknote,
    Building2, Check, BookOpen, Loader2, CreditCard
} from "lucide-react";

const fmt = (n) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency", currency: "IDR", maximumFractionDigits: 0,
    }).format(n ?? 0);

const ONGKIR = 2000;
const API = "http://localhost:3000";

const COURIERS = [
    { id: 1, name: "Express", price: ONGKIR, estimate: "1-2 hari", desc: "Cepat & terpercaya" },
    { id: 2, name: "Regular", price: ONGKIR - 500, estimate: "3-4 hari", desc: "Ekonomis" },
];

const PAYMENT_METHODS = [
    { id: "cod", label: "COD (Bayar di Tempat)", icon: Banknote, desc: "Bayar saat barang sampai" },
    { id: "bank", label: "Transfer Bank", icon: Building2, desc: "BCA / Mandiri / BRI" },
];

export default function Checkout() {
    const navigate = useNavigate();
    const { cart, deleteAll } = useContext(CartContext);
    const { user } = useContext(AuthContext);

    const [step, setStep] = useState(1);
    const [selectedCourier, setSelectedCourier] = useState(COURIERS[0]);
    const [paymentMethod, setPaymentMethod] = useState("cod");
    const [bankNumber, setBankNumber] = useState("");  // ← nomor rekening user
    const [address, setAddress] = useState(user?.address || "");
    const [editAddress, setEditAddress] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const subtotal = cart.reduce((s, bk) => s + (bk.price || 0) * bk.qty, 0);
    const total = subtotal + (selectedCourier?.price || ONGKIR);

    if (cart.length === 0) {
        return (
            <div className="flex-1 bg-amber-50 min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-amber-200">
                        <BookOpen size={26} className="text-amber-300" />
                    </div>
                    <h3 className="text-amber-900 font-semibold mb-1">Keranjang kosong</h3>
                    <p className="text-amber-700/60 text-sm mb-4">Belum ada buku yang dipilih</p>
                    <button onClick={() => navigate("/collectionbook")}
                        className="px-4 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-all text-sm font-medium">
                        Mulai Belanja
                    </button>
                </div>
            </div>
        );
    }

    // Validasi sebelum konfirmasi
    const validateStep2 = () => {
        if (paymentMethod === "bank" && !bankNumber.trim()) {
            setError("Nomor rekening wajib diisi untuk pembayaran transfer bank");
            return false;
        }
        return true;
    };

    const handleConfirm = async () => {
        if (!address.trim()) {
            setError("Alamat pengiriman wajib diisi");
            setStep(1);
            return;
        }
        if (!validateStep2()) return;

        setLoading(true);
        setError("");

        const token = localStorage.getItem("access_token");

        try {
            // ── STEP 1: Buat semua transaksi (status = pending) ──────────────
            const createResults = await Promise.all(
                cart.map(item =>
                    fetch(`${API}/transactions`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: token,
                        },
                        body: JSON.stringify({
                            user_id: user?.user_id || user?.id,
                            book_id: item.id,
                            qty: item.qty,
                        }),
                    }).then(r => r.json())
                )
            );

            const failedCreate = createResults.find(r => r.status !== 201);
            if (failedCreate) throw new Error(failedCreate?.data || "Gagal membuat transaksi");

            // ── STEP 2: Bayar semua transaksi (COD / Bank) ───────────────────
            const payResults = await Promise.all(
                createResults.map(r =>
                    fetch(`${API}/transactions/${r.data.id}/pay`, {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: token,
                        },
                        body: JSON.stringify({
                            method: paymentMethod,                                  // 'cod' | 'bank'
                            bank_number: paymentMethod === "bank" ? bankNumber : undefined,
                        }),
                    }).then(res => res.json())
                )
            );

            const failedPay = payResults.find(r => r.status !== 200);
            if (failedPay) throw new Error(failedPay?.data || "Gagal memproses pembayaran");

            deleteAll();
            navigate("/profile", { state: { tab: "riwayat", refresh: Date.now() } });

        } catch (err) {
            setError(err.message || "Terjadi kesalahan, coba lagi");
        } finally {
            setLoading(false);
        }
    };

    // ── STEP 1 ────────────────────────────────────────────────────────────────
    if (step === 1) return (
        <div className="flex-1 bg-amber-50 min-h-screen overflow-y-auto">
            <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">

                {/* Header */}
                <div className="bg-white rounded-2xl p-6 md:p-8 mb-6 border border-amber-200/50 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => navigate("/cardcart")}
                                className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0 hover:bg-amber-200 transition-all"
                            >
                                <ArrowLeft size={18} className="text-amber-600" />
                            </button>
                            <div>
                                <h1 className="text-xl font-bold text-amber-900">Checkout</h1>
                                <p className="text-amber-700/70 text-sm mt-0.5">{cart.length} buku dipilih</p>
                            </div>
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                        {error}
                    </div>
                )}

                <div className="grid lg:grid-cols-3 gap-5">
                    <div className="lg:col-span-2 space-y-4">

                        {/* Alamat */}
                        <div className="bg-white rounded-2xl border border-amber-200/50 shadow-sm overflow-hidden">
                            <div className="px-5 py-3 border-b border-amber-100 flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <span className="w-1 h-4 bg-amber-500 rounded-full" />
                                    <span className="font-semibold text-sm text-amber-900 flex items-center gap-1.5">
                                        <MapPin size={14} className="text-amber-500" /> Alamat Pengiriman
                                    </span>
                                </div>
                                <button onClick={() => setEditAddress(!editAddress)}
                                    className="text-amber-500 text-xs hover:text-amber-700 flex items-center gap-1 font-medium">
                                    <Pencil size={11} /> Ubah
                                </button>
                            </div>
                            <div className="p-4">
                                {editAddress ? (
                                    <div className="space-y-3">
                                        <textarea
                                            value={address}
                                            onChange={e => setAddress(e.target.value)}
                                            placeholder="Masukkan alamat lengkap..."
                                            rows={2}
                                            className="w-full px-3 py-2 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-900 placeholder-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300 resize-none"
                                        />
                                        <button onClick={() => setEditAddress(false)}
                                            className="text-amber-600 text-sm font-medium hover:text-amber-700">
                                            Simpan Alamat
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex items-start gap-2">
                                        <div className="w-1.5 h-1.5 mt-2 rounded-full bg-green-500 flex-shrink-0" />
                                        <p className="text-sm text-amber-800 leading-relaxed">
                                            {address || "Belum diisi — klik Ubah untuk menambahkan alamat"}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Produk */}
                        <div className="bg-white rounded-2xl border border-amber-200/50 shadow-sm overflow-hidden">
                            <div className="px-5 py-3 border-b border-amber-100">
                                <h2 className="font-semibold text-sm text-amber-900 flex items-center gap-2">
                                    <span className="w-1 h-4 bg-amber-500 rounded-full" />
                                    Produk Pesanan
                                    <span className="text-amber-600/60 font-normal">({cart.length})</span>
                                </h2>
                            </div>
                            <div className="divide-y divide-amber-50">
                                {cart.map(bk => (
                                    <div key={bk.id} className="flex gap-3 p-4">
                                        <img src={bk.image} alt={bk.title}
                                            className="w-12 h-16 object-cover rounded-lg border border-amber-100" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-amber-900 line-clamp-1">{bk.title}</p>
                                            <p className="text-xs text-amber-600/60 mt-1">Jumlah: {bk.qty}</p>
                                        </div>
                                        <p className="text-sm font-bold text-amber-700 whitespace-nowrap">
                                            {fmt(bk.price * bk.qty)}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Kurir */}
                        <div className="bg-white rounded-2xl border border-amber-200/50 shadow-sm overflow-hidden">
                            <div className="px-5 py-3 border-b border-amber-100">
                                <h2 className="font-semibold text-sm text-amber-900 flex items-center gap-2">
                                    <span className="w-1 h-4 bg-amber-500 rounded-full" />
                                    <Truck size={14} className="text-amber-500" /> Pilih Kurir
                                </h2>
                            </div>
                            <div className="p-4 space-y-2">
                                {COURIERS.map(c => {
                                    const isSelected = selectedCourier?.id === c.id;
                                    return (
                                        <button key={c.id} onClick={() => setSelectedCourier(c)}
                                            className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all text-left ${isSelected
                                                ? "border-amber-400 bg-amber-50"
                                                : "border-amber-100 hover:border-amber-300 bg-white"
                                                }`}>
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${isSelected ? "bg-amber-500 text-white" : "bg-amber-100 text-amber-600"
                                                    }`}>
                                                    {c.name[0]}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-amber-900">{c.name}</p>
                                                    <p className="text-xs text-amber-600/60">{c.desc} · {c.estimate}</p>
                                                </div>
                                            </div>
                                            <div className="text-right flex items-center gap-2">
                                                <p className="text-sm font-bold text-amber-700">{fmt(c.price)}</p>
                                                {isSelected && <Check size={14} className="text-amber-500" />}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Ringkasan */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl border border-amber-200/50 shadow-sm sticky top-6 overflow-hidden">
                            <div className="px-5 py-3 border-b border-amber-100">
                                <h3 className="font-semibold text-sm text-amber-900">Ringkasan Belanja</h3>
                            </div>
                            <div className="p-4 space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-amber-700/60">Subtotal</span>
                                    <span className="text-amber-900 font-medium">{fmt(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-amber-700/60">Ongkos Kirim</span>
                                    <span className="text-amber-900 font-medium">{fmt(selectedCourier?.price || ONGKIR)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-amber-700/60">Total Item</span>
                                    <span className="text-amber-900 font-medium">{cart.reduce((s, bk) => s + bk.qty, 0)} produk</span>
                                </div>
                                <div className="flex justify-between items-center pt-2 border-t border-amber-100">
                                    <span className="text-sm font-semibold text-amber-900">Total</span>
                                    <span className="text-lg font-bold text-amber-600">{fmt(total)}</span>
                                </div>
                                <button
                                    onClick={() => { setError(""); setStep(2); }}
                                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-medium transition-all flex items-center justify-center gap-2 text-sm">
                                    Lanjut ke Pembayaran
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    // ── STEP 2 ────────────────────────────────────────────────────────────────
    return (
        <div className="flex-1 bg-amber-50 min-h-screen overflow-y-auto">
            <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">

                {/* Header */}
                <div className="bg-white rounded-2xl p-6 md:p-8 mb-6 border border-amber-200/50 shadow-sm">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => { setError(""); setStep(1); }}
                            className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0 hover:bg-amber-200 transition-all"
                        >
                            <ArrowLeft size={18} className="text-amber-600" />
                        </button>
                        <div>
                            <h1 className="text-xl font-bold text-amber-900">Metode Pembayaran</h1>
                            <p className="text-amber-700/70 text-sm mt-0.5">Pilih cara pembayaran Anda</p>
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                        {error}
                    </div>
                )}

                <div className="grid lg:grid-cols-3 gap-5">
                    <div className="lg:col-span-2 space-y-4">

                        {/* Pilih Metode */}
                        <div className="bg-white rounded-2xl border border-amber-200/50 shadow-sm overflow-hidden">
                            <div className="px-5 py-3 border-b border-amber-100">
                                <h2 className="font-semibold text-sm text-amber-900 flex items-center gap-2">
                                    <span className="w-1 h-4 bg-amber-500 rounded-full" />
                                    Metode Pembayaran
                                </h2>
                            </div>
                            <div className="p-4 space-y-2">
                                {PAYMENT_METHODS.map(m => {
                                    const Icon = m.icon;
                                    const isSelected = paymentMethod === m.id;
                                    return (
                                        <button key={m.id} onClick={() => { setPaymentMethod(m.id); setError(""); setBankNumber(""); }}
                                            className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${isSelected ? "border-amber-400 bg-amber-50" : "border-amber-100 hover:border-amber-300"}`}>
                                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isSelected ? "bg-amber-100" : "bg-amber-50"}`}>
                                                <Icon size={16} className={isSelected ? "text-amber-600" : "text-amber-400"} />
                                            </div>
                                            <div className="flex-1 text-left">
                                                <p className="text-sm font-medium text-amber-900">{m.label}</p>
                                                <p className="text-xs text-amber-600/60">{m.desc}</p>
                                            </div>
                                            {isSelected && <Check size={15} className="text-amber-500" />}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Info COD */}
                        {paymentMethod === "cod" && (
                            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                                <p className="text-xs text-amber-700">
                                    <span className="font-semibold">COD (Bayar di Tempat)</span><br />
                                    Bayar langsung saat barang sampai. Siapkan uang pas untuk memudahkan kurir.
                                    Pesanan akan diproses setelah dikonfirmasi admin.
                                </p>
                            </div>
                        )}

                        {/* Form Bank Transfer */}
                        {paymentMethod === "bank" && (
                            <div className="bg-white rounded-2xl border border-amber-200/50 shadow-sm overflow-hidden">
                                <div className="px-5 py-3 border-b border-amber-100">
                                    <h2 className="font-semibold text-sm text-amber-900 flex items-center gap-2">
                                        <span className="w-1 h-4 bg-amber-500 rounded-full" />
                                        <CreditCard size={14} className="text-amber-500" /> Detail Transfer Bank
                                    </h2>
                                </div>
                                <div className="p-4 space-y-4">
                                    {/* Info rekening toko */}
                                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                                        <p className="text-xs text-blue-700 font-semibold mb-1">Transfer ke rekening berikut:</p>
                                        <p className="text-xs text-blue-700">BCA — <span className="font-bold">1234567890</span> a/n An Book Store</p>
                                        <p className="text-xs text-blue-700">Mandiri — <span className="font-bold">0987654321</span> a/n An Book Store</p>
                                    </div>

                                    {/* Input nomor rekening user */}
                                    <div>
                                        <label className="block text-xs font-semibold text-amber-800 mb-1.5">
                                            Nomor Rekening Anda <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={bankNumber}
                                            onChange={e => setBankNumber(e.target.value)}
                                            placeholder="Contoh: 1234567890"
                                            className="w-full px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-900 placeholder-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
                                        />
                                        <p className="text-xs text-amber-600/60 mt-1.5">
                                            Diperlukan untuk keperluan refund jika dibutuhkan.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Ringkasan & Tombol Bayar */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl border border-amber-200/50 shadow-sm sticky top-6 overflow-hidden">
                            <div className="px-5 py-3 border-b border-amber-100">
                                <h3 className="font-semibold text-sm text-amber-900">Ringkasan Belanja</h3>
                            </div>
                            <div className="p-4 space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-amber-700/60">Subtotal</span>
                                    <span className="text-amber-900 font-medium">{fmt(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-amber-700/60">Ongkos Kirim</span>
                                    <span className="text-amber-900 font-medium">{fmt(selectedCourier?.price || ONGKIR)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-amber-700/60">Total Item</span>
                                    <span className="text-amber-900 font-medium">{cart.reduce((s, bk) => s + bk.qty, 0)} produk</span>
                                </div>
                                <div className="flex justify-between items-center pt-2 border-t border-amber-100">
                                    <span className="text-sm font-semibold text-amber-900">Total</span>
                                    <span className="text-lg font-bold text-amber-600">{fmt(total)}</span>
                                </div>

                                {/* Info metode terpilih */}
                                <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 rounded-lg">
                                    {paymentMethod === "cod"
                                        ? <Banknote size={13} className="text-amber-500 flex-shrink-0" />
                                        : <Building2 size={13} className="text-amber-500 flex-shrink-0" />
                                    }
                                    <span className="text-xs text-amber-700 font-medium">
                                        {paymentMethod === "cod" ? "COD (Bayar di Tempat)" : "Transfer Bank"}
                                    </span>
                                </div>

                                <button
                                    onClick={handleConfirm}
                                    disabled={loading || (paymentMethod === "bank" && !bankNumber.trim())}
                                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all flex items-center justify-center gap-2 text-sm">
                                    {loading ? (
                                        <><Loader2 size={16} className="animate-spin" /> Memproses...</>
                                    ) : "Konfirmasi & Bayar"}
                                </button>

                                {paymentMethod === "bank" && !bankNumber.trim() && (
                                    <p className="text-xs text-center text-amber-600/70">
                                        Isi nomor rekening untuk melanjutkan
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}