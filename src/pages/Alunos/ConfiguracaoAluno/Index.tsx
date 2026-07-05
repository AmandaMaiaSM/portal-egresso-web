import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import api from "../../../services/api";
import CodigoVerificacaoModal from "../../../components/CodigoVerificacaoModal/Index";
import "./Styles.css";

interface CursoOption { id: number; nome: string; }

export default function Configuracoes() {
  const { usuario, logout, atualizarUsuario } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState(usuario?.email || "");
  const [senhas, setSenhas] = useState({ nova: "", confirmar: "" });
  const [mensagem, setMensagem] = useState<{ texto: string; tipo: "sucesso" | "erro" } | null>(null);
  const [salvandoAcesso, setSalvandoAcesso] = useState(false);
  const [salvandoSenha, setSalvandoSenha] = useState(false);

  // modal de código para troca de e-mail / senha
  const [modalTipo, setModalTipo] = useState<null | "email" | "senha">(null);
  const [modalCarregando, setModalCarregando] = useState(false);
  const [modalErro, setModalErro] = useState("");

  const [cursos, setCursos] = useState<CursoOption[]>([]);
  const [cursoId, setCursoId] = useState<string>("");
  const [salvandoCurso, setSalvandoCurso] = useState(false);

  useEffect(() => {
    api.get<CursoOption[]>("/cursos").then(({ data }) => setCursos(data)).catch(() => {});
    if (usuario) {
      api.get<{ curso_id?: number | null }>(`/users/${usuario.id}`)
        .then(({ data }) => setCursoId(data.curso_id ? String(data.curso_id) : ""))
        .catch(() => {});
    }
  }, [usuario]);

  const handleSalvarCurso = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuario) return;
    setSalvandoCurso(true);
    try {
      await api.put(`/users/${usuario.id}`, { curso_id: cursoId ? Number(cursoId) : null });
      exibirMsg("Curso atualizado com sucesso.", "sucesso");
    } catch (err: any) {
      exibirMsg(err.response?.data?.error || "Erro ao atualizar curso.", "erro");
    } finally {
      setSalvandoCurso(false);
    }
  };

  const exibirMsg = (texto: string, tipo: "sucesso" | "erro") => {
    setMensagem({ texto, tipo });
    setTimeout(() => setMensagem(null), 4000);
  };

  // troca de e-mail: envia código para o NOVO e-mail e abre o modal
  const handleSalvarAcesso = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuario) return;
    if (email === usuario.email) {
      exibirMsg("Este já é o seu e-mail atual.", "erro");
      return;
    }
    setSalvandoAcesso(true);
    try {
      await api.post("/auth/solicitar-troca-email", { novo_email: email });
      setModalErro("");
      setModalTipo("email");
    } catch (err: any) {
      exibirMsg(err.response?.data?.error || "Erro ao solicitar troca de e-mail.", "erro");
    } finally {
      setSalvandoAcesso(false);
    }
  };

  // troca de senha: valida, envia código para o e-mail da conta e abre o modal
  const handleAlterarSenha = async (e: React.FormEvent) => {
    e.preventDefault();
    if (senhas.nova !== senhas.confirmar) {
      exibirMsg("As novas senhas não coincidem.", "erro");
      return;
    }
    if (senhas.nova.length < 6) {
      exibirMsg("A nova senha deve ter ao menos 6 caracteres.", "erro");
      return;
    }
    if (!usuario) return;
    setSalvandoSenha(true);
    try {
      await api.post("/auth/solicitar-troca-senha");
      setModalErro("");
      setModalTipo("senha");
    } catch (err: any) {
      exibirMsg(err.response?.data?.error || "Erro ao solicitar troca de senha.", "erro");
    } finally {
      setSalvandoSenha(false);
    }
  };

  // confirma o código do modal (troca de e-mail ou de senha)
  const handleConfirmarModal = async (codigo: string) => {
    if (!usuario) return;
    setModalCarregando(true);
    setModalErro("");
    try {
      if (modalTipo === "email") {
        const { data } = await api.post("/auth/confirmar-troca-email", { codigo });
        atualizarUsuario({ ...usuario, email: data.email });
        setModalTipo(null);
        exibirMsg("E-mail atualizado com sucesso.", "sucesso");
      } else if (modalTipo === "senha") {
        await api.post("/auth/confirmar-troca-senha", { codigo, nova_senha: senhas.nova });
        setModalTipo(null);
        setSenhas({ nova: "", confirmar: "" });
        exibirMsg("Senha alterada com sucesso.", "sucesso");
      }
    } catch (err: any) {
      setModalErro(err.response?.data?.error || "Código inválido ou expirado.");
    } finally {
      setModalCarregando(false);
    }
  };

  const handleReenviarModal = async () => {
    try {
      if (modalTipo === "email") {
        await api.post("/auth/solicitar-troca-email", { novo_email: email });
      } else if (modalTipo === "senha") {
        await api.post("/auth/solicitar-troca-senha");
      }
    } catch {
      // silencioso
    }
  };

  const handleDeletar = async () => {
    if (!usuario) return;
    if (!window.confirm("Tem certeza? Esta ação é permanente e remove todos os seus dados.")) return;
    try {
      await api.delete(`/users/${usuario.id}`);
      logout();
      navigate("/login");
    } catch (err: any) {
      exibirMsg(err.response?.data?.error || "Erro ao excluir conta.", "erro");
    }
  };

  return (
    <section className="config-page">
      <header className="config-header-aluno">
        <h1>Configurações da Conta</h1>
        <p>Gerencie suas informações de acesso, segurança e preferências.</p>
      </header>

      {mensagem && (
        <div className={`config-feedback${mensagem.tipo === "erro" ? " erro" : ""}`}>
          {mensagem.texto}
        </div>
      )}

      <hr className="divisor-perfil" />

      {/* CURSO */}
      <form onSubmit={handleSalvarCurso}>
        <article className="dashboard-card-bg">
          <h3 className="titulo-bloco">Curso Técnico</h3>
          <div className="form-group">
            <label>Meu curso</label>
            <select
              className="input-field"
              value={cursoId}
              onChange={(e) => setCursoId(e.target.value)}
            >
              <option value="">Nenhum / Não informado</option>
              {cursos.map((c) => (
                <option key={c.id} value={c.id}>{c.nome}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primario w-100" disabled={salvandoCurso}>
            {salvandoCurso ? "Salvando..." : "Salvar curso"}
          </button>
        </article>
      </form>

      <hr className="divisor-perfil" />

      <div className="config-grid">
        {/* COLUNA ESQUERDA */}
        <div className="config-col">
          <form onSubmit={handleSalvarAcesso}>
            <article className="dashboard-card-bg">
              <h3 className="titulo-bloco">Conta e Acesso</h3>

              <div className="form-group">
                <label>E-mail de login</label>
                <input
                  type="email"
                  value={email}
                  className="input-field"
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn-primario w-100" disabled={salvandoAcesso}>
                {salvandoAcesso ? "Salvando..." : "Salvar alterações"}
              </button>
            </article>
          </form>
        </div>

        {/* COLUNA DIREITA */}
        <div className="config-col">
          <form onSubmit={handleAlterarSenha}>
            <article className="dashboard-card-bg">
              <h3 className="titulo-bloco">Segurança</h3>

              <div className="form-group">
                <label>Nova senha</label>
                <input
                  type="password"
                  className="input-field"
                  value={senhas.nova}
                  onChange={(e) => setSenhas({ ...senhas, nova: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Confirmar nova senha</label>
                <input
                  type="password"
                  className="input-field"
                  value={senhas.confirmar}
                  onChange={(e) => setSenhas({ ...senhas, confirmar: e.target.value })}
                  required
                />
              </div>

              <button type="submit" className="btn-secundario-outline w-100" disabled={salvandoSenha}>
                {salvandoSenha ? "Alterando..." : "Alterar senha"}
              </button>
            </article>

            <article className="dashboard-card-bg mt-20 danger-zone">
              <h3 className="titulo-bloco danger-title">Zona de Risco</h3>
              <p className="texto-informativo">
                A exclusão da conta é permanente e remove todos os seus dados e histórico.
              </p>
              <button type="button" className="btn-danger-outline w-100" onClick={handleDeletar}>
                Excluir minha conta
              </button>
            </article>
          </form>
        </div>
      </div>

      {modalTipo && (
        <CodigoVerificacaoModal
          titulo={modalTipo === "email" ? "Confirmar novo e-mail" : "Confirmar troca de senha"}
          email={modalTipo === "email" ? email : usuario?.email}
          descricao={
            modalTipo === "email"
              ? undefined
              : "Enviamos um código para o e-mail da sua conta. Digite-o para confirmar a troca de senha."
          }
          carregando={modalCarregando}
          erro={modalErro}
          onConfirmar={(codigo) => handleConfirmarModal(codigo)}
          onReenviar={handleReenviarModal}
          onFechar={() => setModalTipo(null)}
        />
      )}
    </section>
  );
}
