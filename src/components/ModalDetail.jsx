import { X, Star, BookOpen, User, Building2, Tag, Package } from "lucide-react";

export default function ModalDetail({ openModal, handleClose, item }) {
  if (!openModal || !item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      style={{ paddingLeft: "72px" }} // offset sidebar
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 border border-amber-200/50 overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-amber-100 rounded-lg flex items-center justify-center">
              <BookOpen size={14} className="text-amber-600" />
            </div>
            <h2 className="text-amber-900 font-semibold text-sm">Detail Buku</h2>
          </div>
          <button
            onClick={handleClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-amber-400 hover:bg-amber-50 hover:text-amber-700 transition-all"
          >
            <X size={15} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto flex-1">

          {/* Cover + Info Utama */}
          <div className="flex gap-5 px-6 py-5 border-b border-amber-100">
            <img
              src={item.image}
              alt={item.title}
              className="w-28 h-36 rounded-xl object-cover bg-amber-50 flex-shrink-0 border border-amber-100 shadow-sm"
            />
            <div className="flex flex-col justify-center min-w-0 gap-2">
              <h3 className="text-amber-900 font-bold text-lg leading-snug">
                {item.title}
              </h3>
              <div className="flex items-center gap-1.5">
                <Star size={13} className="text-yellow-500 fill-yellow-500" />
                <span className="text-amber-700 text-sm font-medium">{item.rating || "4.0"}</span>
              </div>
              <p className="text-amber-600 text-xl font-bold">
                {item.price ? `Rp${Number(item.price).toLocaleString("id-ID")}` : "Free"}
              </p>
            </div>
          </div>

          {/* Info Grid */}
          <div className="px-6 py-4 border-b border-amber-100 grid grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                <User size={14} className="text-amber-500" />
              </div>
              <div>
                <p className="text-amber-700/60 text-xs">Penulis</p>
                <p className="text-amber-900 text-sm font-medium mt-0.5">{item.author || "-"}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                <Building2 size={14} className="text-amber-500" />
              </div>
              <div>
                <p className="text-amber-700/60 text-xs">Penerbit</p>
                <p className="text-amber-900 text-sm font-medium mt-0.5">{item.publisher || "-"}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                <Tag size={14} className="text-amber-500" />
              </div>
              <div>
                <p className="text-amber-700/60 text-xs">Kategori</p>
                <p className="text-amber-900 text-sm font-medium mt-0.5">{item.category?.name || "-"}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                <Package size={14} className="text-amber-500" />
              </div>
              <div>
                <p className="text-amber-700/60 text-xs">Stok</p>
                <p className="text-amber-900 text-sm font-medium mt-0.5">{item.stock ?? "-"} tersedia</p>
              </div>
            </div>
          </div>

          {/* Deskripsi */}
          {item.description && (
            <div className="px-6 py-4">
              <p className="text-amber-700/60 text-xs mb-2">Deskripsi</p>
              <p className="text-amber-900 text-sm leading-relaxed">
                {item.description}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-amber-100 flex-shrink-0">
          <button
            onClick={handleClose}
            className="w-full py-2.5 bg-amber-100 text-amber-700 rounded-xl hover:bg-amber-200 transition-all text-sm font-medium"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}