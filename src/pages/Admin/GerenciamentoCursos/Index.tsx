import { useState, useEffect, useRef, type FormEvent, type ChangeEvent } from "react";
import { Plus, Upload, Download, Search, X, Pencil, Trash2, GraduationCap } from "lucide-react";
import * as XLSX from "xlsx";
import api from "../../../services/api";
import { baixarModeloCatalogo } from "../../../utils/modeloPlanilha";
import "../GerenciamentoEmpresas/Styles.css";

interface Curso {
  id: number;
  nome: string;
  identificador: string;
}

function gerarIdentificador(nome: string) {
  return nome
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, "_");
}

export default function GerenciamentoCursos() {
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [carregando, setCarregando] = useState(true);

  const [busca, setBusca] = useState("");
  const [buscaAtiva, setBuscaAtiva] = useState("");

  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<Curso | null>(null);
  const [form, setForm] = useState({ nome: "", identificador: "" });
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  const inputFileRef = useRef<HTMLInputElement>(null);
  const [importando, setImportando] = useState(false);
  const [msgImport, setMsgImport] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);

  useEffect(() => { carregar(); }, []);

  async function carregar() {
    setCarregando(true);
    try {
      const { data } = await api.get<Curso[]>("/cursos");
      setCursos(data);
    } catch {
      //
    } finally {
      setCarregando(false);
    }
  }

  const cursosFiltrados = cursos.filter((c) =>
    !buscaAtiva || c.nome.toLowerCase().includes(buscaAtiva.toLowerCase())
  );

  function handleBuscar(e: FormEvent) {
    e.preventDefault();
    setBuscaAtiva(busca);
  }

  function handleLimpar() {
    setBusca("");
    setBuscaAtiva("");
  }

  function abrirCriar() {
    setEditando(null);
    setForm({ nome: "", identificador: "" });
    setErro("");
    setModalAberto(true);
  }

  function abrirEditar(curso: Curso) {
    setEditando(curso);
    setForm({ nome: curso.nome, identificador: curso.identificador });
    setErro("");
    setModalAberto(true);
  }

  function handleNomeChange(nome: string) {
    setForm((f) => ({
      nome,
      identificador: editando ? f.identificador : gerarIdentificador(nome),
    }));
  }

  async function handleSalvar(e: FormEvent) {
    e.preventDefault();
    setErro("");
    setSalvando(true);
    try {
      if (editando) {
        const { data } = await api.put(`/cursos/${editando.id}`, form);
        setCursos((prev) => prev.map((c) => (c.id === editando.id ? data : c)));
      } else {
        const { data } = await api.post("/cursos", form);
        setCursos((prev) => [...prev, data].sort((a, b) => a.nome.localeCompare(b.nome)));
      }
      setModalAberto(false);
    } catch (err: any) {
      setErro(err.response?.data?.error || "Erro ao salvar curso.");
    } finally {
      setSalvando(false);
    }
  }

  function handleSelecionarArquivo(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    setMsgImport(null);

    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const workbook = XLSX.read(ev.target?.result, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: null });

        if (!rows.length) { setMsgImport({ tipo: "erro", texto: "Planilha vazia." }); return; }

        const colunas = Object.keys(rows[0]).map((c) => c.toLowerCase());
        if (!colunas.includes("nome")) {
          setMsgImport({ tipo: "erro", texto: 'Coluna obrigatória não encontrada: "nome".' });
          return;
        }

        setImportando(true);
        const formData = new FormData();
        formData.append("arquivo", arquivo);
        const { data } = await api.post<{ importados: number; total: number }>(
          "/cursos/importar", formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        setMsgImport({ tipo: "sucesso", texto: `${data.importados} de ${data.total} cursos importados com sucesso.` });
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

  async function handleExcluir(curso: Curso) {
    if (!window.confirm(`Excluir o curso "${curso.nome}"? Alunos e vagas com este curso não serão afetados.`)) return;
    try {
      await api.delete(`/cursos/${curso.id}`);
      setCursos((prev) => prev.filter((c) => c.id !== curso.id));
    } catch (err: any) {
      alert(err.response?.data?.error || "Erro ao excluir curso.");
    }
  }

  return (
    <main className="ge-container">

      {/* CABEÇALHO */}
      <header className="ge-header" data-reveal>
        <div>
          <h1>Cursos Técnicos</h1>
          <p>Gerencie os cursos disponíveis para alunos e vagas no portal.</p>
        </div>
        <div className="ge-import-acoes">
          <button
            className="btn-ge-secundario"
            onClick={() => baixarModeloCatalogo({ arquivo: "modelo_cursos.xlsx", aba: "Cursos", item: "curso", exemplo: "Técnico em Informática" })}
            title="Baixar a planilha modelo para importação"
          >
            <Download size={17} />
            Baixar modelo
          </button>
          <button className="btn-ge-secundario" onClick={() => inputFileRef.current?.click()} disabled={importando}>
            <Upload size={17} />
            {importando ? "Importando..." : "Importar Excel"}
          </button>
          <input ref={inputFileRef} type="file" accept=".xlsx,.xls" style={{ display: "none" }} onChange={handleSelecionarArquivo} />
          <button className="btn-ge-primario" onClick={abrirCriar}>
            <Plus size={18} />
            Novo Curso
          </button>
        </div>
      </header>

      {/* FEEDBACK IMPORTAÇÃO */}
      {msgImport && (
        <div className={`ge-msg-import ${msgImport.tipo === "sucesso" ? "ge-msg-sucesso" : "ge-msg-erro-import"}`}>
          {msgImport.texto}
          <button className="ge-msg-fechar" onClick={() => setMsgImport(null)}><X size={14} /></button>
        </div>
      )}

      {/* FILTRO */}
      <form className="ge-filtros" onSubmit={handleBuscar} data-reveal style={{ transitionDelay: "0.08s" }}>
        <div className="ge-filtros-campos">
          <div className="campo-filtro">
            <label>Nome do curso</label>
            <input
              type="text"
              placeholder="Buscar por nome..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
        </div>
        <div className="ge-filtros-acoes">
          <button type="submit" className="btn-ge-primario">
            <Search size={16} />
            Buscar
          </button>
          <button type="button" className="btn-ge-secundario" onClick={handleLimpar}>
            <X size={16} />
            Limpar
          </button>
        </div>
      </form>

      {/* TABELA */}
      <div className="ge-tabela-wrapper" data-reveal style={{ transitionDelay: "0.15s" }}>
        {carregando ? (
          <div className="ge-vazio">Carregando cursos...</div>
        ) : cursosFiltrados.length === 0 ? (
          <div className="ge-vazio">
            <GraduationCap size={40} opacity={0.3} />
            <span>Nenhum curso encontrado.</span>
          </div>
        ) : (
          <table className="ge-tabela">
            <colgroup>
              <col style={{ width: "45%" }} />
              <col style={{ width: "35%" }} />
              <col style={{ width: "20%" }} />
            </colgroup>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Identificador</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {cursosFiltrados.map((curso) => (
                <tr key={curso.id}>
                  <td>
                    <div className="td-nome">
                      <div className="empresa-avatar">
                        {curso.nome.charAt(0).toUpperCase()}
                      </div>
                      <span>{curso.nome}</span>
                    </div>
                  </td>
                  <td>
                    <code className="ge-codigo">{curso.identificador}</code>
                  </td>
                  <td>
                    <div className="acoes-linha">
                      <button
                        className="btn-acao editar"
                        title="Editar curso"
                        onClick={() => abrirEditar(curso)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="btn-acao desativar"
                        title="Excluir curso"
                        onClick={() => handleExcluir(curso)}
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

      {/* MODAL CRIAR / EDITAR */}
      {modalAberto && (
        <div className="ge-overlay" onClick={() => setModalAberto(false)}>
          <div className="ge-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ge-modal-header">
              <h2>{editando ? "Editar Curso" : "Novo Curso"}</h2>
              <button className="btn-fechar-modal" onClick={() => setModalAberto(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSalvar} className="ge-form">
              <div className="ge-campo">
                <label>Nome *</label>
                <input
                  type="text"
                  placeholder="Ex.: Informática"
                  value={form.nome}
                  onChange={(e) => handleNomeChange(e.target.value)}
                  autoFocus
                  required
                />
              </div>

              <div className="ge-campo">
                <label>Identificador *</label>
                <input
                  type="text"
                  placeholder="Ex.: informatica"
                  value={form.identificador}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, identificador: e.target.value.toLowerCase().replace(/\s+/g, "_") }))
                  }
                  required
                />
                <span className="ge-hint">
                  Gerado automaticamente — somente letras minúsculas, números e underscore.
                </span>
              </div>

              {erro && <p className="ge-erro">{erro}</p>}

              <div className="ge-modal-footer">
                <button type="button" className="btn-ge-secundario" onClick={() => setModalAberto(false)}>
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
