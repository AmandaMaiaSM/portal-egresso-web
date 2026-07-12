import { Menu } from "lucide-react";
import logoIEMA from "../../assets/logosjuntas4_2.png";
import NotificacaoSino from "../NotificacaoSino/Index";
import "./Styles.css";

interface HeaderProps {
  menuAberto?: boolean;
  setMenuAberto?: (v: boolean) => void;
}

export default function HeaderAluno({ menuAberto, setMenuAberto }: HeaderProps) {
  return (
    <header className="header-aluno">
      <div className="header-left">
        {setMenuAberto && (
          <button
            className="btn-hamburger-header"
            onClick={() => setMenuAberto(!menuAberto)}
            aria-label="Alternar menu"
          >
            <Menu size={22} />
          </button>
        )}
        <img src={logoIEMA} alt="Logo IEMA" className="logo-header" />
      </div>

      <div className="header-right">
        <NotificacaoSino />
      </div>
    </header>
  );
}