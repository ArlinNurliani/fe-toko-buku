import { Link, useNavigate } from "react-router-dom";
import { Eye, Heart, ShoppingCart, Star } from "lucide-react";
import { useState, useContext } from "react";
import ModalCart from "./ModalCart";
import ModalDetail from "./ModalDetail";
import { AuthContext } from "../contexts/AuthContext";
import { useLike } from "../contexts/LikeContext";

export default function CardComp({ book }) {
  const [openCart, setOpenCart] = useState(false);
  const [openDetail, setOpenDetail] = useState(false);
  const { isLogin } = useContext(AuthContext);
  const { toggleLike, isLiked } = useLike();
  const navigate = useNavigate();

  const handleCartClick = (e) => {
    e.preventDefault();
    if (!isLogin) { navigate("/login"); return; }
    setOpenCart(true);
  };

  const handleLikeClick = (e) => {
    e.preventDefault();
    if (!isLogin) { navigate("/login"); return; }
    toggleLike(book);
  };

  const handleDetailClick = (e) => {
    e.preventDefault();
    setOpenDetail(true);
  };

  const liked = isLiked(book.id);

  return (
    <>
      <Link
        to={`/books/${book.id}`}
        className="group bg-white rounded-xl p-3 border border-amber-200/50 hover:border-amber-400/50 transition-all shadow-sm hover:shadow-md"
      >
        <div className="relative overflow-hidden rounded-lg mb-3 aspect-[3/4] bg-amber-100">
          <img
            src={book.image}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-200 flex items-end justify-center pb-2 opacity-0 group-hover:opacity-100">
            <div className="flex gap-1.5">
              <div
                onClick={handleDetailClick}
                className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-amber-50 transition-all cursor-pointer"
              >
                <Eye size={14} className="text-amber-700" />
              </div>
              <div
                onClick={handleLikeClick}
                className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-red-50 transition-all cursor-pointer"
              >
                <Heart
                  size={14}
                  className={liked ? "text-red-500 fill-red-500" : "text-red-400"}
                />
              </div>
              <div
                onClick={handleCartClick}
                className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center shadow-md hover:bg-amber-600 transition-all cursor-pointer"
              >
                <ShoppingCart size={14} className="text-white" />
              </div>
            </div>
          </div>

          {liked && (
            <div className="absolute top-2 right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center shadow">
              <Heart size={11} className="text-white fill-white" />
            </div>
          )}
        </div>

        <div className="flex flex-col flex-1">
          <h3 className="text-amber-900 text-xs font-semibold truncate">{book.title}</h3>
          <p className="text-amber-600/80 text-[11px] truncate">{book.author || "Unknown"}</p>
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-amber-100">
            <div className="flex items-center gap-0.5">
              <Star size={10} className="text-yellow-500 fill-yellow-500" />
              <span className="text-amber-700 text-[10px] font-medium">{book.rating || "4.0"}</span>
            </div>
            <span className="text-amber-900 text-xs font-bold">
              {book.price ? `Rp${Number(book.price).toLocaleString("id-ID")}` : "Free"}
            </span>
          </div>
        </div>
      </Link>

      <ModalCart
        openModal={openCart}
        handleClose={() => setOpenCart(false)}
        item={book}
      />

      <ModalDetail
        openModal={openDetail}
        handleClose={() => setOpenDetail(false)}
        item={book}
      />
    </>
  );
}