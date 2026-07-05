import { useEffect, useState } from "react";
import api from "../../../services/api";
import Paginacao from "../../../components/Paginacao/Index";
import StatusCandidatura from "../../../components/StatusCandidatura/Index";
import EmptyState from "../../../components/EmptyState/Index";
import { ETAPAS_CONFIG, ETAPA_REPROVADO, type CandidaturaStatus } from "../../../constants/candidaturaStatus";
import type { Paginado } from "../../../types/paginacao";
import "./Styles.css";

const POR_PAGINA = 12;

interface CandidaturaAdmin {
  id: number;
  etapa: CandidaturaStatus;
  createdAt: string;
  aluno?: { nome: string; email: string; curso: string | null };
  vaga?: { titulo: string; empresa?: { nome: string } | null };
}

export default function CandidaturasAdmin() {
  const [lista, setLista] = useState<CandidaturaAdmin[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [etapa, setEtapa] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setCarregando(true);
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", String(POR_PAGINA));
    if (etapa) params.set("etapa", etapa);

    api
      .get<Paginado<CandidaturaAdmin>>(`/candidaturas?${params.toString()}`)
      .then((res) => {
        setLista(res.data.data);
        setTotalPages(res.data.totalPages);
        setTotal(res.data.total);
      })
      .catch(() => {
        setLista([]);
        setTotalPages(1);
        setTotal(0);
      })
      .finally(() => setCarregando(false));
  }, [page, etapa]);

  return (
    <main className="cand-admin">
      <header className="cand-admin-header">
        <div>
          <h1>Candidaturas</h1>
          <p>Visão geral de todas as candidaturas do portal.</p>
        </div>
        <select
          className="cand-admin-filtro"
          value={etapa}
          onChange={(e) => { setEtapa(e.target.value); setPage(1); }}
        >
          <option value="">Todas as etapas</option>
          {ETAPAS_CONFIG.map((et) => (
            <option key={et.chave} value={et.chave}>{et.rotulo}</option>
          ))}
          <option value={ETAPA_REPROVADO}>Reprovado</option>
        </select>
      </header>

      <div className="cand-admin-tabela-wrap">
        {carregando ? (
          <p className="cand-admin-carregando">Carregando...</p>
        ) : lista.length === 0 ? (
          <EmptyState titulo="Nenhuma candidatura" descricao="Não há candidaturas para o filtro selecionado." />
        ) : (
          <table className="cand-admin-tabela">
            <thead>
              <tr>
                <th>Aluno</th>
                <th>Curso</th>
                <th>Vaga</th>
                <th>Empresa</th>
                <th>Etapa</th>
                <th>Data</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((c) => (
                <tr key={c.id}>
                  <td>{c.aluno?.nome || "—"}</td>
                  <td>{c.aluno?.curso || "—"}</td>
                  <td>{c.vaga?.titulo || "—"}</td>
                  <td>{c.vaga?.empresa?.nome || "—"}</td>
                  <td><StatusCandidatura status={c.etapa} perspectiva="empresa" /></td>
                  <td>{new Date(c.createdAt).toLocaleDateString("pt-BR")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!carregando && <Paginacao page={page} totalPages={totalPages} total={total} onChange={setPage} />}
    </main>
  );
}
