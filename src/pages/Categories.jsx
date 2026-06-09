import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Loader2, ChevronRight, Tag } from "lucide-react";
import CardComp from "../components/Card";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState(null);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("access_token");

      const [catRes, bookRes] = await Promise.all([
        fetch("http://localhost:3000/categories", {
          headers: { Authorization: token },
        }),
        fetch("http://localhost:3000/books"),
      ]);

      if (!catRes.ok || !bookRes.ok) throw new Error("Gagal memuat data");

      const catData = await catRes.json();
      const bookData = await bookRes.json();

      const cats = catData.data || catData || [];
      const bks = bookData.data || bookData || [];

      setCategories(cats);
      setBooks(bks);
      if (cats.length > 0) setActiveCategory(cats[0].id);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Buku yang sesuai kategori aktif
  const filteredBooks = books.filter((b) => b.category_id == activeCategory);
  const activeCategory_ = categories.find((c) => c.id === activeCategory);

  if (loading) {
    return (
      <div className="flex-1 bg-amber-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={32} className="text-amber-500 animate-spin mx-auto mb-3" />
          <p className="text-amber-700/70 text-sm">Memuat kategori...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 bg-amber-50 min-h-screen flex items-center justify-center">
        <div className="text-center bg-white rounded-2xl p-8 shadow-sm border border-amber-200">
          <div className="w-14 h-14 bg-red-100 rounded-xl flex items-center justify-center mx-auto mb-3">
            <BookOpen size={22} className="text-red-500" />
          </div>
          <h3 className="text-amber-900 font-semibold mb-1">Gagal memuat</h3>
          <p className="text-amber-700/70 text-sm mb-4">{error}</p>
          <button onClick={fetchAll} className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-all text-sm font-medium">
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-amber-50 min-h-screen overflow-y-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">

        {/* Header */}
        <div className="bg-white rounded-2xl p-6 md:p-8 mb-6 border border-amber-200/50 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Tag size={20} className="text-amber-600" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-amber-900">
                Kategori <span className="text-amber-600">Buku</span>
              </h1>
              <p className="text-amber-700/70 text-sm mt-0.5">
                {categories.length} kategori tersedia
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-5">

          {/* Sidebar Kategori */}
          <div className="w-48 flex-shrink-0 hidden md:block">
            <div className="bg-white rounded-2xl border border-amber-200/50 shadow-sm overflow-hidden sticky top-6">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-amber-100">
                <span className="w-1 h-4 bg-amber-500 rounded-full"></span>
                <h2 className="text-amber-900 font-semibold text-sm">Genre</h2>
              </div>
              <ul className="py-1">
                {categories.map((cat) => {
                  const count = books.filter((b) => b.category_id == cat.id).length;
                  return (
                    <li key={cat.id}>
                      <button
                        onClick={() => setActiveCategory(cat.id)}
                        className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-all text-left ${activeCategory === cat.id
                          ? "bg-amber-50 text-amber-700 font-semibold border-r-2 border-amber-500"
                          : "text-amber-800 hover:bg-amber-50"
                          }`}
                      >
                        <span className="truncate">{cat.name}</span>
                        <span className={`text-xs ml-2 flex-shrink-0 px-1.5 py-0.5 rounded-full ${activeCategory === cat.id
                          ? "bg-amber-200 text-amber-700"
                          : "bg-amber-100 text-amber-500"
                          }`}>
                          {count}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">

            {/* Category Tabs Mobile */}
            <div className="flex gap-2 mb-5 overflow-x-auto pb-1 scrollbar-hide md:hidden">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 ${activeCategory === cat.id
                    ? "bg-amber-500 text-white"
                    : "bg-white text-amber-700 border border-amber-200 hover:border-amber-400"
                    }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Section Header */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-amber-900 font-semibold flex items-center gap-2">
                <span className="w-1 h-4 bg-amber-500 rounded-full"></span>
                {activeCategory_?.name || ""}
              </h2>
              <div className="flex items-center gap-3">
                <span className="text-amber-600/70 text-xs">{filteredBooks.length} buku</span>
                <Link
                  to={`/collectionbook`}
                  className="text-amber-600 hover:text-amber-700 text-xs flex items-center gap-1 font-medium"
                >
                  Lihat Semua <ChevronRight size={13} />
                </Link>
              </div>
            </div>

            {/* Book Grid */}
            {filteredBooks.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {filteredBooks.map((book) => (
                  <CardComp key={book.id} book={book} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-2xl border border-amber-200/50">
                <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-amber-100">
                  <BookOpen size={22} className="text-amber-300" />
                </div>
                <h3 className="text-amber-900 font-semibold mb-1">Belum ada buku</h3>
                <p className="text-amber-700/60 text-sm">
                  Belum ada buku di kategori <span className="font-medium">{activeCategory_?.name}</span>.
                </p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}