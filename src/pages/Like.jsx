import { useNavigate } from "react-router-dom";
import { Heart, BookOpen, ArrowRight, Trash2 } from "lucide-react";
import { useLike } from "../contexts/LikeContext";
import CardComp from "../components/Card";

export default function Likes() {
  const { likes, toggleLike } = useLike();
  const navigate = useNavigate();

  return (
    <div className="flex-1 bg-amber-50 min-h-screen overflow-y-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">

        {/* Header */}
        <div className="bg-white rounded-2xl p-6 md:p-8 mb-6 border border-amber-200/50 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Heart size={20} className="text-red-500 fill-red-500" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-amber-900">
                  Buku <span className="text-red-500">Favorit</span>
                </h1>
                <p className="text-amber-700/70 text-sm mt-0.5">
                  {likes.length} buku yang kamu sukai
                </p>
              </div>
            </div>

            {likes.length > 0 && (
              <button
                onClick={() => {
                  likes.forEach((b) => toggleLike(b));
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-all text-sm font-medium"
              >
                <Trash2 size={13} />
                Hapus Semua
              </button>
            )}
          </div>
        </div>

        {likes.length > 0 ? (
          <>
            {/* Section label */}
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-amber-900 font-semibold flex items-center gap-2">
                <span className="w-1 h-4 bg-red-400 rounded-full"></span>
                Daftar Favorit
              </h2>
              <span className="text-amber-600/70 text-xs">{likes.length} buku</span>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {likes.map((book) => (
                <CardComp key={book.id} book={book} />
              ))}
            </div>
          </>
        ) : (
          /* Empty state */
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-amber-200">
              <Heart size={26} className="text-red-300" />
            </div>
            <h3 className="text-amber-900 font-semibold mb-1">Belum ada favorit</h3>
            <p className="text-amber-700/60 text-sm mb-4">
              Klik like di buku yang kamu suka untuk menyimpannya di sini.
            </p>
            <button
              onClick={() => navigate("/collectionbook")}
              className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-all text-sm font-medium inline-flex items-center gap-1.5"
            >
              Jelajahi Buku
              <ArrowRight size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}