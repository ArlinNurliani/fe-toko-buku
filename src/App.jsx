import "./App.css";
import { Routes, Route, Outlet, Navigate, useNavigate } from "react-router-dom";
import { useState, useContext } from "react";
import { AuthContext } from "./contexts/AuthContext";
import SidebarComp from "./components/Sidebar";
import Home from "./pages/Home";
import Collection from "./pages/Collection";
import CardCart from "./pages/CartPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Categories from "./pages/Categories";
import Likes from "./pages/Like";
import AdminSidebar from "./components/AdminSidebar";
import AdminDashboard from "./pages/AdminDashboard";
import AdminBooks from "./pages/AdminBooks";
import AdminUsers from "./pages/AdminUser";
import AdminTransactions from "./pages/AdminTransactions";
import Checkout from "./pages/Checkout";

function UserLayout() {
  return (
    <div className="flex h-screen overflow-hidden">
      <SidebarComp />
      <div className="flex-1 overflow-y-auto">
        <Outlet />
      </div>
    </div>
  );
}

function AdminLayout() {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!user || user.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    logout();
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <AdminSidebar user={user} onLogout={handleLogout} />

      <div className="flex-1 overflow-y-auto bg-amber-50">
        <Outlet />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* ADMIN ROUTES */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="books" element={<AdminBooks />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="transactions" element={<AdminTransactions />} />
      </Route>

      {/* USER ROUTES */}
      <Route element={<UserLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/collectionbook" element={<Collection />} />
        <Route path="/cardcart" element={<CardCart />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/likes" element={<Likes />} />
        <Route path="/checkout" element={<Checkout />}></Route>
      </Route>  

      {/* fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}