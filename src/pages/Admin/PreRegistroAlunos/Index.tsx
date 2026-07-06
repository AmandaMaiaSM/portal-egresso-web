import { useState, useEffect, useRef, type FormEvent, type ChangeEvent } from "react";
import { Plus, Upload, Search, X, Pencil, Trash2, ClipboardList } from "lucide-react";
import * as XLSX from "xlsx";
import api from "../../../services/api";
import { useConfirm } from "../../../components/ConfirmDialog/Index";
import "./Styles.css";

interface PreRegistro {
  id: number;
  nome: string | null;
  cpf: string;
  ativo: boolean;
  createdAt: string;
}

const formVazio = { nome: "", cpf: "" };

function formatarCpf(valor: string) {
  const d = valor.replace(/\D/g, "");
  return d
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1-$2")
    .slice(0, 14);
}

function formatarData(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR");
}

export default function PreRegistroAlunos() {
  const confirmar = useConfirm();
  const [registros, setRegistros] = useState<PreRegistro[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState("");

  // modal cadastro manual
  const [modalCriar, setModalCriar] = useState(false);
  const [formCriar, setFormCriar] = useState(formVazio);
  const [erroCriar, setErroCriar] = useState("");
  const [criando, setCriando] = useState(false);

  // modal edição
  const [editando, setEditando] = useState<PreRegistro | null>(null);
  const [formEditar, setFormEditar] = useState(formVazio);
  const [erroEditar, setErroEditar] = useState("");
  const [salvando, setSalvando] = useState(false);

  // importação Excel
  const inputFileRef = useRef<HTMLInputElement>(null);
  const [importando, setImportando] = useState(false);
  const [msgImport, setMsgImport] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);

  useEffect(() => { carregar(); }, []);

  async function carregar() {
    setCarregando(true);
    try {
      const { data } = await api.get<PreRegistro[]>("/pre-registro-aluno");
      setRegistros(data);
    } catch {
      // mantém lista vazia
    } finally {
      setCarregando(false);
    }
  }

  const registrosFiltrados = registros.filter((r) => {
    const termo = busca.toLowerCase();
    return (
      (r.nome ?? "").toLowerCase().includes(termo) ||
      r.cpf.includes(termo)
    );
  });

  // ——— CADASTRO MANUAL ———

  function abrirModalCriar() {
    setFormCriar(formVazio);
    setErroCriar("");
    setModalCriar(true);
  }

  async function handleCriar(e: FormEvent) {
    e.preventDefault();
    const cpfLimpo = formCriar.cpf.replace(/\D/g, "");
    if (cpfLimpo.length !== 11) {
      setErroCriar("CPF deve ter 11 dígitos.");
      return;
    }
    setErroCriar("");
    setCriando(true);
    try {
      const { data } = await api.post<PreRegistro>("/pre-registro-aluno", {
        nome: formCriar.nome || null,
        cpf: cpfLimpo,
      });
      setRegistros((prev) => [data, ...prev]);
      setModalCriar(false);
    } catch (err: any) {
      setErroCriar(err.response?.data?.error || "Erro ao cadastrar.");
    } finally {
      setCriando(false);
    }
  }

  // ——— EDIÇÃO ———

  function abrirEditar(r: PreRegistro) {
    setEditando(r);
    setFormEditar({ nome: r.nome ?? "", cpf: formatarCpf(r.cpf) });
    setErroEditar("");
  }

  async function handleSalvarEdicao(e: FormEvent) {
    e.preventDefault();
    if (!editando) return;
    const cpfLimpo = formEditar.cpf.replace(/\D/g, "");
    if (cpfLimpo.length !== 11) {
      setErroEditar("CPF deve ter 11 dígitos.");
      return;
    }
    setErroEditar("");
    setSalvando(true);
    try {
      const { data } = await api.put<PreRegistro>(`/pre-registro-aluno/${editando.id}`, {
        nome: formEditar.nome || null,
        cpf: cpfLimpo,
      });
      setRegistros((prev) => prev.map((r) => (r.id === editando.id ? data : r)));
      setEditando(null);
    } catch (err: any) {
      setErroEditar(err.response?.data?.error || "Erro ao salvar.");
    } finally {
      setSalvando(false);
    }
  }

  // ——— EXCLUSÃO ———

  async function handleDeletar(id: number) {
    const ok = await confirmar({
      titulo: "Remover pré-registro",
      mensagem: "Deseja remover este pré-registro?",
      confirmar: "Remover",
      cancelar: "Cancelar",
      perigo: true,
    });
    if (!ok) return;
    try {
      await api.delete(`/pre-registro-aluno/${id}`);
      setRegistros((prev) => prev.filter((r) => r.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.error || "Erro ao remover.");
    }
  }

  // ——— IMPORTAÇÃO EXCEL ———

  function handleSelecionarArquivo(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    setMsgImport(null);

    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const buffer = ev.target?.result;
        const workbook = XLSX.read(buffer, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: null });

        if (rows.length === 0) {
          setMsgImport({ tipo: "erro", texto: "Planilha vazia." });
          return;
        }

        // validação das colunas (case-insensitive)
        const colunas = Object.keys(rows[0]).map((c) => c.toLowerCase());
        const temCpf  = colunas.includes("cpf");
        const temNome = colunas.includes("nome");

        if (!temCpf || !temNome) {
          const faltando = [!temCpf && "cpf", !temNome && "nome"].filter(Boolean).join(" e ");
          setMsgImport({ tipo: "erro", texto: `Coluna(s) obrigatória(s) não encontrada(s): ${faltando}.` });
          return;
        }

        // envia para a API
        setImportando(true);
        const formData = new FormData();
        formData.append("arquivo", arquivo);
        const { data } = await api.post<{ importados: number; total: number }>(
          "/pre-registro-aluno/importar",
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        setMsgImport({ tipo: "sucesso", texto: `${data.importados} de ${data.total} registros importados com sucesso.` });
        carregar();
      } catch (err: any) {
        setMsgImport({ tipo: "erro", texto: err.response?.data?.error || "Erro ao importar arquivo." });
      } finally {
        setImportando(false);
        if (inputFileRef.current) inputFileRef.current.value = "";
      }
    };
    reader.readAsArrayBuffer(arquivo);
  }

  return (
    <main className="ge-container">

      {/* CABEÇALHO */}
      <header className="ge-header" data-reveal>
        <div>
          <h1>Pré-Registro de Alunos</h1>
          <p>Gerencie os CPFs autorizados a criar conta no portal.</p>
        </div>
        <div className="pre-header-acoes">
          <button className="btn-ge-secundario" onClick={() => inputFileRef.current?.click()} disabled={importando}>
            <Upload size={17} />
            {importando ? "Importando..." : "Importar Excel"}
          </button>
          <input
            ref={inputFileRef}
            type="file"
            accept=".xlsx,.xls"
            style={{ display: "none" }}
            onChange={handleSelecionarArquivo}
          />
          <button className="btn-ge-primario" onClick={abrirModalCriar}>
            <Plus size={18} />
            Cadastrar
          </button>
        </div>
      </header>

      {/* FEEDBACK IMPORTAÇÃO */}
      {msgImport && (
        <div className={`pre-msg ${msgImport.tipo === "sucesso" ? "pre-msg-sucesso" : "ge-erro"}`}>
          {msgImport.texto}
          <button className="pre-msg-fechar" onClick={() => setMsgImport(null)}><X size={14} /></button>
        </div>
      )}

      {/* FILTRO */}
      <div className="ge-filtros" data-reveal style={{ transitionDelay: "0.08s" }}>
        <div className="ge-filtros-campos">
          <div className="campo-filtro">
            <label>Buscar</label>
            <input
              type="text"
              placeholder="Nome ou CPF..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
        </div>
        <div className="ge-filtros-acoes">
          <button type="button" className="btn-ge-secundario" onClick={() => setBusca("")}>
            <X size={16} /> Limpar
          </button>
          <button type="button" className="btn-ge-primario" onClick={() => {}}>
            <Search size={16} /> Buscar
          </button>
        </div>
      </div>

      {/* TABELA */}
      <div className="ge-tabela-wrapper" data-reveal style={{ transitionDelay: "0.15s" }}>
        {carregando ? (
          <div className="ge-vazio">Carregando registros...</div>
        ) : registrosFiltrados.length === 0 ? (
          <div className="ge-vazio">
            <ClipboardList size={40} opacity={0.3} />
            <span>Nenhum pré-registro encontrado.</span>
          </div>
        ) : (
          <table className="ge-tabela">
            <thead>
              <tr>
                <th>Nome</th>
                <th>CPF</th>
                <th>Status</th>
                <th>Cadastro</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {registrosFiltrados.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div className="td-nome">
                      <div className="empresa-avatar">
                        {(r.nome ?? "?").charAt(0).toUpperCase()}
                      </div>
                      <span>{r.nome ?? <span style={{ color: "#9ca3af" }}>—</span>}</span>
                    </div>
                  </td>
                  <td className="ge-codigo">{formatarCpf(r.cpf)}</td>
                  <td>
                    <span className={`ge-status ${r.ativo ? "ge-status-ativo" : "ge-status-inativo"}`}>
                      {r.ativo ? "Conta criada" : "Aguardando"}
                    </span>
                  </td>
                  <td>{formatarData(r.createdAt)}</td>
                  <td>
                    <div className="acoes-linha">
                      <button
                        className="btn-acao editar"
                        title="Editar"
                        onClick={() => abrirEditar(r)}
                        disabled={r.ativo}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="btn-acao desativar"
                        title="Remover"
                        onClick={() => handleDeletar(r.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ——— MODAL: CADASTRAR ——— */}
      {modalCriar && (
        <div className="ge-overlay" onClick={() => setModalCriar(false)}>
          <div className="ge-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ge-modal-header">
              <h2>Pré-Registrar Aluno</h2>
              <button className="btn-fechar-modal" onClick={() => setModalCriar(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCriar} className="ge-form">
              <div className="ge-campo">
                <label>Nome (opcional)</label>
                <input
                  type="text"
                  placeholder="Ex.: João da Silva"
                  value={formCriar.nome}
                  onChange={(e) => setFormCriar((f) => ({ ...f, nome: e.target.value }))}
                />
              </div>
              <div className="ge-campo">
                <label>CPF *</label>
                <input
                  type="text"
                  placeholder="000.000.000-00"
                  value={formCriar.cpf}
                  onChange={(e) => setFormCriar((f) => ({ ...f, cpf: formatarCpf(e.target.value) }))}
                  maxLength={14}
                  required
                />
              </div>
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
          <div className="ge-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ge-modal-header">
              <h2>Editar Pré-Registro</h2>
              <button className="btn-fechar-modal" onClick={() => setEditando(null)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSalvarEdicao} className="ge-form">
              <div className="ge-campo">
                <label>Nome (opcional)</label>
                <input
                  type="text"
                  value={formEditar.nome}
                  onChange={(e) => setFormEditar((f) => ({ ...f, nome: e.target.value }))}
                />
              </div>
              <div className="ge-campo">
                <label>CPF *</label>
                <input
                  type="text"
                  value={formEditar.cpf}
                  onChange={(e) => setFormEditar((f) => ({ ...f, cpf: formatarCpf(e.target.value) }))}
                  maxLength={14}
                  required
                />
              </div>
              {erroEditar && <p className="ge-erro">{erroEditar}</p>}
              <div className="ge-modal-footer">
                <button type="button" className="btn-ge-secundario" onClick={() => setEditando(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-ge-primario" disabled={salvando}>
                  {salvando ? "Salvando..." : "Salvar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </main>
  );
}
