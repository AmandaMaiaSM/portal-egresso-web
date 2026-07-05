import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import api from "../../../services/api";
import CodigoVerificacaoModal from "../../../components/CodigoVerificacaoModal/Index";
import "./Styles.css";

export default function ConfiguracoesEmpresa() {
  const { usuario, logout, atualizarUsuario } = useAuth();
  const navigate = useNavigate();

  const [nome, setNome] = useState(usuario?.nome || "");
  const [bio, setBio] = useState("");
  const [foto, setFoto] = useState("");
  const [email, setEmail] = useState(usuario?.email || "");
  const [senhas, setSenhas] = useState({ nova: "", confirmar: "" });
  const [mensagem, setMensagem] = useState<{ texto: string; tipo: "sucesso" | "erro" } | null>(null);
  const [salvandoPerfil, setSalvandoPerfil] = useState(false);
  const [salvandoAcesso, setSalvandoAcesso] = useState(false);
  const [salvandoSenha, setSalvandoSenha] = useState(false);

  // modal de código para troca de e-mail / senha
  const [modalTipo, setModalTipo] = useState<null | "email" | "senha">(null);
  const [modalCarregando, setModalCarregando] = useState(false);
  const [modalErro, setModalErro] = useState("");

  useEffect(() => {
    if (!usuario) return;
    api.get(`/users/${usuario.id}`)
      .then(({ data }) => {
        setNome(data.nome || "");
        setEmail(data.email || "");
        setBio(data.bio || "");
        setFoto(data.avatar_url || "");
      })
      .catch(() => {});
  }, [usuario]);

  const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0];
    if (!arquivo || !usuario) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setFoto(base64);
      try {
        await api.put(`/users/${usuario.id}`, { avatar_url: base64 });
        exibirMsg("Logo atualizada com sucesso.", "sucesso");
      } catch {
        exibirMsg("Não foi possível salvar a logo.", "erro");
      }
    };
    reader.readAsDataURL(arquivo);
  };

  const exibirMsg = (texto: string, tipo: "sucesso" | "erro") => {
    setMensagem({ texto, tipo });
    setTimeout(() => setMensagem(null), 4000);
  };

  const handleSalvarPerfil = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuario) return;
    setSalvandoPerfil(true);
    try {
      await api.put(`/users/${usuario.id}`, { nome, bio });
      exibirMsg("Perfil atualizado com sucesso.", "sucesso");
    } catch (err: any) {
      exibirMsg(err.response?.data?.error || "Erro ao salvar perfil.", "erro");
    } finally {
      setSalvandoPerfil(false);
    }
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

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <section className="config-page">
      <header className="config-header-aluno">
        <h1>Configurações da Conta</h1>
        <p>Gerencie as informações da empresa, acesso e segurança.</p>
      </header>

      {mensagem && (
        <div className={`config-feedback${mensagem.tipo === "erro" ? " erro" : ""}`}>
          {mensagem.texto}
        </div>
      )}

      <hr className="divisor-perfil" />

      {/* PERFIL DA EMPRESA */}
      <form onSubmit={handleSalvarPerfil}>
        <article className="dashboard-card-bg">
          <h3 className="titulo-bloco">Perfil da Empresa</h3>

          <div className="empresa-logo-wrapper">
            <div className="avatar-wrapper">
              {foto ? (
                <img className="avatar" src={foto} alt={nome} />
              ) : (
                <div className="avatar avatar-placeholder">
                  {nome.charAt(0) || "E"}
                </div>
              )}
              <label className="btn-edit-foto" title="Alterar logo">
                ✎
                <input type="file" accept="image/*" hidden onChange={handleFotoChange} />
              </label>
            </div>
            <p className="logo-hint">Clique no ícone para alterar a logo</p>
          </div>

          <div className="form-group">
            <label>Nome Fantasia</label>
            <input
              type="text"
              className="input-field"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Descrição</label>
            <textarea
              className="input-field config-textarea"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              placeholder="Breve descrição da empresa..."
            />
          </div>
          <button type="submit" className="btn-primario w-100" disabled={salvandoPerfil}>
            {salvandoPerfil ? "Salvando..." : "Salvar perfil"}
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
          </form>

          <article className="dashboard-card-bg mt-20 danger-zone">
            <h3 className="titulo-bloco danger-title">Sessão</h3>
            <p className="texto-informativo">
              Deseja encerrar sua sessão atual neste dispositivo?
            </p>
            <button type="button" className="btn-danger-outline w-100" onClick={handleLogout}>
              Sair do sistema
            </button>
          </article>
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
