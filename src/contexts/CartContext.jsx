import { createContext, useState } from "react";

export const CartContext = createContext();

export default function CartProvider({ children }) {
    const [cart, setCart] = useState([]);

    // ADD / UPDATE CART
    function updateCart(book, qty) {
        setCart((prev) => {
            const existing = prev.find((item) => item.id === book.id);

            // kalau sudah ada → update qty
            if (existing) {
                return prev.map((item) =>
                    item.id === book.id
                        ? { ...item, qty: item.qty + qty }
                        : item
                );
            }

            // kalau belum ada → tambah baru
            return [
                ...prev,
                {
                    id: book.id,
                    title: book.title,
                    image: book.image,
                    price: book.price,
                    qty: qty,
                },
            ];
        });
    }

    // TAMBAH QTY (+1)
    function addQty(id) {
        setCart((prev) =>
            prev.map((item) =>
                item.id === id
                    ? { ...item, qty: item.qty + 1 }
                    : item
            )
        );
    }

    // KURANGI QTY (-1)
    function minQty(id) {
        setCart((prev) =>
            prev.map((item) =>
                item.id === id && item.qty > 1
                    ? { ...item, qty: item.qty - 1 }
                    : item
            )
        );
    }

    // HAPUS 1 ITEM
    function deleteBook(id) {
        setCart((prev) => prev.filter((item) => item.id !== id));
    }

    // HAPUS SEMUA
    function deleteAll() {
        setCart([]);
    }

    return (
        <CartContext.Provider
            value={{ cart, updateCart, addQty, minQty, deleteBook, deleteAll }}
        >
            {children}
        </CartContext.Provider>
    );
}