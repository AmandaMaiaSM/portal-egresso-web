import { useState } from "react";
import { Outlet } from "react-router-dom";
import SideBarAdmin from "../../components/SediBarAdmin/Index";
import HeaderBusca from "../../components/HeaderdeBusca/Index";
import { useReveal } from "../../hooks/useReveal";
import "../../styles/Animations.css";
import "./Styles.css";

export default function LayoutAdmin() {
  const [menuAberto, setMenuAberto] = useState(() => window.innerWidth > 768);
  useReveal();

  return (
    <div className={`containerLayoutAdmin ${menuAberto ? "" : "layout-fechado"}`}>
      <SideBarAdmin
        menuAberto={menuAberto}
        setMenuAberto={setMenuAberto}
      />

      {menuAberto && (
        <div className="sidebar-overlay" onClick={() => setMenuAberto(false)} />
      )}

      <div className="main-area-admin">
        <HeaderBusca menuAberto={menuAberto} setMenuAberto={setMenuAberto} />

        <main className="content-admin">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
