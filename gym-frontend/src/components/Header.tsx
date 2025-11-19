import React from "react";
import { useAuth } from "../context/AuthContext";
import { Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Header() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="flex justify-between items-center mb-6 p-3 shadow">
      <h1 className="text-2xl font-bold ">Dashboard</h1>
      <div className="flex items-center">
        <button
          onClick={() => navigate("/notifications")}
          className="relative p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors mr-3"
        >
          <Bell size={24} />
          {/* Vous pouvez ajouter un badge pour les notifications non lues */}
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            3
          </span>
        </button>
        <button
          onClick={logout}
          className="btn bg-red-500 text-white px-3 py-1 rounded"
        >
          Déconnxion
        </button>
      </div>
    </header>
  );
}
