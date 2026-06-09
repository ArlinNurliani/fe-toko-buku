import { redirect } from "react-router-dom"

export function auth() {
    const token = localStorage.getItem("access_token");

    if (!token) {
        return redirect("/cardcart");
    }

    return null;
}