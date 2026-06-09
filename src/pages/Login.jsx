import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { BookOpen, Eye, EyeOff, Loader2 } from "lucide-react";
import { AuthContext } from "../contexts/AuthContext";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const { checkLogin } = useContext(AuthContext);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error("Email atau password salah");

      const data = await res.json();

      const user = data.data.user;
      const token = data.data.token;

      // simpan ke storage
      localStorage.setItem("access_token", token);
      localStorage.setItem("user", JSON.stringify(user));

      // update context
      checkLogin();

      // redirect berdasarkan role
      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/");
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 bg-amber-50 min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-amber-200">
            <BookOpen size={26} className="text-amber-600" />
          </div>
          <h1 className="text-2xl font-bold text-amber-900">
            An <span className="text-amber-600">Book Store</span>
          </h1>
          <p className="text-amber-700/60 text-sm mt-1">Masuk ke akunmu</p>
        </div>

        {/* FORM */}
        <div className="bg-white rounded-2xl border border-amber-200/50 shadow-sm p-6">
          {error && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Email"
              required
              className="w-full px-4 py-2.5 bg-amber-50 border border-amber-200 rounded-xl text-sm"
            />

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Password"
                required
                className="w-full px-4 py-2.5 pr-10 bg-amber-50 border border-amber-200 rounded-xl text-sm"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-amber-500 text-white rounded-xl flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Masuk...
                </>
              ) : "Masuk"}
            </button>

          </form>
        </div>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-amber-200"></div>
          <span className="text-amber-400 text-xs">atau</span>
          <div className="flex-1 h-px bg-amber-200"></div>
        </div>

        <div className="bg-white rounded-2xl border border-amber-200/50 shadow-sm px-6 py-4 text-center">
          <p className="text-amber-700/70 text-sm">
            Belum punya akun?{" "}
            <Link to="/register" className="text-amber-600 hover:text-amber-700 font-semibold">
              Daftar sekarang
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}