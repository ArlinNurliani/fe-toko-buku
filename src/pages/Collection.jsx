import { useEffect, useState, useRef } from "react";
import CardComp from "../components/Card";
import { BookOpen, Loader2, Search, SlidersHorizontal, Library, Check, X } from "lucide-react";

const SORT_OPTIONS = [
  { label: "Harga: Termurah", value: "price_asc" },
  { label: "Harga: Termahal", value: "price_desc" },
  { label: "Judul: A–Z", value: "title_asc" },
  { label: "Judul: Z–A", value: "title_desc" },
];

export default function Collection() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    fetchBooks();
  }, []);

  // Tutup dropdown kalau klik di luar
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchBooks = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("http://localhost:3000/books");
      if (!res.ok) throw new Error("Gagal memuat data");
      const data = await res.json();
      setBooks(data.data || data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSort = (value) => {
    setSortBy(value === sortBy ? null : value);
    setShowDropdown(false);
  };

  const handleResetFilter = () => {
    setSortBy(null);
    setSearch("");
  };

  const filteredBooks = books
    .filter((book) =>
      book.title?.toLowerCase().includes(search.toLowerCase()) ||
      book.author?.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === "price_asc") return (a.price || 0) - (b.price || 0);
      if (sortBy === "price_desc") return (b.price || 0) - (a.price || 0);
      if (sortBy === "title_asc") return a.title?.localeCompare(b.title);
      if (sortBy === "title_desc") return b.title?.localeCompare(a.title);
      return 0;
    });

  const activeSortLabel = SORT_OPTIONS.find((o) => o.value === sortBy)?.label;

  if (loading) {
    return (
      <div className="flex-1 bg-amber-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={32} className="text-amber-500 animate-spin mx-auto mb-3" />
          <p className="text-amber-700/70 text-sm">Memuat buku...</p>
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
          <button
            onClick={fetchBooks}
            className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-all text-sm font-medium"
          >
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
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Library size={20} className="text-amber-600" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-amber-900">
                  Semua <span className="text-amber-600">Buku</span>
                </h1>
                <p className="text-amber-700/70 text-sm mt-0.5">
                  {books.length} buku tersedia di koleksi kami
                </p>
              </div>
            </div>

            {/* Search & Filter */}
            <div className="flex gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-56">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-400" />
                <input
                  type="text"
                  placeholder="Cari judul atau penulis..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-900 placeholder-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-transparent transition-all"
                />
              </div>

              {/* Filter Dropdown */}
              <div className="relative flex-shrink-0" ref={dropdownRef}>
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className={`px-3 py-2 rounded-lg flex items-center gap-1.5 text-sm font-medium transition-all ${sortBy
                    ? "bg-amber-500 text-white hover:bg-amber-600"
                    : "bg-amber-100 text-amber-700 hover:bg-amber-200"
                    }`}
                >
                  <SlidersHorizontal size={14} />
                  {sortBy ? activeSortLabel : "Filter"}
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl border border-amber-200/50 shadow-lg z-20 overflow-hidden">
                    <div className="px-3 py-2 border-b border-amber-100">
                      <p className="text-amber-700/60 text-xs font-medium uppercase tracking-wide">Urutkan</p>
                    </div>
                    {SORT_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => handleSelectSort(option.value)}
                        className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-all hover:bg-amber-50 ${sortBy === option.value
                          ? "text-amber-600 font-medium"
                          : "text-amber-900"
                          }`}
                      >
                        {option.label}
                        {sortBy === option.value && (
                          <Check size={13} className="text-amber-500" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Active Filter Badge */}
        {(sortBy || search) && (
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <span className="text-amber-700/60 text-xs">Filter aktif:</span>
            {sortBy && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-700 text-xs rounded-full font-medium">
                {activeSortLabel}
                <button onClick={() => setSortBy(null)} className="hover:text-amber-900 ml-0.5">
                  <X size={11} />
                </button>
              </span>
            )}
            {search && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-700 text-xs rounded-full font-medium">
                "{search}"
                <button onClick={() => setSearch("")} className="hover:text-amber-900 ml-0.5">
                  <X size={11} />
                </button>
              </span>
            )}
            <button
              onClick={handleResetFilter}
              className="text-xs text-red-400 hover:text-red-600 font-medium ml-1"
            >
              Reset semua
            </button>
          </div>
        )}

        {/* Section Header */}
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-amber-900 font-semibold flex items-center gap-2">
            <span className="w-1 h-4 bg-amber-500 rounded-full"></span>
            {search ? `Hasil pencarian "${search}"` : "Semua Koleksi"}
          </h2>
          <span className="text-amber-600/70 text-xs">
            {filteredBooks.length} buku ditemukan
          </span>
        </div>

        {/* Book Grid */}
        {filteredBooks.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {filteredBooks.map((book) => (
              <CardComp key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-amber-200">
              <BookOpen size={26} className="text-amber-300" />
            </div>
            <h3 className="text-amber-900 font-semibold mb-1">
              {search ? "Buku tidak ditemukan" : "Belum ada buku"}
            </h3>
            <p className="text-amber-700/60 text-sm">
              {search
                ? `Tidak ada buku yang cocok dengan "${search}"`
                : "Buku akan muncul setelah ditambahkan."}
            </p>
            {(search || sortBy) && (
              <button
                onClick={handleResetFilter}
                className="mt-4 px-4 py-2 bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 transition-all text-sm font-medium"
              >
                Reset Filter
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}