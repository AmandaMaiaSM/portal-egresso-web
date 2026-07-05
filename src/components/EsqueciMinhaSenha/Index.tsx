import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Styles.css";
import logoIema from "../../assets/logoIEMA02-2.png";
import api from "../../services/api";
import CodigoVerificacaoModal from "../CodigoVerificacaoModal/Index";

export default function EsqueciMinhaSenha() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [mensagem, setMensagem] = useState("");

  // modal para digitar o código + nova senha
  const [modalAberto, setModalAberto] = useState(false);
  const [redefinindo, setRedefinindo] = useState(false);
  const [erroModal, setErroModal] = useState("");

  const handleSubmit = async (evento: React.FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    setMensagem("");

    // resposta é sempre genérica (não revela se o e-mail existe). Abrimos o
    // modal em seguida — se o e-mail não existir, a validação do código falha
    // de forma genérica.
    try {
      await api.post("/auth/esqueci-senha", { email });
    } catch {
      // ignorado de propósito
    }
    setErroModal("");
    setModalAberto(true);
  };

  const handleRedefinir = async (codigo: string, novaSenha?: string) => {
    setRedefinindo(true);
    setErroModal("");
    try {
      await api.post("/auth/redefinir-senha", { email, codigo, senha: novaSenha });
      setModalAberto(false);
      setMensagem("Senha redefinida com sucesso! Redirecionando para o login...");
      setTimeout(() => navigate("/loginAlunoIEMA"), 2500);
    } catch (e: unknown) {
      setErroModal(
        (e as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Código inválido ou expirado."
      );
    } finally {
      setRedefinindo(false);
    }
  };

  const handleReenviar = async () => {
    try {
      await api.post("/auth/reenviar-codigo", { email, finalidade: "reset_senha" });
    } catch {
      // silencioso
    }
  };

  return (
    <div className="layout-recuperar">

      <div className="container-recuperar">

        {/* Lado visual */}
        <div className="painel-visual-recuperar">
          <img src={logoIema} alt="Logo IEMA" />
          <h2>Recuperação de Senha</h2>
          <p>Informe seu e-mail para redefinir sua senha.</p>
        </div>

        {/* Formulário */}
        <div className="painel-formulario-recuperar">

          <form onSubmit={handleSubmit} className="form-recuperar">

            <h1>Esqueceu sua senha?</h1>

            <input
              type="email"
              placeholder="Digite seu e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <button type="submit" className="btn-primario">
              Enviar email de recuperação
            </button>

            {mensagem && (
              <span className="mensagem-sucesso">
                {mensagem}
              </span>
            )}

            <div className="link-voltar">
              <span onClick={() => navigate("/loginAlunoIEMA")}>
                Voltar para login
              </span>
            </div>

          </form>

        </div>
      </div>

      {modalAberto && (
        <CodigoVerificacaoModal
          titulo="Redefinir senha"
          email={email}
          comSenha
          carregando={redefinindo}
          erro={erroModal}
          onConfirmar={(codigo, novaSenha) => handleRedefinir(codigo, novaSenha)}
          onReenviar={handleReenviar}
          onFechar={() => setModalAberto(false)}
        />
      )}
    </div>
  );
}