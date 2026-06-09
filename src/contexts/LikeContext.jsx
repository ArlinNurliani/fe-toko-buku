import { createContext, useContext, useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";

export const LikeContext = createContext();

export default function LikeProvider({ children }) {
  const { user } = useContext(AuthContext);

  // 🔥 load likes dari localStorage
  const [likes, setLikes] = useState(() => {
    const saved = localStorage.getItem("likes");
    return saved ? JSON.parse(saved) : [];
  });

  // 🔥 simpan setiap perubahan
  useEffect(() => {
    localStorage.setItem("likes", JSON.stringify(likes));
  }, [likes]);

  // 🔐 cek login
  const isAuthenticated = () => {
    return Boolean(user && localStorage.getItem("access_token"));
  };

  // ❤️ toggle like
  const toggleLike = (book) => {
    if (!isAuthenticated()) {
      alert("Kamu harus login dulu!");
      return;
    }

    if (!book || !book.id) return;

    setLikes((prev) => {
      const exists = prev.some((b) => b.id === book.id);

      return exists
        ? prev.filter((b) => b.id !== book.id)
        : [...prev, book];
    });
  };

  // 🔎 cek apakah sudah di-like
  const isLiked = (bookId) => {
    return likes.some((b) => b.id === bookId);
  };

  return (
    <LikeContext.Provider value={{ likes, toggleLike, isLiked }}>
      {children}
    </LikeContext.Provider>
  );
}

export function useLike() {
  return useContext(LikeContext);
}