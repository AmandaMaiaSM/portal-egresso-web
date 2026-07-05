import { useState, useEffect, type FormEvent } from "react";
import {
  Plus, Search, X, Pencil, KeyRound, Copy, Check, Users,
  PowerOff, Power,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../../services/api";
import Paginacao from "../../../components/Paginacao/Index";
import { useConfirm } from "../../../components/ConfirmDialog/Index";
import type { Paginado } from "../../../types/paginacao";
import "./Styles.css";

const POR_PAGINA = 10;

interface Aluno {
  id: number;
  nome: string;
  email: string;
  curso: string | null;
  curso_id: number | null;
  bio: string | null;
  ano_formatura: number | null;
  linkedin: string | null;
  portfolio: string | null;
  ativo: boolean;
  createdAt: string;
}

interface CursoOption {
  id: number;
  nome: string;
  identificador: string;
}

interface FiltroState {
  nome: string;
  email: string;
  curso: string;
  ativo: string;
}

interface Credenciais {
  email: string;
  senha: string;
}

const filtroVazio: FiltroState = { nome: "", email: "", curso: "", ativo: "ativo" };

export default function GestaoAlunos() {
  const confirmar = useConfirm();
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [cursosDisponiveis, setCursosDisponiveis] = useState<CursoOption[]>([]);

  const [filtroInput, setFiltroInput] = useState<FiltroState>(filtroVazio);
  const [filtroAtivo, setFiltroAtivo] = useState<FiltroState>(filtroVazio);

  // paginação server-side
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [refresh, setRefresh] = useState(0);

  const [modalCriar, setModalCriar] = useState(false);
  const [editando, setEditando] = useState<Aluno | null>(null);
  const [credenciais, setCredenciais] = useState<Credenciais | null>(null);
  const [copiado, setCopiado] = useState(false);

  const [formCriar, setFormCriar] = useState({ nome: "", email: "", cpf: "", curso_id: "" });
  const [erroCriar, setErroCriar] = useState("");
  const [criando, setCriando] = useState(false);

  const [formEditar, setFormEditar] = useState({
    nome: "", email: "", curso_id: "", bio: "",
    ano_formatura: "", linkedin: "", portfolio: "", ativo: true,
  });
  const [erroEditar, setErroEditar] = useState("");
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);

  // catálogo de cursos (uma vez)
  useEffect(() => {
    api.get<CursoOption[]>("/cursos").then(({ data }) => setCursosDisponiveis(data)).catch(() => {});
  }, []);

  // busca paginada no servidor sempre que filtro, página ou refresh mudam
  useEffect(() => {
    let ativo = true;
    setCarregando(true);

    const params = new URLSearchParams();
    params.set("tipo", "aluno");
    params.set("page", String(page));
    params.set("limit", String(POR_PAGINA));
    if (filtroAtivo.nome) params.set("nome", filtroAtivo.nome);
    if (filtroAtivo.email) params.set("email", filtroAtivo.email);
    if (filtroAtivo.curso) params.set("curso", filtroAtivo.curso);
    if (filtroAtivo.ativo === "ativo") params.set("ativo", "true");
    else if (filtroAtivo.ativo === "inativo") params.set("ativo", "false");

    api
      .get<Paginado<Aluno>>(`/users?${params.toString()}`)
      .then(({ data }) => {
        if (!ativo) return;
        setAlunos(data.data);
        setTotalPages(data.totalPages);
        setTotal(data.total);
      })
      .catch(() => {
        if (!ativo) return;
        setAlunos([]);
        setTotalPages(1);
        setTotal(0);
      })
      .finally(() => ativo && setCarregando(false));

    return () => {
      ativo = false;
    };
  }, [filtroAtivo, page, refresh]);

  // força recarregar a página atual (após criar/editar/excluir)
  const recarregar = () => setRefresh((r) => r + 1);

  function handleBuscar(e: FormEvent) {
    e.preventDefault();
    setPage(1);
    setFiltroAtivo({ ...filtroInput });
  }

  function handleLimparFiltro() {
    setPage(1);
    setFiltroInput(filtroVazio);
    setFiltroAtivo(filtroVazio);
  }

  // ——— CRIAR ———

  function abrirModalCriar() {
    setFormCriar({ nome: "", email: "", cpf: "", curso_id: "" });
    setErroCriar("");
    setModalCriar(true);
  }

  async function handleCriarAluno(e: FormEvent) {
    e.preventDefault();
    setErroCriar("");

    const cpfLimpo = formCriar.cpf.replace(/\D/g, "");
    if (cpfLimpo.length !== 11) {
      setErroCriar("CPF deve ter 11 dígitos.");
      return;
    }

    setCriando(true);
    try {
      const { data } = await api.post("/users", {
        tipo: "aluno",
        nome: formCriar.nome,
        email: formCriar.email,
        cpf: cpfLimpo,
        curso_id: formCriar.curso_id ? Number(formCriar.curso_id) : null,
      });

      recarregar();
      setModalCriar(false);

      if (data.senha_inicial) {
        setCredenciais({ email: formCriar.email, senha: data.senha_inicial });
      }
    } catch (err: any) {
      setErroCriar(err.response?.data?.error || "Erro ao cadastrar aluno.");
    } finally {
      setCriando(false);
    }
  }

  // ——— EDITAR ———

  function abrirModalEditar(aluno: Aluno) {
    setEditando(aluno);
    setFormEditar({
      nome: aluno.nome,
      email: aluno.email,
      curso_id: aluno.curso_id != null ? String(aluno.curso_id) : "",
      bio: aluno.bio ?? "",
      ano_formatura: aluno.ano_formatura?.toString() ?? "",
      linkedin: aluno.linkedin ?? "",
      portfolio: aluno.portfolio ?? "",
      ativo: aluno.ativo,
    });
    setErroEditar("");
  }

  async function handleSalvarEdicao(e: FormEvent) {
    e.preventDefault();
    if (!editando) return;
    setErroEditar("");
    setSalvandoEdicao(true);
    try {
      await api.put(`/users/${editando.id}`, {
        nome: formEditar.nome,
        email: formEditar.email,
        curso_id: formEditar.curso_id ? Number(formEditar.curso_id) : null,
        bio: formEditar.bio,
        ano_formatura: formEditar.ano_formatura ? Number(formEditar.ano_formatura) : null,
        linkedin: formEditar.linkedin,
        portfolio: formEditar.portfolio,
        ativo: formEditar.ativo,
      });
      recarregar();
      setEditando(null);
    } catch (err: any) {
      setErroEditar(err.response?.data?.error || "Erro ao salvar alterações.");
    } finally {
      setSalvandoEdicao(false);
    }
  }

  // ——— RESETAR SENHA ———

  async function handleResetarSenha(id: number) {
    const ok = await confirmar({
      titulo: "Resetar senha",
      mensagem: "Deseja resetar a senha deste aluno? Uma nova senha temporária será gerada.",
      confirmar: "Resetar",
    });
    if (!ok) return;
    try {
      const { data } = await api.post(`/users/${id}/reset-senha`);
      setCredenciais({ email: data.email, senha: data.senha });
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Erro ao resetar senha.");
    }
  }

  // ——— DESATIVAR / REATIVAR ———

  async function handleToggleAtivo(aluno: Aluno) {
    const novoEstado = !aluno.ativo;
    const acao = novoEstado ? "reativar" : "desativar";
    const ok = await confirmar({
      titulo: `${acao[0].toUpperCase()}${acao.slice(1)} aluno`,
      mensagem: `Deseja ${acao} o aluno "${aluno.nome}"?`,
      perigo: !novoEstado,
    });
    if (!ok) return;
    try {
      await api.put(`/users/${aluno.id}`, { ativo: novoEstado });
      toast.success(`Aluno ${novoEstado ? "reativado" : "desativado"}.`);
      recarregar();
    } catch (err: any) {
      toast.error(err.response?.data?.error || `Erro ao ${acao} aluno.`);
    }
  }

  // ——— COPIAR CREDENCIAIS ———

  function handleCopiarCredenciais() {
    if (!credenciais) return;
    navigator.clipboard.writeText(`Email: ${credenciais.email}\nSenha: ${credenciais.senha}`);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  }

  // ——— HELPERS ———

  function formatarData(iso: string) {
    return new Date(iso).toLocaleDateString("pt-BR");
  }

  function formatarCpf(valor: string) {
    const d = valor.replace(/\D/g, "");
    return d
      .replace(/^(\d{3})(\d)/, "$1.$2")
      .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
      .replace(/\.(\d{3})(\d)/, ".$1-$2")
      .slice(0, 14);
  }

  return (
    <main className="ge-container">
      {/* CABEÇALHO */}
      <header className="ge-header" data-reveal>
        <div>
          <h1>Gestão de Alunos / Egressos</h1>
          <p>Cadastre, edite e gerencie os alunos e egressos do portal.</p>
        </div>
        <button className="btn-ge-primario" onClick={abrirModalCriar}>
          <Plus size={18} />
          Cadastrar Aluno
        </button>
      </header>

      {/* FILTROS */}
      <form className="ge-filtros" onSubmit={handleBuscar} data-reveal style={{ transitionDelay: "0.08s" }}>
        <div className="ge-filtros-campos">
          <div className="campo-filtro">
            <label>Nome</label>
            <input
              type="text"
              placeholder="Buscar por nome..."
              value={filtroInput.nome}
              onChange={(e) => setFiltroInput((f) => ({ ...f, nome: e.target.value }))}
            />
          </div>
          <div className="campo-filtro">
            <label>Email</label>
            <input
              type="text"
              placeholder="Buscar por e-mail..."
              value={filtroInput.email}
              onChange={(e) => setFiltroInput((f) => ({ ...f, email: e.target.value }))}
            />
          </div>
          <div className="campo-filtro">
            <label>Curso</label>
            <input
              type="text"
              placeholder="Buscar por curso..."
              value={filtroInput.curso}
              onChange={(e) => setFiltroInput((f) => ({ ...f, curso: e.target.value }))}
            />
          </div>
          <div className="campo-filtro">
            <label>Status</label>
            <select
              value={filtroInput.ativo}
              onChange={(e) => setFiltroInput((f) => ({ ...f, ativo: e.target.value }))}
            >
              <option value="todos">Todos</option>
              <option value="ativo">Ativo</option>
              <option value="inativo">Inativo</option>
            </select>
          </div>
        </div>
        <div className="ge-filtros-acoes">
          <button type="submit" className="btn-ge-primario">
            <Search size={16} />
            Buscar
          </button>
          <button type="button" className="btn-ge-secundario" onClick={handleLimparFiltro}>
            <X size={16} />
            Limpar
          </button>
        </div>
      </form>

      {/* TABELA */}
      <div className="ge-tabela-wrapper" data-reveal style={{ transitionDelay: "0.15s" }}>
        {carregando ? (
          <div className="ge-vazio">Carregando alunos...</div>
        ) : alunos.length === 0 ? (
          <div className="ge-vazio">
            <Users size={40} opacity={0.3} />
            <span>Nenhum aluno encontrado.</span>
          </div>
        ) : (
          <table className="ge-tabela">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Curso</th>
                <th>Status</th>
                <th>Cadastro</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {alunos.map((aluno) => (
                <tr key={aluno.id}>
                  <td>
                    <div className="td-nome">
                      <div className="empresa-avatar">
                        {aluno.nome.charAt(0).toUpperCase()}
                      </div>
                      <span>{aluno.nome}</span>
                    </div>
                  </td>
                  <td>{aluno.email}</td>
                  <td>{aluno.curso ?? <span style={{ color: "#9ca3af" }}>—</span>}</td>
                  <td>
                    <span className={`ge-status ${!!aluno.ativo ? "ge-status-ativo" : "ge-status-inativo"}`}>
                      {!!aluno.ativo ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td>{formatarData(aluno.createdAt)}</td>
                  <td>
                    <div className="acoes-linha">
                      <button
                        className="btn-acao editar"
                        title="Editar aluno"
                        onClick={() => abrirModalEditar(aluno)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="btn-acao resetar"
                        title="Resetar senha"
                        onClick={() => handleResetarSenha(aluno.id)}
                      >
                        <KeyRound size={15} />
                      </button>
                      {!!aluno.ativo ? (
                        <button
                          className="btn-acao desativar"
                          title="Desativar aluno"
                          onClick={() => handleToggleAtivo(aluno)}
                        >
                          <PowerOff size={15} />
                        </button>
                      ) : (
                        <button
                          className="btn-acao reativar btn-acao-label"
                          onClick={() => handleToggleAtivo(aluno)}
                        >
                          <Power size={15} />
                          <span>Ativar Aluno</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!carregando && (
        <Paginacao page={page} totalPages={totalPages} total={total} onChange={setPage} />
      )}

      {/* ——— MODAL: CADASTRAR ——— */}
      {modalCriar && (
        <div className="ge-overlay" onClick={() => setModalCriar(false)}>
          <div className="ge-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ge-modal-header">
              <h2>Cadastrar Aluno</h2>
              <button className="btn-fechar-modal" onClick={() => setModalCriar(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCriarAluno} className="ge-form">
              <div className="ge-form-linha">
                <div className="ge-campo">
                  <label>Nome completo *</label>
                  <input
                    type="text"
                    placeholder="Ex.: João da Silva"
                    value={formCriar.nome}
                    onChange={(e) => setFormCriar((f) => ({ ...f, nome: e.target.value }))}
                    required
                  />
                </div>
                <div className="ge-campo">
                  <label>E-mail *</label>
                  <input
                    type="email"
                    placeholder="aluno@email.com"
                    value={formCriar.email}
                    onChange={(e) => setFormCriar((f) => ({ ...f, email: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="ge-form-linha">
                <div className="ge-campo">
                  <label>CPF *</label>
                  <input
                    type="text"
                    placeholder="000.000.000-00"
                    value={formCriar.cpf}
                    onChange={(e) =>
                      setFormCriar((f) => ({ ...f, cpf: formatarCpf(e.target.value) }))
                    }
                    maxLength={14}
                    required
                  />
                </div>
                <div className="ge-campo">
                  <label>Curso</label>
                  <select
                    value={formCriar.curso_id}
                    onChange={(e) => setFormCriar((f) => ({ ...f, curso_id: e.target.value }))}
                  >
                    <option value="">Selecione um curso (opcional)...</option>
                    {cursosDisponiveis.map((c) => (
                      <option key={c.id} value={c.id}>{c.nome}</option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="ge-info-senha">
                A senha será gerada automaticamente e exibida após o cadastro.
              </p>

              {erroCriar && <p className="ge-erro">{erroCriar}</p>}

              <div className="ge-modal-footer">
                <button type="button" className="btn-ge-secundario" onClick={() => setModalCriar(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-ge-primario" disabled={criando}>
                  {criando ? "Cadastrando..." : "Cadastrar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ——— MODAL: EDITAR ——— */}
      {editando && (
        <div className="ge-overlay" onClick={() => setEditando(null)}>
          <div className="ge-modal ge-modal-largo" onClick={(e) => e.stopPropagation()}>
            <div className="ge-modal-header">
              <h2>Editar Aluno</h2>
              <button className="btn-fechar-modal" onClick={() => setEditando(null)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSalvarEdicao} className="ge-form">
              <div className="ge-form-linha">
                <div className="ge-campo">
                  <label>Nome *</label>
                  <input
                    type="text"
                    value={formEditar.nome}
                    onChange={(e) => setFormEditar((f) => ({ ...f, nome: e.target.value }))}
                    required
                  />
                </div>
                <div className="ge-campo">
                  <label>E-mail *</label>
                  <input
                    type="email"
                    value={formEditar.email}
                    onChange={(e) => setFormEditar((f) => ({ ...f, email: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="ge-form-linha">
                <div className="ge-campo">
                  <label>Curso</label>
                  <select
                    value={formEditar.curso_id}
                    onChange={(e) => setFormEditar((f) => ({ ...f, curso_id: e.target.value }))}
                  >
                    <option value="">Selecione um curso (opcional)...</option>
                    {cursosDisponiveis.map((c) => (
                      <option key={c.id} value={c.id}>{c.nome}</option>
                    ))}
                  </select>
                </div>
                <div className="ge-campo">
                  <label>Ano de Formatura</label>
                  <input
                    type="number"
                    placeholder="Ex.: 2024"
                    value={formEditar.ano_formatura}
                    onChange={(e) => setFormEditar((f) => ({ ...f, ano_formatura: e.target.value }))}
                    min={1990}
                    max={2100}
                  />
                </div>
              </div>

              <div className="ge-campo">
                <label>Bio</label>
                <textarea
                  rows={2}
                  value={formEditar.bio}
                  onChange={(e) => setFormEditar((f) => ({ ...f, bio: e.target.value }))}
                />
              </div>

              <div className="ge-form-linha">
                <div className="ge-campo">
                  <label>LinkedIn</label>
                  <input
                    type="text"
                    placeholder="linkedin.com/in/..."
                    value={formEditar.linkedin}
                    onChange={(e) => setFormEditar((f) => ({ ...f, linkedin: e.target.value }))}
                  />
                </div>
                <div className="ge-campo">
                  <label>Portfólio</label>
                  <input
                    type="text"
                    placeholder="github.com/..."
                    value={formEditar.portfolio}
                    onChange={(e) => setFormEditar((f) => ({ ...f, portfolio: e.target.value }))}
                  />
                </div>
              </div>

              <div className="ge-campo ge-campo-inline">
                <label>
                  <input
                    type="checkbox"
                    checked={formEditar.ativo}
                    onChange={(e) => setFormEditar((f) => ({ ...f, ativo: e.target.checked }))}
                  />
                  Aluno ativo no portal
                </label>
              </div>

              {erroEditar && <p className="ge-erro">{erroEditar}</p>}

              <div className="ge-modal-footer">
                <button type="button" className="btn-ge-secundario" onClick={() => setEditando(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-ge-primario" disabled={salvandoEdicao}>
                  {salvandoEdicao ? "Salvando..." : "Salvar Alterações"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ——— MODAL: CREDENCIAIS ——— */}
      {credenciais && (
        <div className="ge-overlay" onClick={() => setCredenciais(null)}>
          <div className="ge-modal ge-modal-credenciais" onClick={(e) => e.stopPropagation()}>
            <div className="ge-modal-header">
              <h2>Credenciais de Acesso</h2>
              <button className="btn-fechar-modal" onClick={() => setCredenciais(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="credenciais-corpo">
              <p className="credenciais-aviso">
                Repasse as credenciais abaixo para o aluno realizar o primeiro acesso.
              </p>

              <div className="credenciais-box">
                <div className="credencial-linha">
                  <span className="credencial-label">Email</span>
                  <span className="credencial-valor">{credenciais.email}</span>
                </div>
                <div className="credencial-divisor" />
                <div className="credencial-linha">
                  <span className="credencial-label">Senha temporária</span>
                  <span className="credencial-valor credencial-senha">{credenciais.senha}</span>
                </div>
              </div>

              <button className="btn-copiar-credenciais" onClick={handleCopiarCredenciais}>
                {copiado ? <><Check size={16} /> Copiado!</> : <><Copy size={16} /> Copiar credenciais</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
