import {
    HiHome,
    HiBookOpen,
    HiCollection,
    HiHeart,
    HiShoppingCart,
    HiUser,
    HiCog,
    HiLogin,
    HiLogout,
    HiChevronLeft,
    HiChevronRight,
} from "react-icons/hi";
import { useState, useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import imgLogo from "../assets/icon.png";
import { AuthContext } from "../contexts/AuthContext";

export default function SidebarComp({ cartCount = 0, favCount = 0 }) {
    const [collapsed, setCollapsed] = useState(false);
    const location = useLocation();
    const { isLogin, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate("/login");
    }

    const menuGroups = [
        {
            title: "Menu",
            items: [
                { path: "/", name: "Home", icon: HiHome },
                { path: "/collectionbook", name: "Collections", icon: HiBookOpen },
                { path: "/categories", name: "Categories", icon: HiCollection },
            ],
        },
        {
            title: "My Collection",
            items: [
                { path: "/likes", name: "Favorites", icon: HiHeart, badge: favCount },
                { path: "/cardcart", name: "Cart", icon: HiShoppingCart, badge: cartCount },
            ],
        },
        {
            title: "Akun",
            items: [
                { path: "/profile", name: "Profile", icon: HiUser },
            ],
        },
    ];

    return (
        <>
            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #fbbf24; border-radius: 20px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #f59e0b; }
            `}</style>

            <aside
                className={`${collapsed ? "w-20" : "w-64"} h-screen bg-gradient-to-b from-amber-50 to-orange-50 border-r border-amber-200/50 flex flex-col transition-all duration-300 shadow-xl overflow-hidden`}
            >
                {/* Logo */}
                <div className="flex-shrink-0 p-4 border-b border-amber-200/50">
                    <div className={`flex items-center ${collapsed ? "justify-center" : "gap-3"}`}>
                        <div className="relative flex-shrink-0">
                            <img
                                src={imgLogo}
                                alt="Logo"
                                className="w-10 h-10 rounded-4xl object-cover shadow-md ring-2 ring-amber-300/70"
                            />
                        </div>
                        {!collapsed && (
                            <div className="min-w-0">
                                <h1 className="text-sm font-bold text-amber-900 truncate">An Book Store</h1>
                                <p className="text-xs text-amber-500 font-semibold tracking-wider">Online Store</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-3 py-4 space-y-5">
                    {menuGroups.map((group) => (
                        <div key={group.title}>
                            {!collapsed && (
                                <h3 className="px-2 mb-2 text-xs font-semibold uppercase tracking-wider text-amber-700/50">
                                    {group.title}
                                </h3>
                            )}
                            <div className="space-y-1">
                                {group.items.map((item) => {
                                    const Icon = item.icon;
                                    const isActive = location.pathname === item.path;

                                    return (
                                        <Link
                                            key={item.path}
                                            to={item.path}
                                            className={`
                                                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200
                                                ${collapsed ? "justify-center" : ""}
                                                ${isActive
                                                    ? "bg-amber-100 text-amber-900 font-semibold shadow-sm"
                                                    : "text-gray-600 hover:bg-amber-100/50 hover:text-amber-900"
                                                }
                                            `}
                                        >
                                            <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-amber-900" : "text-amber-700"}`} />
                                            {!collapsed && (
                                                <>
                                                    <span className="flex-1 truncate">{item.name}</span>
                                                    {(item.badge ?? 0) > 0 && (
                                                        <span className="bg-amber-400 text-amber-900 text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0">
                                                            {item.badge}
                                                        </span>
                                                    )}
                                                </>
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* Bottom */}
                <div className="flex-shrink-0 border-t border-amber-200/50 p-3 space-y-2">
                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs text-amber-700/60 hover:bg-amber-100/70 hover:text-amber-900 transition-all duration-200"
                    >
                        {collapsed ? (
                            <HiChevronRight size={16} />
                        ) : (
                            <>
                                <HiChevronLeft size={16} />
                                <span>Perkecil Menu</span>
                            </>
                        )}
                    </button>

                    {/* ✅ Pakai isLogin dari context */}
                    {isLogin ? (
                        <button
                            onClick={handleLogout}
                            className={`
                                w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
                                text-red-500/80 hover:bg-red-50 hover:text-red-700 transition-all duration-200
                                ${collapsed ? "justify-center" : ""}
                            `}
                        >
                            <HiLogout size={18} />
                            {!collapsed && <span className="font-medium">Keluar</span>}
                        </button>
                    ) : (
                        <Link
                            to="/login"
                            className={`
                                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
                                text-amber-700/70 hover:bg-amber-100/70 hover:text-amber-900 transition-all duration-200
                                ${collapsed ? "justify-center" : ""}
                            `}
                        >
                            <HiLogin size={18} />
                            {!collapsed && <span className="font-medium">Login</span>}
                        </Link>
                    )}
                </div>
            </aside>
        </>
    );
}