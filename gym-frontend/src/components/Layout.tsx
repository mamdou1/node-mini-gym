import React from "react";
import Header from "./Header";
import Sidebar from "./SIdebar";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Sidebar en position fixe ou relative */}
      <Sidebar />

      {/* Conteneur pour Header + Content */}
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-6 bg-gray-50 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
