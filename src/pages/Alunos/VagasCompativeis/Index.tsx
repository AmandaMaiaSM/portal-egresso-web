import { useState, useEffect } from "react";
import { Briefcase } from "lucide-react";
import toast from "react-hot-toast";
import BuscadePesquisa from "../../../components/BuscadePesquisa/Index";
import { SkeletonCards } from "../../../components/Skeleton/Index";
import EmptyState from "../../../components/EmptyState/Index";
import VagaDetalheModal from "../../../components/VagaDetalheModal/Index";
import type { VagaDetalhe } from "../../../types/vaga";
import api from "../../../services/api";
import "./Styles.css";

export default function VagasCompativeis() {
  const [busca, setBusca] = useState("");
  const [filtroSetor, setFiltroSetor] = useState("");
  const [filtroModalidade, setFiltroModalidade] = useState("");
  const [vagas, setVagas] = useState<VagaDetalhe[]>([]);
  const [candidatadas, setCandidatadas] = useState<number[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [vagaDetalhe, setVagaDetalhe] = useState<VagaDetalhe | null>(null);
  const [candidatando, setCandidatando] = useState(false);

  // candidaturas já feitas (para desabilitar o botão) — uma vez
  useEffect(() => {
    api
      .get<{ vaga_id: number }[]>("/candidaturas/minhas")
      .then((res) => setCandidatadas(res.data.map((c) => c.vaga_id)))
      .catch(() => setCandidatadas([]));
  }, []);

  // vagas compatíveis com filtros server-side (título, setor, modalidade)
  useEffect(() => {
    setCarregando(true);
    const params = new URLSearchParams();
    if (busca) params.set("q", busca);
    if (filtroSetor) params.set("setor", filtroSetor);
    if (filtroModalidade) params.set("modalidade", filtroModalidade);

    api
      .get<VagaDetalhe[]>(`/vagas/compativeis?${params.toString()}`)
      .then((res) => setVagas(res.data))
      .catch(() => setVagas([]))
      .finally(() => setCarregando(false));
  }, [busca, filtroSetor, filtroModalidade]);

  const candidatar = async (vagaId: number) => {
    setCandidatando(true);
    try {
      await api.post("/candidaturas", { vaga_id: vagaId });
      setCandidatadas((prev) => [...prev, vagaId]);
      setVagaDetalhe(null);
      toast.success("Candidatura realizada com sucesso!");
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Não foi possível concluir a candidatura.";
      toast.error(msg);
    } finally {
      setCandidatando(false);
    }
  };

  return (
    <section className="vagas-page">
      <header className="vagas-header-topo">
        <h1>Vagas Compatíveis</h1>
      </header>

      <hr className="divisor-perfil" />

      <BuscadePesquisa
        placeholder="Buscar vagas por título..."
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
      />

      {/* FILTROS */}
      <div className="vagas-filtros">
        <input
          type="text"
          placeholder="Filtrar por setor..."
          value={filtroSetor}
          onChange={(e) => setFiltroSetor(e.target.value)}
        />
        <select value={filtroModalidade} onChange={(e) => setFiltroModalidade(e.target.value)}>
          <option value="">Todas as modalidades</option>
          <option value="presencial">Presencial</option>
          <option value="remoto">Remoto</option>
          <option value="hibrido">Híbrido</option>
        </select>
      </div>

      <div className="vagas-lista-container">
        {carregando ? (
          <SkeletonCards quantidade={4} />
        ) : vagas.length > 0 ? (
          vagas.map((vaga) => {
            const empresaNome = vaga.empresa?.nome || "Empresa";
            const jaCandidatou = candidatadas.includes(vaga.id);
            return (
              <div key={vaga.id} className="vaga-item-completo dashboard-card-bg">
                <div className="vaga-info-principal">
                  <div className="vaga-avatar-empresa">{empresaNome.charAt(0)}</div>
                  <div>
                    <h4>{vaga.titulo}</h4>
                    <p className="vaga-empresa-nome">
                      {empresaNome}
                      {vaga.setor ? ` • ${vaga.setor}` : ""}
                    </p>
                  </div>
                </div>

                <div className="vaga-tags">
                  {vaga.curso && <span className="tag-skill">{vaga.curso}</span>}
                  {vaga.modalidade && <span className="tag-skill">{vaga.modalidade}</span>}
                </div>

                <div className="vaga-acoes">
                  <button className="btn-ver-detalhes-vaga" onClick={() => setVagaDetalhe(vaga)}>
                    Ver detalhes
                  </button>
                  <button
                    className="btn-candidatar"
                    onClick={() => candidatar(vaga.id)}
                    disabled={jaCandidatou || candidatando}
                  >
                    {jaCandidatou ? "Candidatura enviada" : "Candidatar-se"}
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <EmptyState
            icone={<Briefcase size={40} />}
            titulo="Nenhuma vaga compatível"
            descricao="Não há vagas para o seu curso com esses filtros. Tente ajustar a busca."
          />
        )}
      </div>

      {vagaDetalhe && (
        <VagaDetalheModal
          vaga={vagaDetalhe}
          jaCandidatou={candidatadas.includes(vagaDetalhe.id)}
          candidatando={candidatando}
          onCandidatar={candidatar}
          onFechar={() => setVagaDetalhe(null)}
        />
      )}
    </section>
  );
}
