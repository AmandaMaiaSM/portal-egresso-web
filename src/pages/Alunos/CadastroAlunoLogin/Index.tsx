import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";

import logoIema from "../../../assets/logoIEMA02-2.png";
import api from "../../../services/api";
import CodigoVerificacaoModal from "../../../components/CodigoVerificacaoModal/Index";
import "./Styles.css";

interface CursoOption { id: number; nome: string; }

export default function CadastroAluno() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nome: "", email: "", telefone: "", senha: "", confirmarSenha: "",
    cpf: "", curso_id: "", cidade: "", biografia: "",
  });

  const senhasDivergem =
    formData.confirmarSenha.length > 0 && formData.senha !== formData.confirmarSenha;
  const [cursos, setCursos] = useState<CursoOption[]>([]);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  // verificação de e-mail por código
  const [modalAberto, setModalAberto] = useState(false);
  const [verificando, setVerificando] = useState(false);
  const [erroModal, setErroModal] = useState("");

  useEffect(() => {
    api.get<CursoOption[]>("/cursos").then(({ data }) => setCursos(data)).catch(() => {});
  }, []);

  const handleChange = (evento: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { id, value } = evento.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleCadastro = async (evento: React.FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    setErro("");
    if (formData.senha !== formData.confirmarSenha) {
      setErro("As senhas não coincidem");
      return;
    }
    setCarregando(true);
    try {
      const { data } = await api.post("/users", {
        nome: formData.nome,
        email: formData.email,
        senha: formData.senha,
        tipo: "aluno",
        curso_id: formData.curso_id ? Number(formData.curso_id) : null,
        cpf: formData.cpf.replace(/\D/g, ""),
        telefone: formData.telefone,
        endereco: formData.cidade,
      });

      // aluno auto-cadastrado precisa confirmar o e-mail por código
      if (data?.email_verificado === false) {
        setErroModal("");
        setModalAberto(true);
      } else {
        navigate("/loginAlunoIEMA");
      }
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Não foi possível concluir o cadastro.";
      setErro(msg);
    } finally {
      setCarregando(false);
    }
  };

  const handleVerificarCodigo = async (codigo: string) => {
    setVerificando(true);
    setErroModal("");
    try {
      await api.post("/auth/verificar-cadastro", { email: formData.email, codigo });
      navigate("/loginAlunoIEMA");
    } catch (e: unknown) {
      setErroModal(
        (e as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Código inválido ou expirado."
      );
    } finally {
      setVerificando(false);
    }
  };

  const handleReenviarCodigo = async () => {
    try {
      await api.post("/auth/reenviar-codigo", { email: formData.email, finalidade: "cadastro" });
    } catch {
      // silencioso: resposta é genérica de qualquer forma
    }
  };

  return (
    <div className="layout-cadastro-login">

      <div className="container-cadastro-login">

        {/* Lado visual */}
        <div className="painel-visual-cadastro-login">
          <img src={logoIema} alt="Logo IEMA" />
          <h2>Bem-vindo!</h2>
          <p>Crie sua conta para acessar a plataforma.</p>
        </div>

        {/* Formulário */}
        <div className="painel-formulario-cadastro-login">

          <form onSubmit={handleCadastro} className="form-cadastroLogin">

            <h1>Criar Conta</h1>

            {/* Dados pessoais */}
            <fieldset className="grupo-form-cadastroLogin">
              <legend>Dados Pessoais</legend>

              <input
                type="text"
                id="nome"
                placeholder="Nome completo"
                onChange={handleChange}
                required
              />

              <input
                type="email"
                id="email"
                placeholder="E-mail"
                onChange={handleChange}
                required
              />

              <input
                type="text"
                id="cpf"
                placeholder="CPF (somente números)"
                maxLength={14}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                id="telefone"
                placeholder="Telefone"
                onChange={handleChange}
                required
              />

              <input
                type="password"
                id="senha"
                placeholder="Senha"
                className={senhasDivergem ? "input-erro" : undefined}
                minLength={6}
                onChange={handleChange}
                required
              />

              <input
                type="password"
                id="confirmarSenha"
                placeholder="Confirme sua senha"
                className={senhasDivergem ? "input-erro" : undefined}
                minLength={6}
                onChange={handleChange}
                required
              />

              {senhasDivergem && (
                <p className="mensagem-erro erro-inline-senha" role="alert">
                  <AlertCircle size={16} aria-hidden="true" />
                  As senhas não coincidem
                </p>
              )}
            </fieldset>

            {/* Acadêmico */}
            <fieldset className="grupo-form-cadastroLogin">
              <legend>Dados Acadêmicos</legend>

              <select id="curso_id" value={formData.curso_id} onChange={handleChange}>
                <option value="">Selecione seu curso técnico (opcional)</option>
                {cursos.map((c) => (
                  <option key={c.id} value={c.id}>{c.nome}</option>
                ))}
              </select>

              <input
                type="text"
                id="cidade"
                placeholder="Cidade / Endereço"
                onChange={handleChange}
                required
              />
            </fieldset>

            {/* Bio */}
            <textarea
              id="biografia"
              placeholder="Fale sobre você..."
              onChange={handleChange}
            />

            {erro && <p className="mensagem-erro">{erro}</p>}

            <button type="submit" className="btn-primario" disabled={carregando || senhasDivergem}>
              {carregando ? "Enviando..." : "Finalizar Cadastro"}
            </button>

            <div className="link-cadastroLogin">
              Já possui conta?{" "}
              <span onClick={() => navigate("/loginAlunoIEMA")}>
                Entrar
              </span>
            </div>

          </form>

        </div>
      </div>

      {modalAberto && (
        <CodigoVerificacaoModal
          titulo="Confirme seu e-mail"
          email={formData.email}
          carregando={verificando}
          erro={erroModal}
          onConfirmar={(codigo) => handleVerificarCodigo(codigo)}
          onReenviar={handleReenviarCodigo}
          onFechar={() => setModalAberto(false)}
        />
      )}
    </div>
  );
}
