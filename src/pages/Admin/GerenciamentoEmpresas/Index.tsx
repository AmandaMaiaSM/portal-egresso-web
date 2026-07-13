import { useState, useEffect, type FormEvent } from "react";
import {
  Plus, Search, X, Pencil, KeyRound, Copy, Check, Building2, PowerOff, Power, Mail,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../../services/api";
import Paginacao from "../../../components/Paginacao/Index";
import { useConfirm } from "../../../components/ConfirmDialog/Index";
import type { Paginado } from "../../../types/paginacao";
import "./Styles.css";

const POR_PAGINA = 10;

interface Empresa {
  id: number;
  nome: string;
  email: string;
  bio: string | null;
  ativo: boolean;
  primeiro_acesso: boolean;
  createdAt: string;
}

interface FiltroState {
  nome: string;
  email: string;
  ativo: string;
}

interface Credenciais {
  id: number;
  email: string;
  senha: string;
}

const filtroVazio: FiltroState = { nome: "", email: "", ativo: "ativo" };

export default function GerenciamentoEmpresas() {
  const confirmar = useConfirm();
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [carregando, setCarregando] = useState(true);

  // Filtro — estático: só aplica ao clicar em "Buscar"
  const [filtroInput, setFiltroInput] = useState<FiltroState>(filtroVazio);
  const [filtroAtivo, setFiltroAtivo] = useState<FiltroState>(filtroVazio);

  // paginação server-side
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [refresh, setRefresh] = useState(0);

  // Modais
  const [modalCriar, setModalCriar] = useState(false);
  const [editando, setEditando] = useState<Empresa | null>(null);
  const [credenciais, setCredenciais] = useState<Credenciais | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  // Form — criar
  const [formCriar, setFormCriar] = useState({
    nome: "", email: "", cnpj: "",
  });
  const [erroCriar, setErroCriar] = useState("");
  const [criando, setCriando] = useState(false);

  // Form — editar
  const [formEditar, setFormEditar] = useState({
    nome: "", email: "", bio: "", ativo: true,
  });
  const [erroEditar, setErroEditar] = useState("");
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);

  // Busca paginada no servidor sempre que filtro, página ou refresh mudam
  useEffect(() => {
    let ativo = true;
    setCarregando(true);

    const params = new URLSearchParams();
    params.set("tipo", "empresa");
    params.set("page", String(page));
    params.set("limit", String(POR_PAGINA));
    if (filtroAtivo.nome) params.set("nome", filtroAtivo.nome);
    if (filtroAtivo.email) params.set("email", filtroAtivo.email);
    if (filtroAtivo.ativo === "ativo") params.set("ativo", "true");
    else if (filtroAtivo.ativo === "inativo") params.set("ativo", "false");

    api
      .get<Paginado<Empresa>>(`/users?${params.toString()}`)
      .then(({ data }) => {
        if (!ativo) return;
        setEmpresas(data.data);
        setTotalPages(data.totalPages);
        setTotal(data.total);
      })
      .catch(() => {
        if (!ativo) return;
        setEmpresas([]);
        setTotalPages(1);
        setTotal(0);
      })
      .finally(() => ativo && setCarregando(false));

    return () => {
      ativo = false;
    };
  }, [filtroAtivo, page, refresh]);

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
    setFormCriar({ nome: "", email: "", cnpj: "" });
    setErroCriar("");
    setModalCriar(true);
  }

  async function handleCriarEmpresa(e: FormEvent) {
    e.preventDefault();
    setErroCriar("");

    const cnpjLimpo = formCriar.cnpj.replace(/\D/g, "");
    if (cnpjLimpo.length !== 14) {
      setErroCriar("CNPJ deve ter 14 dígitos.");
      return;
    }

    setCriando(true);
    try {
      const { data } = await api.post("/users", {
        tipo: "empresa",
        nome: formCriar.nome,
        email: formCriar.email,
        cnpj: cnpjLimpo,
      });

      recarregar();
      setModalCriar(false);

      if (data.senha_inicial) {
        setCredenciais({ id: data.user.id, email: formCriar.email, senha: data.senha_inicial });
      }
    } catch (err: any) {
      setErroCriar(err.response?.data?.error || "Erro ao cadastrar empresa.");
    } finally {
      setCriando(false);
    }
  }

  // ——— EDITAR ———

  function abrirModalEditar(empresa: Empresa) {
    setEditando(empresa);
    setFormEditar({
      nome: empresa.nome,
      email: empresa.email,
      bio: empresa.bio ?? "",
      ativo: empresa.ativo,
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
        bio: formEditar.bio,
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
      mensagem: "Deseja resetar a senha desta empresa? Uma nova senha temporária será gerada.",
      confirmar: "Resetar",
    });
    if (!ok) return;

    try {
      const { data } = await api.post(`/users/${id}/reset-senha`);
      setCredenciais({ id, email: data.email, senha: data.senha });
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Erro ao resetar senha.");
    }
  }

  // ——— DESATIVAR / REATIVAR ———

  async function handleToggleAtivo(empresa: Empresa) {
    const novoEstado = !empresa.ativo;
    const acao = novoEstado ? "reativar" : "desativar";
    const ok = await confirmar({
      titulo: `${acao[0].toUpperCase()}${acao.slice(1)} empresa`,
      mensagem: `Deseja ${acao} a empresa "${empresa.nome}"?`,
      perigo: !novoEstado,
    });
    if (!ok) return;

    try {
      await api.put(`/users/${empresa.id}`, { ativo: novoEstado });
      toast.success(`Empresa ${novoEstado ? "reativada" : "desativada"}.`);
      recarregar();
    } catch (err: any) {
      toast.error(err.response?.data?.error || `Erro ao ${acao} empresa.`);
    }
  }

  // ——— COPIAR CREDENCIAIS ———

  function handleCopiarCredenciais() {
    if (!credenciais) return;
    const texto = `Email: ${credenciais.email}\nSenha: ${credenciais.senha}`;
    navigator.clipboard.writeText(texto);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  }

  // ——— ENVIAR CREDENCIAIS POR E-MAIL ———

  async function handleEnviarCredenciais() {
    if (!credenciais) return;
    const ok = await confirmar({
      titulo: "Enviar credenciais",
      mensagem: `Enviar as credenciais de acesso para ${credenciais.email}?`,
      confirmar: "Enviar",
    });
    if (!ok) return;

    setEnviando(true);
    try {
      await api.post(`/users/${credenciais.id}/enviar-credenciais`, {
        senha: credenciais.senha,
      });
      toast.success("Credenciais enviadas por e-mail.");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Erro ao enviar credenciais.");
    } finally {
      setEnviando(false);
    }
  }

  // ——— HELPERS ———

  function formatarData(iso: string) {
    return new Date(iso).toLocaleDateString("pt-BR");
  }

  function formatarCnpj(valor: string) {
    const d = valor.replace(/\D/g, "");
    return d
      .replace(/^(\d{2})(\d)/, "$1.$2")
      .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
      .replace(/\.(\d{3})(\d)/, ".$1/$2")
      .replace(/(\d{4})(\d)/, "$1-$2")
      .slice(0, 18);
  }

  return (
    <main className="ge-container">
      {/* CABEÇALHO */}
      <header className="ge-header" data-reveal>
        <div>
          <h1>Gerenciamento de Empresas</h1>
          <p>Cadastre, edite e gerencie as empresas parceiras do portal.</p>
        </div>
        <button className="btn-ge-primario" onClick={abrirModalCriar}>
          <Plus size={18} />
          Cadastrar Empresa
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
              onChange={(e) =>
                setFiltroInput((f) => ({ ...f, nome: e.target.value }))
              }
            />
          </div>
          <div className="campo-filtro">
            <label>Email</label>
            <input
              type="text"
              placeholder="Buscar por e-mail..."
              value={filtroInput.email}
              onChange={(e) =>
                setFiltroInput((f) => ({ ...f, email: e.target.value }))
              }
            />
          </div>
          <div className="campo-filtro">
            <label>Status</label>
            <select
              value={filtroInput.ativo}
              onChange={(e) =>
                setFiltroInput((f) => ({ ...f, ativo: e.target.value }))
              }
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
          <button
            type="button"
            className="btn-ge-secundario"
            onClick={handleLimparFiltro}
          >
            <X size={16} />
            Limpar
          </button>
        </div>
      </form>

      {/* TABELA */}
      <div className="ge-tabela-wrapper" data-reveal style={{ transitionDelay: "0.15s" }}>
        {carregando ? (
          <div className="ge-vazio">Carregando empresas...</div>
        ) : empresas.length === 0 ? (
          <div className="ge-vazio">
            <Building2 size={40} opacity={0.3} />
            <span>Nenhuma empresa encontrada.</span>
          </div>
        ) : (
          <table className="ge-tabela">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Status</th>
                <th>Cadastro</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {empresas.map((empresa) => (
                <tr key={empresa.id}>
                  <td>
                    <div className="td-nome">
                      <div className="empresa-avatar">
                        {empresa.nome.charAt(0).toUpperCase()}
                      </div>
                      <span>{empresa.nome}</span>
                    </div>
                  </td>
                  <td>{empresa.email}</td>
                  <td>
                    <span className={`ge-status ${!!empresa.ativo ? "ge-status-ativo" : "ge-status-inativo"}`}>
                      {!!empresa.ativo ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td>{formatarData(empresa.createdAt)}</td>
                  <td>
                    <div className="acoes-linha">
                      <button
                        className="btn-acao editar"
                        title="Editar empresa"
                        onClick={() => abrirModalEditar(empresa)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="btn-acao resetar"
                        title="Resetar senha"
                        onClick={() => handleResetarSenha(empresa.id)}
                      >
                        <KeyRound size={15} />
                      </button>
                      {!!empresa.ativo ? (
                        <button
                          className="btn-acao desativar"
                          title="Desativar empresa"
                          onClick={() => handleToggleAtivo(empresa)}
                        >
                          <PowerOff size={15} />
                        </button>
                      ) : (
                        <button
                          className="btn-acao reativar btn-acao-label"
                          onClick={() => handleToggleAtivo(empresa)}
                        >
                          <Power size={15} />
                          <span>Ativar Empresa</span>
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
              <h2>Cadastrar Empresa</h2>
              <button className="btn-fechar-modal" onClick={() => setModalCriar(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCriarEmpresa} className="ge-form">
              <div className="ge-form-linha">
                <div className="ge-campo">
                  <label>Nome da empresa *</label>
                  <input
                    type="text"
                    placeholder="Ex.: Empresa ABC"
                    value={formCriar.nome}
                    onChange={(e) =>
                      setFormCriar((f) => ({ ...f, nome: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="ge-campo">
                  <label>E-mail *</label>
                  <input
                    type="email"
                    placeholder="contato@empresa.com"
                    value={formCriar.email}
                    onChange={(e) =>
                      setFormCriar((f) => ({ ...f, email: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              <div className="ge-campo">
                <label>CNPJ *</label>
                <input
                  type="text"
                  placeholder="00.000.000/0000-00"
                  value={formCriar.cnpj}
                  onChange={(e) =>
                    setFormCriar((f) => ({
                      ...f,
                      cnpj: formatarCnpj(e.target.value),
                    }))
                  }
                  maxLength={18}
                  required
                />
              </div>

              <p className="ge-info-senha">
                A senha será gerada automaticamente e exibida após o cadastro.
              </p>

              {erroCriar && <p className="ge-erro">{erroCriar}</p>}

              <div className="ge-modal-footer">
                <button
                  type="button"
                  className="btn-ge-secundario"
                  onClick={() => setModalCriar(false)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-ge-primario"
                  disabled={criando}
                >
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
          <div className="ge-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ge-modal-header">
              <h2>Editar Empresa</h2>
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
                    onChange={(e) =>
                      setFormEditar((f) => ({ ...f, nome: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="ge-campo">
                  <label>E-mail *</label>
                  <input
                    type="email"
                    value={formEditar.email}
                    onChange={(e) =>
                      setFormEditar((f) => ({ ...f, email: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              <div className="ge-campo">
                <label>Descrição / Bio</label>
                <textarea
                  value={formEditar.bio}
                  onChange={(e) =>
                    setFormEditar((f) => ({ ...f, bio: e.target.value }))
                  }
                  rows={3}
                />
              </div>

              <div className="ge-campo ge-campo-inline">
                <label>
                  <input
                    type="checkbox"
                    checked={formEditar.ativo}
                    onChange={(e) =>
                      setFormEditar((f) => ({ ...f, ativo: e.target.checked }))
                    }
                  />
                  Empresa ativa no portal
                </label>
              </div>

              {erroEditar && <p className="ge-erro">{erroEditar}</p>}

              <div className="ge-modal-footer">
                <button
                  type="button"
                  className="btn-ge-secundario"
                  onClick={() => setEditando(null)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-ge-primario"
                  disabled={salvandoEdicao}
                >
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
          <div
            className="ge-modal ge-modal-credenciais"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ge-modal-header">
              <h2>Credenciais de Acesso</h2>
              <button
                className="btn-fechar-modal"
                onClick={() => setCredenciais(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="credenciais-corpo">
              <p className="credenciais-aviso">
                Repasse as credenciais abaixo para a empresa realizar o primeiro
                acesso. Ela será solicitada a criar uma nova senha.
              </p>

              <div className="credenciais-box">
                <div className="credencial-linha">
                  <span className="credencial-label">Email</span>
                  <span className="credencial-valor">{credenciais.email}</span>
                </div>
                <div className="credencial-divisor" />
                <div className="credencial-linha">
                  <span className="credencial-label">Senha temporária</span>
                  <span className="credencial-valor credencial-senha">
                    {credenciais.senha}
                  </span>
                </div>
              </div>

              <div className="credenciais-acoes">
                <button
                  className="btn-copiar-credenciais"
                  onClick={handleCopiarCredenciais}
                >
                  {copiado ? (
                    <>
                      <Check size={16} />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy size={16} />
                      Copiar credenciais
                    </>
                  )}
                </button>

                <button
                  className="btn-enviar-credenciais"
                  onClick={handleEnviarCredenciais}
                  disabled={enviando}
                >
                  <Mail size={16} />
                  {enviando ? "Enviando..." : "Enviar por e-mail"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
