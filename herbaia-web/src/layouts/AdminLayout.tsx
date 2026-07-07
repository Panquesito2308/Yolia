import type { ReactNode } from "react";
import AdminSidebar from "../components/admin/AdminSidebar";
import "../styles/admin.css";

interface Props {
  children: ReactNode;
}

export default function AdminLayout({ children }: Props) {
  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-content">
        {children}
      </main>
    </div>
  );
}