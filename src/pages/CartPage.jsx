import { useContext } from "react";
import { CartContext } from "../contexts/CartContext";
import { useNavigate } from "react-router-dom";
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, BookOpen } from "lucide-react";

export default function CardCart() {
  const { cart, addQty, minQty, deleteBook, deleteAll } = useContext(CartContext);
  const navigate = useNavigate();

  const total = cart.reduce((sum, book) => sum + (book.price || 0) * book.qty, 0);

  return (
    <div className="flex-1 bg-amber-50 min-h-screen overflow-y-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">

        {/* Header */}
        <div className="bg-white rounded-2xl p-6 md:p-8 mb-6 border border-amber-200/50 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <ShoppingCart size={20} className="text-amber-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-amber-900">Keranjang</h1>
                <p className="text-amber-700/70 text-sm mt-0.5">{cart.length} buku dipilih</p>
              </div>
            </div>
            {cart.length > 0 && (
              <button
                onClick={deleteAll}
                className="flex items-center gap-1.5 px-3 py-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-all text-sm font-medium"
              >
                <Trash2 size={13} />
                Hapus Semua
              </button>
            )}
          </div>
        </div>

        {cart.length > 0 ? (
          <>
            {/* Cart Items */}
            <div className="bg-white rounded-2xl border border-amber-200/50 shadow-sm overflow-hidden mb-4">
              <div className="flex items-center gap-2 px-5 py-3 border-b border-amber-100">
                <span className="w-1 h-4 bg-amber-500 rounded-full"></span>
                <h2 className="text-amber-900 font-semibold text-sm">Daftar Buku</h2>
              </div>

              <ul className="divide-y divide-amber-100">
                {cart.map((book) => (
                  <li key={book.id} className="flex items-center gap-4 px-5 py-4">
                    {/* Cover */}
                    <img
                      src={book.image}
                      alt={book.title}
                      className="w-12 h-16 rounded-lg object-cover bg-amber-50 flex-shrink-0 border border-amber-100"
                    />

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-amber-900 text-sm font-semibold truncate">{book.title}</p>
                      <p className="text-amber-600/80 text-xs mt-0.5">{book.author || "Unknown"}</p>
                      <p className="text-amber-600 text-xs font-semibold mt-1">
                        {book.price
                          ? `Rp${Number(book.price).toLocaleString("id-ID")}`
                          : "Free"}
                      </p>
                    </div>

                    {/* Qty & Actions */}
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <button
                        onClick={() => deleteBook(book.id)}
                        className="text-red-400 hover:text-red-600 hover:bg-red-50 w-6 h-6 rounded-md flex items-center justify-center transition-all"
                      >
                        <Trash2 size={12} />
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => minQty(book.id)}
                          className="w-7 h-7 rounded-lg border border-amber-200 flex items-center justify-center text-amber-700 hover:bg-amber-50 hover:border-amber-400 transition-all disabled:opacity-40"
                          disabled={book.qty <= 1}
                        >
                          <Minus size={11} />
                        </button>
                        <span className="text-amber-900 font-bold text-sm w-5 text-center">
                          {book.qty}
                        </span>
                        <button
                          onClick={() => addQty(book.id)}
                          className="w-7 h-7 rounded-lg border border-amber-200 flex items-center justify-center text-amber-700 hover:bg-amber-50 hover:border-amber-400 transition-all"
                        >
                          <Plus size={11} />
                        </button>
                      </div>
                      <p className="text-amber-900 text-xs font-bold">
                        {book.price
                          ? `Rp${(Number(book.price) * book.qty).toLocaleString("id-ID")}`
                          : "Free"}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Summary */}
            <div className="bg-white rounded-2xl border border-amber-200/50 shadow-sm overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-3 border-b border-amber-100">
                <span className="w-1 h-4 bg-yellow-500 rounded-full"></span>
                <h2 className="text-amber-900 font-semibold text-sm">Ringkasan</h2>
              </div>
              <div className="px-5 py-4">
                <div className="flex justify-between text-sm text-amber-700 mb-2">
                  <span>Subtotal ({cart.length} buku)</span>
                  <span>Rp{total.toLocaleString("id-ID")}</span>
                </div>
                <div className="flex justify-between text-sm text-amber-700 mb-4">
                  <span>Ongkir</span>
                  <span className="text-green-600 font-medium">Gratis</span>
                </div>
                <div className="flex justify-between font-bold text-amber-900 text-base bg-amber-50 rounded-xl px-4 py-3 border border-amber-100 mb-4">
                  <span>Total</span>
                  <span>Rp{total.toLocaleString("id-ID")}</span>
                </div>
                <button
                  onClick={() => navigate("/checkout")}
                  className="w-full px-4 py-3 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-all text-sm font-medium flex items-center justify-center gap-2"
                >
                  Checkout
                </button>
              </div>
            </div>
          </>
        ) : (
          /* Empty State */
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-amber-200">
              <BookOpen size={26} className="text-amber-300" />
            </div>
            <h3 className="text-amber-900 font-semibold mb-1">Keranjang kosong</h3>
            <p className="text-amber-700/60 text-sm mb-4">Belum ada buku yang ditambahkan.</p>
            <button
              onClick={() => navigate("/collectionbook")}
              className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-all text-sm font-medium flex items-center gap-1.5 mx-auto"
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