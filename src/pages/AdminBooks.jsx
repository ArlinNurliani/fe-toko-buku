import { useEffect, useState } from "react";
import { Loader2, Plus, Pencil, Trash2, X, BookOpen } from "lucide-react";

const BASE = "http://localhost:3000";
const token = () => localStorage.getItem("access_token");

export default function AdminBooks() {
    const [books, setBooks] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(null); // null | 'add' | 'edit'
    const [selected, setSelected] = useState(null);
    const [form, setForm] = useState({});
    const [imageFile, setImageFile] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => { fetchBooks(); fetchCategories(); }, []);

    const fetchBooks = async () => {
        setLoading(true);
        const res = await fetch(`${BASE}/admin/books`, { headers: { Authorization: token() } });
        const data = await res.json();
        setBooks(data.data || []);
        setLoading(false);
    };

    const fetchCategories = async () => {
        const res = await fetch(`${BASE}/categories`, { headers: { Authorization: token() } });
        const data = await res.json();
        setCategories(data.data || []);
    };

    const openAdd = () => {
        setForm({ title: "", author: "", publisher: "", price: "", stock: "", category_id: "", description: "" });
        setImageFile(null);
        setSelected(null);
        setModal("add");
    };

    const openEdit = (book) => {
        setSelected(book);
        setForm({
            title: book.title, author: book.author, publisher: book.publisher,
            price: book.price, stock: book.stock, category_id: book.category_id,
            description: book.description
        });
        setImageFile(null);
        setModal("edit");
    };

    const closeModal = () => { setModal(null); setSelected(null); };

    const handleSave = async () => {
        setSaving(true);
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        if (imageFile) fd.append("image", imageFile);

        const url = modal === "add" ? `${BASE}/books` : `${BASE}/books/${selected.id}`;
        const method = modal === "add" ? "POST" : "PUT";

        await fetch(url, { method, headers: { Authorization: token() }, body: fd });
        setSaving(false);
        closeModal();
        fetchBooks();
    };

    const handleDelete = async (id) => {
        if (!confirm("Hapus buku ini?")) return;
        await fetch(`${BASE}/books/${id}`, { method: "DELETE", headers: { Authorization: token() } });
        fetchBooks();
    };

    return (
        <div className="p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-xl font-bold text-gray-800">Data Buku</h1>
                    <p className="text-gray-500 text-sm mt-0.5">Kelola semua buku</p>
                </div>
                <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-all text-sm font-medium">
                    <Plus size={15} /> Tambah Buku
                </button>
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
                                {["Gambar", "Judul", "Penulis", "Kategori", "Stok", "Harga", "Aksi"].map(h => (
                                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-amber-700/60 uppercase tracking-wide">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {books.map(book => (
                                <tr key={book.id} className="hover:bg-gray-50 transition-all">
                                    <td className="px-4 py-3">
                                        <img src={book.image} alt={book.title} className="w-10 h-14 object-cover rounded-lg" />
                                    </td>
                                    <td className="px-4 py-3">
                                        <p className="font-medium text-gray-800 truncate max-w-[160px]">{book.title}</p>
                                    </td>
                                    <td className="px-4 py-3 text-gray-600">{book.author}</td>
                                    <td className="px-4 py-3">
                                        <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">
                                            {book.category?.name || "-"}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`font-medium ${book.stock === 0 ? "text-red-500" : "text-gray-700"}`}>
                                            {book.stock}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-gray-800">
                                        Rp{Number(book.price).toLocaleString("id-ID")}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex gap-2">
                                            <button onClick={() => openEdit(book)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-all">
                                                <Pencil size={14} />
                                            </button>
                                            <button onClick={() => handleDelete(book.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-all">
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

            {/* Modal Add/Edit */}
            {modal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                            <h2 className="font-semibold text-gray-800">{modal === "add" ? "Tambah Buku" : "Edit Buku"}</h2>
                            <button onClick={closeModal} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
                        </div>
                        <div className="px-5 py-4 space-y-3">
                            {[
                                { key: "title", label: "Judul" },
                                { key: "author", label: "Penulis" },
                                { key: "publisher", label: "Penerbit" },
                                { key: "price", label: "Harga", type: "number", min: 1 },
                                { key: "stock", label: "Stok", type: "number", min: 0 },
                                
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
                                <label className="block text-xs font-medium text-gray-600 mb-1">Kategori</label>
                                <select
                                    value={form.category_id || ""}
                                    onChange={e => setForm({ ...form, category_id: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                                >
                                    <option value="">Pilih Kategori</option>
                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Deskripsi</label>
                                <textarea
                                    value={form.description || ""}
                                    onChange={e => setForm({ ...form, description: e.target.value })}
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 resize-none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Gambar</label>
                                <input
                                    type="file"
                                    accept="image/"
                                    onChange={e => setImageFile(e.target.files[0])}
                                    className="w-full text-sm text-gray-600"
                                />
                            </div>
                        </div>
                        <div className="flex gap-2 px-5 py-4 border-t border-gray-100">
                            <button onClick={closeModal} className="flex-1 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200">Batal</button>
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