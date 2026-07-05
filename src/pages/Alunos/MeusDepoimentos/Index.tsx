import { useState, useEffect } from "react";
import { Pencil } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../../services/api";
import "./Styles.css";

const LIMITE = 10;

interface Depoimento {
  id: number;
  texto: string;
  aprovado: boolean;
  createdAt: string;
}

export default function MeusDepoimentos() {
  const [depoimentos, setDepoimentos] = useState<Depoimento[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [formAberto, setFormAberto] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [texto, setTexto] = useState("");
  const [salvando, setSalvando] = useState(false);

  const carregar = () => {
    setCarregando(true);
    setErro(null);
    api.get<Depoimento[]>("/depoimentos/meus")
      .then(({ data }) => setDepoimentos(data))
      .catch((err) => {
        const status = err.response?.status;
        const data = err.response?.data;
        const backendMsg = typeof data === "object" ? data?.error : null;
        const msg = backendMsg
          || (status ? `Erro ${status} ao carregar depoimentos.` : "Servidor não respondeu.");
        setErro(msg);
        toast.error(msg);
      })
      .finally(() => setCarregando(false));
  };

  useEffect(() => { carregar(); }, []);

  const abrirNovo = () => {
    setEditandoId(null);
    setTexto("");
    setFormAberto(true);
  };

  const abrirEditar = (dep: Depoimento) => {
    setEditandoId(dep.id);
    setTexto(dep.texto);
    setFormAberto(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelar = () => {
    setFormAberto(false);
    setEditandoId(null);
    setTexto("");
  };

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!texto.trim()) return;
    setSalvando(true);
    try {
      if (editandoId) {
        await api.put(`/depoimentos/${editandoId}/meu`, { texto });
        toast.success("Depoimento atualizado.");
      } else {
        await api.post("/depoimentos", { texto });
        toast.success("Depoimento enviado para aprovação.");
      }
      cancelar();
      carregar();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Erro ao salvar depoimento.");
    } finally {
      setSalvando(false);
    }
  };

  const atingiuLimite = depoimentos.length >= LIMITE;

  return (
    <section className="dep-page">
      <header className="dep-header">
        <div>
          <h1>Meus Depoimentos</h1>
          <p>Compartilhe sua experiência como egresso do IEMA.</p>
        </div>
        <div className="dep-header-acoes">
          <span className="dep-contador-total">
            {depoimentos.length}/{LIMITE} depoimentos
          </span>
          {!formAberto && (
            <button
              className="btn-primario"
              onClick={abrirNovo}
              disabled={atingiuLimite}
              title={atingiuLimite ? `Limite de ${LIMITE} depoimentos atingido` : ""}
            >
              + Novo Depoimento
            </button>
          )}
        </div>
      </header>

      <hr className="divisor-perfil" />

      {erro && (
        <div className="config-feedback erro">{erro}</div>
      )}

      {/* FORMULÁRIO */}
      {formAberto && (
        <form onSubmit={handleSalvar}>
          <article className="dashboard-card-bg dep-form-card">
            <h3 className="titulo-bloco">
              {editandoId ? "Editar Depoimento" : "Novo Depoimento"}
            </h3>
            <p className="texto-informativo">
              {editandoId
                ? "Edite o texto do seu depoimento. A edição só é permitida enquanto estiver pendente de aprovação."
                : "Escreva sobre sua experiência no IEMA. Seu depoimento será enviado para aprovação do administrador antes de ser publicado."}
            </p>
            <div className="form-group">
              <label>Texto do depoimento</label>
              <textarea
                className="input-field dep-textarea"
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                maxLength={600}
                rows={5}
                placeholder="Conte sua experiência como egresso do IEMA..."
                required
                autoFocus
              />
              <span className="dep-contador-texto">{texto.length}/600</span>
            </div>
            <div className="dep-form-footer">
              <button type="button" className="btn-secundario-outline" onClick={cancelar}>
                Cancelar
              </button>
              <button
                type="submit"
                className="btn-primario"
                disabled={salvando || !texto.trim()}
              >
                {salvando
                  ? "Enviando..."
                  : editandoId
                  ? "Salvar Alterações"
                  : "Enviar para Aprovação"}
              </button>
            </div>
          </article>
        </form>
      )}

      {/* LISTA */}
      {carregando ? (
        <p className="dep-carregando">Carregando depoimentos...</p>
      ) : depoimentos.length === 0 ? (
        <div className="dep-vazio">
          <p>Você ainda não enviou nenhum depoimento.</p>
          {!formAberto && (
            <button className="btn-primario" onClick={abrirNovo}>
              Enviar meu primeiro depoimento
            </button>
          )}
        </div>
      ) : (
        <div className="dep-lista">
          {depoimentos.map((dep) => (
            <article key={dep.id} className="dashboard-card-bg dep-card">
              <div className="dep-card-topo">
                <span className={`dep-badge ${dep.aprovado ? "dep-badge-pub" : "dep-badge-pend"}`}>
                  {dep.aprovado ? "Publicado" : "Pendente de aprovação"}
                </span>
                {!dep.aprovado && (
                  <button
                    className="dep-btn-editar"
                    title="Editar depoimento"
                    onClick={() => abrirEditar(dep)}
                  >
                    <Pencil size={14} />
                    Editar
                  </button>
                )}
              </div>
              <p className="dep-texto">{dep.texto}</p>
              <span className="dep-data">
                Enviado em {new Date(dep.createdAt).toLocaleDateString("pt-BR")}
              </span>
            </article>
          ))}
        </div>
      )}

      {atingiuLimite && !formAberto && (
        <p className="dep-limite-aviso">
          Você atingiu o limite de {LIMITE} depoimentos.
        </p>
      )}
    </section>
  );
}
