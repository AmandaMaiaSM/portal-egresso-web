import { useState } from "react";
import { Outlet } from "react-router-dom";

import SideBarAluno from "../../components/SideBarAluno/Index";
import HeaderBUsca from "../../components/HeaderdeBusca/Index";
import { useReveal } from "../../hooks/useReveal";
import "../../styles/Animations.css";
import "./Styles.css";


export default function LayoutPortalAluno() {
    const [menuAberto, setMenuAberto] = useState(() => window.innerWidth > 768);
    useReveal();

    return (
        <div className={`containerLayoutPortalAluno ${menuAberto ? "" : "layout-fechado"}`}>
            <SideBarAluno
                 menuAberto={menuAberto}
                setMenuAberto={setMenuAberto}
            />

            {menuAberto && (
                <div className="sidebar-overlay" onClick={() => setMenuAberto(false)} />
            )}

            <div className="main-area">
                <HeaderBUsca menuAberto={menuAberto} setMenuAberto={setMenuAberto} />

                <main className="content">
                    <Outlet />
                </main>
            </div>

        </div>
    );
}