import { Outlet } from "react-router-dom";
import AdminSidebar from "../../pages/admin/AdminSidebar";
import AdminHeader from "./AdminHeader";


import "./AdminLayout.css";

function AdminLayout() {
  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-main">
        <AdminHeader />

        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;