import { useLocation, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import {
  Menu, User, Briefcase, ClipboardList, GraduationCap, Settings, LogOut, MessageSquare,
} from "lucide-react";
import "./Styles.css";

export default function SideBarAluno({
  menuAberto,
  setMenuAberto,
}: {
  menuAberto: boolean;
  setMenuAberto: (aberto: boolean) => void;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + "/")
      ? "nav-item active"
      : "nav-item";

  const fecharNoMobile = () => {
    if (window.innerWidth <= 768) setMenuAberto(false);
  };

  const navItems = [
    { to: "/painel-aluno/perfil",               icon: <User size={20} />,         label: "Perfil" },
    { to: "/painel-aluno/vagas-compativeis",     icon: <Briefcase size={20} />,    label: "Vagas Compatíveis" },
    { to: "/painel-aluno/minhas-candidaturas",   icon: <ClipboardList size={20} />, label: "Minhas Candidaturas" },
    { to: "/painel-aluno/trilhas",               icon: <GraduationCap size={20} />, label: "Trilhas de Cursos" },
    { to: "/painel-aluno/meus-depoimentos",      icon: <MessageSquare size={20} />, label: "Meus Depoimentos" },
    { to: "/painel-aluno/configuracoes",         icon: <Settings size={20} />,     label: "Configurações" },
  ];

  return (
    <aside className={`sidebar-aluno ${menuAberto ? "" : "fechada"}`}>
      <div className="sidebar-header">
        <button className="btn-toggle-menu" onClick={() => setMenuAberto(!menuAberto)}>
          <Menu size={22} />
        </button>
        {menuAberto && <h2>Portal Aluno</h2>}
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
