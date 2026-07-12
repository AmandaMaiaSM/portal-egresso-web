
import { useState, type FormEvent } from "react";
import { Outlet } from "react-router-dom";
import { KeyRound } from "lucide-react";
import axios from "axios";

import SideBarEmpresa from "../../components/SideBarEmpresas/Index";
import HeaderBusca from "../../components/HeaderdeBusca/Index";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../services/api";
import { useReveal } from "../../hooks/useReveal";
import "../../styles/Animations.css";

import "./Styles.css";
import "./PrimeiroAcesso.css";

export default function LayoutPortalEmpresa() {
  const [menuAberto, setMenuAberto] = useState(() => window.innerWidth > 768);
  const { usuario, atualizarUsuario } = useAuth();
  useReveal();

  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  const primeiroAcesso = usuario?.primeiro_acesso === true;

  async function handleAlterarSenha(e: FormEvent) {
    e.preventDefault();
    setErro("");

    if (novaSenha.length < 6) {
      setErro("A senha deve ter ao menos 6 caracteres.");
      return;
    }
    if (novaSenha !== confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    setSalvando(true);
    try {
      await api.put(`/users/me/senha`, { senha: novaSenha });
      atualizarUsuario({ ...usuario!, primeiro_acesso: false });
    } catch (err) {
      console.error("Falha ao definir senha (primeiro acesso):", err);
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.error ??
          `Falha na requisição (status ${err.response?.status ?? "sem resposta"}).`
        : "Erro ao alterar a senha. Tente novamente.";
      setErro(msg);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className={`app-container ${menuAberto ? "" : "layout-fechado"}`}>
      <SideBarEmpresa menuAberto={menuAberto} setMenuAberto={setMenuAberto} />

      {menuAberto && (
        <div className="sidebar-overlay" onClick={() => setMenuAberto(false)} />
      )}

      <div className="main-area-empresa-layout">
        <HeaderBusca menuAberto={menuAberto} setMenuAberto={setMenuAberto} />
        <main className="content-empresa-layout">
          <Outlet />
        </main>
      </div>

      {primeiroAcesso && (
        <div className="overlay-primeiro-acesso">
          <div className="modal-primeiro-acesso">
            <div className="modal-pa-icone">
              <KeyRound size={32} />
            </div>
            <h2>Bem-vindo! Defina sua senha</h2>
            <p>
              Este é o seu primeiro acesso. Por segurança, cadastre uma nova
              senha antes de continuar.
            </p>

            <form onSubmit={handleAlterarSenha} className="form-pa">
              <div className="campo-pa">
                <label>Nova senha</label>
                <input
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="campo-pa">
                <label>Confirmar nova senha</label>
                <input
                  type="password"
                  placeholder="Repita a nova senha"
                  value={confirmarSenha}
                  onChange={(e) => setConfirmarSenha(e.target.value)}
                  required
                />
              </div>

              {erro && <p className="erro-pa">{erro}</p>}

              <button
                type="submit"
                className="btn-pa-confirmar"
                disabled={salvando}
              >
                {salvando ? "Salvando..." : "Alterar Senha e Entrar"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
