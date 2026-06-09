import { useContext, useState } from "react";
import { ShoppingCart, X, Plus, Minus, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { CartContext } from "../contexts/CartContext";

export default function ModalCart({ openModal, handleClose, item }) {
  const [qty, setQty] = useState(1);
  const navigate = useNavigate();
  const { updateCart } = useContext(CartContext);

  function updateQty(type) {
    if (type === "-") {
      if (qty > 1) setQty((prev) => prev - 1);
    } else {
      setQty((prev) => prev + 1);
    }
  }

  function handleAddCart(book, qty) {
    updateCart(book, qty);
    handleClose();
  }

  if (!openModal || !item) return null;

  const total = item.price ? item.price * qty : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-sm border border-amber-200/50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-100">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-amber-100 rounded-lg flex items-center justify-center">
              <ShoppingCart size={14} className="text-amber-600" />
            </div>
            <h2 className="text-amber-900 font-semibold text-sm">Tambah Keranjang</h2>
          </div>
          <button
            onClick={handleClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-amber-400 hover:bg-amber-50 hover:text-amber-700 transition-all"
          >
            <X size={15} />
          </button>
        </div>

        {/* Book Info */}
        <div className="flex gap-4 px-5 py-4 border-b border-amber-100">
          <img
            src={item.image}
            alt={item.title}
            className="w-16 h-[86px] rounded-lg object-cover bg-amber-50 flex-shrink-0 border border-amber-100"
          />
          <div className="flex flex-col justify-center min-w-0">
            <h3 className="text-amber-900 font-semibold text-sm leading-snug line-clamp-2">
              {item.title}
            </h3>
            <p className="text-amber-600/80 text-xs mt-1">{item.author || "Unknown"}</p>
            <div className="flex items-center gap-1 mt-1.5">
              <Star size={10} className="text-yellow-500 fill-yellow-500" />
              <span className="text-amber-700 text-[11px] font-medium">{item.rating || "4.0"}</span>
            </div>
            <p className="text-amber-600 text-xs font-semibold mt-1">
              {item.price
                ? `Rp${Number(item.price).toLocaleString("id-ID")} / buku`
                : "Free"}
            </p>
          </div>
        </div>

        {/* Qty & Total */}
        <div className="px-5 py-4">
          <div className="flex items-center justify-between mb-4">
            <span className="text-amber-900 text-sm font-medium">Jumlah</span>
            <div className="flex items-center gap-3">
              <button
                onClick={() => updateQty("-")}
                disabled={qty <= 1}
                className="w-8 h-8 rounded-lg border border-amber-200 flex items-center justify-center text-amber-700 hover:bg-amber-50 hover:border-amber-400 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Minus size={13} />
              </button>
              <span className="text-amber-900 font-bold text-base w-6 text-center">{qty}</span>
              <button
                onClick={() => updateQty("+")}
                className="w-8 h-8 rounded-lg border border-amber-200 flex items-center justify-center text-amber-700 hover:bg-amber-50 hover:border-amber-400 transition-all"
              >
                <Plus size={13} />
              </button>
            </div>
          </div>

          {/* Total */}
          <div className="flex items-center justify-between bg-amber-50 rounded-xl px-4 py-3 mb-4 border border-amber-100">
            <span className="text-amber-700 text-sm">Total</span>
            <span className="text-amber-900 font-bold text-base">
              {total > 0 ? `Rp${total.toLocaleString("id-ID")}` : "Free"}
            </span>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={handleClose}
              className="flex-1 px-4 py-2.5 bg-amber-100 text-amber-700 rounded-xl hover:bg-amber-200 transition-all text-sm font-medium"
            >
              Batal
            </button>
            <button
              onClick={() => { handleAddCart(item, qty); navigate("/cardcart") }}
              className="flex-1 px-4 py-2.5 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-all text-sm font-medium flex items-center justify-center gap-2"
            >
              Tambah
              <ShoppingCart size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}