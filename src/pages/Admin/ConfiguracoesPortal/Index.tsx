import { useState } from "react";
import {
  Settings,
  ShieldCheck,
  GraduationCap,
  Building2,
  MessageSquare,
  History,
  Wrench,
  ChevronRight,
  User,
} from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext";
import api from "../../../services/api";
import "./Styles.css";

export default function ConfiguracoesPortal() {
  const { usuario } = useAuth();

  const [nome, setNome] = useState(usuario?.nome || "");
  const [email, setEmail] = useState(usuario?.email || "");
  const [senhas, setSenhas] = useState({ nova: "", confirmar: "" });
  const [salvandoPerfil, setSalvandoPerfil] = useState(false);
  const [salvandoSenha, setSalvandoSenha] = useState(false);
  const [mensagem, setMensagem] = useState<{ texto: string; tipo: "sucesso" | "erro" } | null>(null);

  const exibirMsg = (texto: string, tipo: "sucesso" | "erro") => {
    setMensagem({ texto, tipo });
    setTimeout(() => setMensagem(null), 4000);
  };

  const handleSalvarPerfil = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuario) return;
    setSalvandoPerfil(true);
    try {
      await api.put(`/users/${usuario.id}`, { nome, email });
      exibirMsg("Perfil atualizado com sucesso.", "sucesso");
    } catch (err: any) {
      exibirMsg(err.response?.data?.error || "Erro ao salvar.", "erro");
    } finally {
      setSalvandoPerfil(false);
    }
  };

  const handleAlterarSenha = async (e: React.FormEvent) => {
    e.preventDefault();
    if (senhas.nova !== senhas.confirmar) {
      exibirMsg("As senhas não coincidem.", "erro");
      return;
    }
    if (senhas.nova.length < 6) {
      exibirMsg("Senha deve ter ao menos 6 caracteres.", "erro");
      return;
    }
    if (!usuario) return;
    setSalvandoSenha(true);
    try {
      await api.put(`/users/${usuario.id}`, { senha: senhas.nova });
      exibirMsg("Senha alterada com sucesso.", "sucesso");
      setSenhas({ nova: "", confirmar: "" });
    } catch (err: any) {
      exibirMsg(err.response?.data?.error || "Erro ao alterar senha.", "erro");
    } finally {
      setSalvandoSenha(false);
    }
  };

  const modulos = [
    { id: 1, titulo: "Configurações Gerais",    icon: <Settings />,     desc: "Nome do portal, suporte e contatos" },
    { id: 2, titulo: "Segurança e Permissões",  icon: <ShieldCheck />,  desc: "Níveis de acesso e tempo de sessão" },
    { id: 3, titulo: "Estrutura Acadêmica",     icon: <GraduationCap />,desc: "Cursos, turmas e matrizes" },
    { id: 4, titulo: "Estrutura Institucional", icon: <Building2 />,    desc: "Unidades (IEMAs) e departamentos" },
    { id: 5, titulo: "Comunicação",             icon: <MessageSquare />,desc: "Modelos de e-mail e notificações" },
    { id: 6, titulo: "Logs do Sistema",         icon: <History />,      desc: "Histórico de ações e erros" },
    { id: 7, titulo: "Manutenção",              icon: <Wrench />,       desc: "Limpeza de cache e backups" },
  ];

  return (
    <main className="dashboard-grid configuracoes-admin">
      <header className="dashboard-header-admin">
        <div className="header-content-admin">
          <h1>Centro Administrativo</h1>
          <p>Configurações globais do sistema</p>
        </div>
      </header>

      {/* PERFIL DO ADMIN */}
      <section className="main-content-grid-admin" style={{ gridTemplateColumns: "1fr 1fr", marginBottom: 32 }}>
        <div className="card-modulo-admin" style={{ flexDirection: "column", alignItems: "flex-start", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <div className="icon-wrapper-admin"><User size={20} /></div>
            <h3 style={{ margin: 0 }}>Meu Perfil</h3>
          </div>
          {mensagem && (
            <p style={{ color: mensagem.tipo === "erro" ? "red" : "green", margin: 0, fontSize: 13 }}>
              {mensagem.texto}
            </p>
          )}
          <form onSubmit={handleSalvarPerfil} style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <label style={{ fontSize: 12, display: "block", marginBottom: 2 }}>Nome</label>
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                style={{ width: "100%", padding: "6px 10px", borderRadius: 6, border: "1px solid #ccc", fontSize: 14 }}
                required
              />
            </div>
            <div>
              <label style={{ fontSize: 12, display: "block", marginBottom: 2 }}>E-mail</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ width: "100%", padding: "6px 10px", borderRadius: 6, border: "1px solid #ccc", fontSize: 14 }}
                required
              />
            </div>
            <button
              type="submit"
              className="btn-acessar-admin"
              style={{ alignSelf: "flex-end", padding: "6px 16px" }}
              disabled={salvandoPerfil}
            >
              {salvandoPerfil ? "Salvando..." : "Salvar"}
            </button>
          </form>
        </div>

        <div className="card-modulo-admin" style={{ flexDirection: "column", alignItems: "flex-start", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <div className="icon-wrapper-admin"><ShieldCheck size={20} /></div>
            <h3 style={{ margin: 0 }}>Alterar Senha</h3>
          </div>
          <form onSubmit={handleAlterarSenha} style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <label style={{ fontSize: 12, display: "block", marginBottom: 2 }}>Nova senha</label>
              <input
                type="password"
                value={senhas.nova}
                onChange={(e) => setSenhas({ ...senhas, nova: e.target.value })}
                style={{ width: "100%", padding: "6px 10px", borderRadius: 6, border: "1px solid #ccc", fontSize: 14 }}
                required
              />
            </div>
            <div>
              <label style={{ fontSize: 12, display: "block", marginBottom: 2 }}>Confirmar nova senha</label>
              <input
                type="password"
                value={senhas.confirmar}
                onChange={(e) => setSenhas({ ...senhas, confirmar: e.target.value })}
                style={{ width: "100%", padding: "6px 10px", borderRadius: 6, border: "1px solid #ccc", fontSize: 14 }}
                required
              />
            </div>
            <button
              type="submit"
              className="btn-acessar-admin"
              style={{ alignSelf: "flex-end", padding: "6px 16px" }}
              disabled={salvandoSenha}
            >
              {salvandoSenha ? "Alterando..." : "Alterar senha"}
            </button>
          </form>
        </div>
      </section>

      {/* MÓDULOS DE CONFIGURAÇÃO */}
      <section className="main-content-grid-admin">
        {modulos.map((item) => (
          <div key={item.id} className="card-modulo-admin">
            <div className="icon-wrapper-admin">{item.icon}</div>
            <div className="card-body--admin">
              <h3>{item.titulo}</h3>
              <p>{item.desc}</p>
            </div>
            <button className="btn-acessar-admin" disabled title="Em breve">
              <ChevronRight size={20} />
            </button>
          </div>
        ))}
      </section>
    </main>
  );
}
