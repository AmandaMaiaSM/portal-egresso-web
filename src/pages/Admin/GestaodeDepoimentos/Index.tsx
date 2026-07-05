import { useState, useEffect } from "react";
import { Trash2 } from "lucide-react";

import toast from "react-hot-toast";
import BuscadePesquisa from "../../../components/BuscadePesquisa/Index";
import Paginacao from "../../../components/Paginacao/Index";
import { useConfirm } from "../../../components/ConfirmDialog/Index";
import type { Paginado } from "../../../types/paginacao";
import api from "../../../services/api";
import "./Styles.css";

const POR_PAGINA = 8;

interface Depoimento {
  id: number;
  texto: string;
  foto_url: string | null;
  aprovado: boolean;
  aluno?: { nome: string; curso: string | null; avatar_url: string | null };
}

export default function GestaoDepoimentos() {
  const confirmar = useConfirm();
  const [depoimentos, setDepoimentos] = useState<Depoimento[]>([]);
  const [busca, setBusca] = useState("");

  // paginação server-side
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [refresh, setRefresh] = useState(0);

  // Lista os depoimentos (pendentes + aprovados) com busca e paginação no servidor.
  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", String(POR_PAGINA));
    if (busca) params.set("q", busca);

    api
      .get<Paginado<Depoimento>>(`/depoimentos/admin?${params.toString()}`)
      .then((res) => {
        setDepoimentos(res.data.data);
        setTotalPages(res.data.totalPages);
        setTotal(res.data.total);
      })
      .catch(() => {
        setDepoimentos([]);
        setTotalPages(1);
        setTotal(0);
      });
  }, [page, busca, refresh]);

  const recarregar = () => setRefresh((r) => r + 1);

  // Aprova ou volta para pendente.
  async function definirAprovacao(id: number, aprovado: boolean) {
    try {
      await api.put(`/depoimentos/${id}`, { aprovado });
      recarregar();
      toast.success(aprovado ? "Depoimento aprovado." : "Depoimento despublicado.");
    } catch {
      toast.error("Não foi possível atualizar o depoimento.");
    }
  }

  async function removerDepoimento(id: number) {
    const ok = await confirmar({
      titulo: "Excluir depoimento",
      mensagem: "Excluir este depoimento permanentemente?",
      confirmar: "Excluir",
      perigo: true,
    });
    if (!ok) return;
    try {
      await api.delete(`/depoimentos/${id}`);
      recarregar();
      toast.success("Depoimento excluído.");
    } catch {
      toast.error("Não foi possível excluir o depoimento.");
    }
  }

  return (
    <main className="dashboard-grid-depoimentos">
      <header className="dashboard-header-depoimentos">
        <div>
          <h1>Gestão de Depoimentos</h1>
          <p>Modere os depoimentos enviados pelos egressos.</p>
        </div>
      </header>

      <section className="main-content-depoimentos">
        <div className="card-container-depoimentos">
          <BuscadePesquisa
            placeholder="Buscar por nome..."
            value={busca}
            onChange={(e) => { setBusca(e.target.value); setPage(1); }}
          />

          <h3>Depoimentos Recebidos</h3>

          <div className="lista-depoimentos">
            {depoimentos.length === 0 && (
              <p>Nenhum depoimento recebido.</p>
            )}

            {depoimentos.map((dep) => (
              <div key={dep.id} className="depoimento-item">
                {(dep.foto_url || dep.aluno?.avatar_url) && (
                  <img
                    src={dep.foto_url || dep.aluno?.avatar_url || ""}
                    alt={dep.aluno?.nome || "Egresso"}
                  />
                )}

                <div className="info-depoimento">
                  <strong>{dep.aluno?.nome || "Egresso IEMA"}</strong>
                  <span>{dep.aluno?.curso || ""}</span>
                  <p>{dep.texto}</p>

                  <span className={dep.aprovado ? "status-publicado" : "status-rascunho"}>
                    {dep.aprovado ? "Aprovado" : "Pendente"}
                  </span>
                </div>

                <div className="acoes-depoimento">
                  {!dep.aprovado ? (
                    <button
                      onClick={() => definirAprovacao(dep.id, true)}
                      className="btn-publicar"
                    >
                      Aprovar
                    </button>
                  ) : (
                    <button
                      onClick={() => definirAprovacao(dep.id, false)}
                      className="btn-arquivar"
                    >
                      Despublicar
                    </button>
                  )}

                  <button
                    onClick={() => removerDepoimento(dep.id)}
                    className="btn-remover"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Paginacao page={page} totalPages={totalPages} total={total} onChange={setPage} />
        </div>
      </section>
    </main>
  );
}
