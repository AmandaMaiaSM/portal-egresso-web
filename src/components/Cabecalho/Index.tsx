import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logoIema from "../../assets/logosjuntas4_2.png";
import "./styles.css";

const Cabecalho = () => {
  const location = useLocation();
  const rotaPublica = "/painel-publico";
  const [menuAberto, setMenuAberto] = useState(false);

  const formatarLink = (id: string) =>
    location.pathname === rotaPublica ? `#${id}` : `${rotaPublica}#${id}`;

  const fecharMenu = () => setMenuAberto(false);

  return (
    <div className="container-cabecalho">
      <header className="cabecalho-principal">
        <nav className="menu-superior">
          <div className="logo-container">
            <Link to={rotaPublica} onClick={fecharMenu}>
              <img src={logoIema} alt="Logo IEMA" className="logo-iema" />
            </Link>
          </div>

          {/* hambúrguer — só aparece no mobile */}
          <button
            className="btn-hamburger"
            onClick={() => setMenuAberto((v) => !v)}
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
          >
            {menuAberto ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* links — desktop sempre visível; mobile: depende do estado */}
          <div className={`links-navegacao${menuAberto ? " aberto" : ""}`}>
            <Link to={rotaPublica} onClick={fecharMenu}>Home</Link>
            <a href={formatarLink("noticias")} onClick={fecharMenu}>Notícias</a>
            <a href={formatarLink("parcerias")} onClick={fecharMenu}>Parceiros</a>
            <a href={formatarLink("depoimentos")} onClick={fecharMenu}>Depoimentos</a>
            <button
              className="botao-entrar-header"
              onClick={() => { fecharMenu(); window.location.href = "/login"; }}
            >
              Entre na plataforma
            </button>
          </div>
        </nav>
      </header>
    </div>
  );
};

export default Cabecalho;
