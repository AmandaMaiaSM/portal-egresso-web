import { useLocation, Link, useNavigate } from "react-router-dom";
import { useState, type ReactNode } from "react";
import { useAuth } from "../../contexts/AuthContext";
import {
  Menu, LayoutDashboard, Monitor, MessageSquare, Newspaper, Share2, Image as ImageIcon,
  Shield, Building2, Users, MapPin, PlusCircle, UserCheck,
  BookOpen, BookMarked, Settings, LogOut, ChevronDown, ChevronRight, GraduationCap, Zap, ClipboardList,
} from "lucide-react";
import "./Styles.css";

type MenuLink = {
  path: string;
  label: string;
  icon: ReactNode;
};

type MenuSection = {
  titulo: string;
  icon: ReactNode;
  itens: MenuLink[];
};

type MenuEntry = MenuLink | MenuSection;

type SideBarAdminProps = {
  menuAberto: boolean;
  setMenuAberto: (aberto: boolean) => void;
};

export default function SideBarAdmin({ menuAberto, setMenuAberto }: SideBarAdminProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [secaoAberta, setSecaoAberta] = useState<string | null>(null);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + "/")
      ? "nav-item active"
      : "nav-item";

  const handleSecaoClick = (titulo: string) => {
    if (!menuAberto) {
      setMenuAberto(true);
      setSecaoAberta(titulo);
    } else {
      setSecaoAberta(secaoAberta === titulo ? null : titulo);
    }
  };

  const fecharNoMobile = () => {
    if (window.innerWidth <= 768) setMenuAberto(false);
  };

  const menuAdmin: MenuEntry[] = [
    {
      path: "/painel-admin/dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard size={20} />,
    },
    {
      titulo: "Controle do Portal",
      icon: <Monitor size={20} />,
      itens: [
        { path: "/painel-admin/gestao-depoimentos", label: "Gestão de Depoimentos", icon: <MessageSquare size={17} /> },
        { path: "/painel-admin/central-noticias",   label: "Central de Notícias",   icon: <Newspaper size={17} /> },
         /**{ path: "/painel-admin/painel-conexoes",    label: "Painel de Conexões",    icon: <Share2 size={17} /> },*/
        { path: "/painel-admin/painel-slides",      label: "Config. de Slides",     icon: <ImageIcon size={17} /> },
      ],
    },
    {
      titulo: "Acessos e Usuários",
      icon: <Shield size={20} />,
      itens: [
        { path: "/painel-admin/gerenciamento-empresas",  label: "Gerenciar Empresas",    icon: <Building2 size={17} /> },
        { path: "/painel-admin/gestao-alunos",           label: "Gestão de Alunos",      icon: <Users size={17} /> },
        { path: "/painel-admin/candidaturas",            label: "Candidaturas",          icon: <ClipboardList size={17} /> },
        { path: "/painel-admin/pre-registro-alunos",     label: "Pré-Registro de Alunos", icon: <ClipboardList size={17} /> },
      ],
    },
    /** aplicação para ser  emplementada fase 2 
    {
      titulo: "Unidades IEMA",
      icon: <MapPin size={20} />,
      itens: [
        { path: "/painel-admin/cadastrar-unidades",  label: "Cadastrar Unidades",   icon: <PlusCircle size={17} /> },
        { path: "/painel-admin/diretores-unidades",  label: "Diretores e Unidades", icon: <UserCheck size={17} /> },
      ],
    },
    */
    {
      titulo: "Trilhas de Cursos",
      icon: <BookOpen size={20} />,
      itens: [
        { path: "/painel-admin/cadastrar-trilhas",          label: "Cadastrar Trilhas",   icon: <BookOpen size={17} /> },
        { path: "/painel-admin/trilhasAdmin-cadastradas",   label: "Trilhas Cadastradas", icon: <BookMarked size={17} /> },
      ],
    },
    {
      titulo: "Catálogo",
      icon: <GraduationCap size={20} />,
      itens: [
        { path: "/painel-admin/gerenciamento-cursos",      label: "Cursos Técnicos", icon: <GraduationCap size={17} /> },
        { path: "/painel-admin/gerenciamento-habilidades", label: "Habilidades",     icon: <Zap size={17} /> },
      ],
    },
    
    /**
     * apliacação pra serimplematada emoutrafae
    
    {
      titulo: "Configuração",
      icon: <Settings size={20} />,
      itens: [
        { path: "/painel-admin/configuracoes-portal", label: "Configurações", icon: <Settings size={17} /> },
      ],
    },
     */
  ];

  return (
    <aside className={`sidebar-admin ${menuAberto ? "" : "fechada"}`}>
      <div className="sidebar-header">
        <button className="btn-toggle-menu" onClick={() => setMenuAberto(!menuAberto)}>
          <Menu size={22} />
        </button>
        {menuAberto && <h2>Portal Admin</h2>}
      </div>

      <nav className="sidebar-nav">
        {menuAdmin.map((entry, index) => (
          <div key={index} className="menu-group">

            {"path" in entry && (
              <Link to={entry.path} className={isActive(entry.path)} onClick={fecharNoMobile}>
                {entry.icon}
                {menuAberto && <span>{entry.label}</span>}
              </Link>
            )}

            {"itens" in entry && (
              <>
                <button
                  className="titulo-secao"
                  onClick={() => handleSecaoClick(entry.titulo)}
                >
                  {entry.icon}
                  {menuAberto && (
                    <>
                      <span>{entry.titulo}</span>
                      {secaoAberta === entry.titulo
                        ? <ChevronDown size={13} className="seta-secao" />
                        : <ChevronRight size={13} className="seta-secao" />
                      }
                    </>
                  )}
                </button>

                {menuAberto && secaoAberta === entry.titulo && (
                  <div className="submenu">
                    {entry.itens.map((item) => (
                      <Link key={item.path} to={item.path} className={isActive(item.path)} onClick={fecharNoMobile}>
                        {item.icon}
                        <span>{item.label}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </>
            )}

          </div>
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
