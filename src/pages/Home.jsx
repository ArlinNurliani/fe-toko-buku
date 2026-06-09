import {
  BookOpen,
  Star,
  ArrowRight,
  Heart,
  ShoppingCart,
  ChevronRight,
  Clock,
  Sparkles,
  Loader2,
  Eye,
} from "lucide-react";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import CardComp from "../components/Card";

export default function Home() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const BASE_URL = "http://localhost:3000";

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("http://localhost:3000/books");

      if (!res.ok) throw new Error("Gagal memuat data");

      const data = await res.json();

      console.log("DATA API:", data);
      console.log("BOOKS:", data.data);

      setBooks(data.data || data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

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

  const featuredBooks = books.slice(0, 4);
  const bestSellers = [...books].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 4);
  const newReleases = [...books].slice(-4).reverse();
  // handleopen
  const handleOpen = (book) => {
    console.log("Klik", book);
  }

  return (
    <div className="flex-1 bg-amber-50 min-h-screen overflow-y-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">

        {/* Hero */}
        <div className="bg-white rounded-2xl p-6 md:p-8 mb-6 border border-amber-200/50 shadow-sm">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Sparkles size={20} className="text-amber-600" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-amber-900">
                  Welcome to <span className="text-amber-600">An Book Store</span>
                </h1>
                <p className="text-amber-700/70 text-sm mt-0.5">
                  Temukan buku favoritmu dari berbagai koleksi yang tersedia.
                </p>
              </div>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <Link to="/collectionbook"
                className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-all text-sm font-medium flex items-center gap-1.5"
              >
                Jelajahi
                <ArrowRight size={14} />
              </Link>
              <Link
                to="/categories"
                className="px-4 py-2 bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 transition-all text-sm font-medium"
              >
                Kategori
              </Link>
            </div>
          </div>
        </div>

        {/* Featured Books */}
        {featuredBooks.length > 0 && (
          <section className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-amber-900 font-semibold flex items-center gap-2">
                <span className="w-1 h-4 bg-amber-500 rounded-full"></span>
                Buku Yang Tersedia
              </h2>
              <Link to="/collectionbook" className="text-amber-600 hover:text-amber-700 text-xs flex items-center gap-1 font-medium">
                Lihat Semua <ChevronRight size={13} />
              </Link>
            </div>

            <div className="grid grid-col-2 md:grid-cols-4 gap-3">
              {featuredBooks.map((book) => (
                <CardComp key={book.id} book={book} />
              ))}
            </div>
          </section>
        )}

        {/* Best Sellers & New Releases */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Best Sellers */}
          {bestSellers.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-amber-900 font-semibold flex items-center gap-2">
                  <span className="w-1 h-4 bg-yellow-500 rounded-full"></span>
                  Best Sellers
                </h2>
                <Link to="/bestsellers" className="text-amber-600 hover:text-amber-700 text-xs flex items-center gap-1 font-medium">
                  Semua <ChevronRight size={13} />
                </Link>
              </div>

              <div className="bg-white rounded-xl border border-amber-200/50 shadow-sm divide-y divide-amber-100">
                {bestSellers.map((book, index) => (
                  <Link
                    key={book.id}
                    to={`/books/${book.id}`}
                    className="flex items-center gap-3 p-3 hover:bg-amber-50/50 transition-all group"
                  >
                    <span className={`text-sm font-bold w-6 text-center flex-shrink-0 ${index === 0 ? "text-yellow-500" :
                      index === 1 ? "text-gray-400" :
                        index === 2 ? "text-amber-600" :
                          "text-amber-300"
                      }`}>
                      {index + 1}
                    </span>
                    <img
                      src={book.image}
                      alt={book.title}
                      className="w-9 h-12 rounded object-cover flex-shrink-0 bg-amber-50"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-amber-900 text-xs font-semibold truncate">{book.title}</h4>
                      <p className="text-amber-600/80 text-[11px]">{book.author || "Unknown"}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Star size={9} className="text-yellow-500 fill-yellow-500" />
                        <span className="text-amber-700 text-[10px]">{book.rating || "0"}</span>
                      </div>
                    </div>
                    <span className="text-amber-900 text-xs font-bold flex-shrink-0">
                      {book.price ? `Rp${book.price}` : "Free"}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* New Releases */}
          {newReleases.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-amber-900 font-semibold flex items-center gap-2">
                  <span className="w-1 h-4 bg-purple-500 rounded-full"></span>
                  Baru Datang
                </h2>
                <Link to="/new-releases" className="text-amber-600 hover:text-amber-700 text-xs flex items-center gap-1 font-medium">
                  Semua <ChevronRight size={13} />
                </Link>
              </div>

              <div className="bg-white rounded-xl border border-amber-200/50 shadow-sm divide-y divide-amber-100">
                {newReleases.map((book) => (
                  <Link
                    key={book.id}
                    to={`/books/${book.id}`}
                    className="flex items-center gap-3 p-3 hover:bg-purple-50/30 transition-all group"
                  >
                    <div className="relative flex-shrink-0">
                      <img
                        src={book.image}
                        alt={book.title}
                        className="w-9 h-12 rounded object-cover bg-purple-50"
                      />
                      <span className="absolute -top-1 -right-1 bg-purple-500 text-white text-[8px] px-1.5 py-0.5 rounded-full font-bold">
                        NEW
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-amber-900 text-xs font-semibold truncate">{book.title}</h4>
                      <p className="text-amber-600/80 text-[11px]">{book.author || "Unknown"}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Clock size={9} className="text-purple-400" />
                        <span className="text-purple-500 text-[10px]">Baru Ditambahkan</span>
                      </div>
                    </div>
                    <span className="text-amber-900 text-xs font-bold flex-shrink-0">
                      {book.price ? `Rp${book.price}` : "Free"}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Empty State */}
        {books.length === 0 && (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-amber-200">
              <BookOpen size={26} className="text-amber-300" />
            </div>
            <h3 className="text-amber-900 font-semibold mb-1">Belum ada buku</h3>
            <p className="text-amber-700/60 text-sm">Buku akan muncul setelah ditambahkan.</p>
          </div>
        )}
      </div>
    </div>
  );
}