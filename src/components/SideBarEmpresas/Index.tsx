import { useLocation, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import {
  Menu, LayoutDashboard, Briefcase, Users, BarChart2, Settings, LogOut,
} from "lucide-react";
import "./Styles.css";

interface SideBarEmpresaProps {
  menuAberto: boolean;
  setMenuAberto: (aberto: boolean) => void;
}

export default function SideBarEmpresa({ menuAberto, setMenuAberto }: SideBarEmpresaProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + "/")
      ? "nav-item active"
      : "nav-item";

  const fecharNoMobile = () => {
    if (window.innerWidth <= 768) setMenuAberto(false);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { to: "/painel-empresa/dashboard",             icon: <LayoutDashboard size={20} />, label: "Dashboard" },
    { to: "/painel-empresa/gestao-vagas",          icon: <Briefcase size={20} />,       label: "Minhas Vagas" },
    { to: "/painel-empresa/candidatos",            icon: <Users size={20} />,           label: "Processo Seletivo" },
    { to: "/painel-empresa/historico-relatorios",  icon: <BarChart2 size={20} />,       label: "Histórico e Relatórios" },
    { to: "/painel-empresa/configuracao-empresa",  icon: <Settings size={20} />,        label: "Configurações" },
  ];

  return (
    <aside className={`sidebar-aluno ${menuAberto ? "" : "fechada"}`}>
      <div className="sidebar-header">
        <button className="btn-toggle-menu" onClick={() => setMenuAberto(!menuAberto)}>
          <Menu size={22} />
        </button>
        {menuAberto && <h2>Portal Empresa</h2>}
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <Link key={item.to} to={item.to} className={isActive(item.to)} onClick={fecharNoMobile}>
            {item.icon}
            {menuAberto && <span>{item.label}</span>}
          </Link>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button onClick={handleLogout} className="nav-item botao-sair">
          <LogOut size={20} />
          {menuAberto && <span>Sair</span>}
        </button>
      </div>
    </aside>
  );
}
