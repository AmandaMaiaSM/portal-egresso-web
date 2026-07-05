import "./Styles.css";
import { useState, useEffect } from "react";
import { Pencil } from "lucide-react";
import toast from "react-hot-toast";
import BuscadePesquisa from "../../../components/BuscadePesquisa/Index";
import StatusCandidatura from "../../../components/StatusCandidatura/Index";
import VagaDetalheModal from "../../../components/VagaDetalheModal/Index";
import Curriculo from "../Curriculo/Index";
import { type CandidaturaStatus } from "../../../constants/candidaturaStatus";
import type { VagaDetalhe } from "../../../types/vaga";
import api from "../../../services/api";

type VagaAPI = VagaDetalhe;

type CandidaturaAPI = {
  id: number;
  vaga_id: number;
  etapa: CandidaturaStatus;
  createdAt: string;
  vaga?: { titulo: string; setor: string | null; empresa?: { nome: string } | null };
};

export default function PainelAlunoDashboard() {
  const [busca, setBusca] = useState("");
  const [aba, setAba] = useState<"visao" | "editar">("visao");
  const [habilidadesCount, setHabilidadesCount] = useState(0);

  const [aluno, setAluno] = useState({
    id: 0, nome: "", curso: "", bio: "", foto: "",
    ano_formatura: null as number | null,
    linkedin: "", portfolio: "", curso_id: null as number | null,
  });

  const [vagas, setVagas] = useState<VagaAPI[]>([]);
  const [candidaturas, setCandidaturas] = useState<CandidaturaAPI[]>([]);
  const [candidatadas, setCandidatadas] = useState<number[]>([]);

  // modal detalhe da vaga
  const [vagaDetalhe, setVagaDetalhe] = useState<VagaAPI | null>(null);
  const [candidatando, setCandidatando] = useState(false);

  // Carrega perfil, vagas recomendadas e candidaturas do aluno logado.
  useEffect(() => {
    api.get("/users/me").then((res) => {
      const u = res.data;
      setAluno({
        id: u.id,
        nome: u.nome,
        curso: u.curso || "Egresso IEMA",
        bio: u.bio || "",
        foto: u.avatar_url || "",
        ano_formatura: u.ano_formatura ?? null,
        linkedin: u.linkedin || "",
        portfolio: u.portfolio || "",
        curso_id: u.curso_id ?? null,
      });
      try {
        const hs = u.habilidades ? JSON.parse(u.habilidades) : [];
        setHabilidadesCount(Array.isArray(hs) ? hs.length : 0);
      } catch {
        setHabilidadesCount(0);
      }
    });

    api
      .get<VagaAPI[]>("/vagas/compativeis")
      .then((res) => setVagas(res.data))
      .catch(() => setVagas([]));

    api
      .get<CandidaturaAPI[]>("/candidaturas/minhas")
      .then((res) => {
        setCandidaturas(res.data);
        setCandidatadas(res.data.map((c) => c.vaga_id));
      })
      .catch(() => setCandidaturas([]));
  }, []);

  // Converte a imagem escolhida em base64 e salva no avatar_url.
  const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setAluno((prev) => ({ ...prev, foto: base64 }));
      try {
        await api.put(`/users/${aluno.id}`, { avatar_url: base64 });
        toast.success("Foto atualizada.");
      } catch {
        toast.error("Não foi possível salvar a foto.");
      }
    };
    reader.readAsDataURL(arquivo);
  };

  // Candidata-se à vaga aberta no modal de detalhe.
  const candidatar = async (vagaId: number) => {
    setCandidatando(true);
    try {
      await api.post("/candidaturas", { vaga_id: vagaId });
      setCandidatadas((prev) => [...prev, vagaId]);
      setVagaDetalhe(null);
      toast.success("Candidatura realizada com sucesso!");
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Não foi possível concluir a candidatura.";
      toast.error(msg);
    } finally {
      setCandidatando(false);
    }
  };

  const vagasFiltradas = vagas.filter((vaga) =>
    vaga.titulo.toLowerCase().includes(busca.toLowerCase())
  );

  // completude do perfil (foto, bio, curso, formatura, links, habilidades)
  const camposPerfil = [
    !!aluno.foto, !!aluno.bio, !!aluno.curso_id, aluno.ano_formatura != null,
    !!aluno.linkedin, !!aluno.portfolio, habilidadesCount > 0,
  ];
  const completude = Math.round((camposPerfil.filter(Boolean).length / camposPerfil.length) * 100);

  return (
    <section className="dashboard-aluno">
      {/* HEADER */}
      <header className="dashboard-header">
        <BuscadePesquisa
          placeholder="Pesquisar vaga recomendada..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </header>

      {/* TABS + COMPLETUDE */}
      <div className="perfil-tabs">
        <button className={aba === "visao" ? "ativa" : ""} onClick={() => setAba("visao")}>Visão geral</button>
        <button className={aba === "editar" ? "ativa" : ""} onClick={() => setAba("editar")}>Editar perfil</button>
      </div>
      <div className="perfil-completude">
        <span className="completude-label">Perfil {completude}% completo</span>
        <div className="completude-bar">
          <div className="completude-fill" style={{ width: `${completude}%` }} />
        </div>
      </div>

      {aba === "editar" ? (
        <Curriculo />
      ) : (
      <>

      {/* PERFIL */}
      <header className="dashboard-topo" data-reveal>
        <div className="avatar-wrapper">
          {aluno.foto ? (
            <img className="avatar" src={aluno.foto} alt={aluno.nome} />
          ) : (
            <div className="avatar avatar-placeholder">
              {aluno.nome.charAt(0)}
            </div>
          )}

          <label className="btn-edit-foto">
            ✎
            <input type="file" accept="image/*" hidden onChange={handleFotoChange} />
          </label>
        </div>

        <div className="info-aluno">
          <h1 className="nome-aluno">{aluno.nome}</h1>
          <span className="badge-aluno">{aluno.curso}</span>
          {aluno.ano_formatura && (
            <span className="badge-aluno">Formatura: {aluno.ano_formatura}</span>
          )}
          {aluno.linkedin && (
            <a className="perfil-link" href={aluno.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          )}
          {aluno.portfolio && (
            <a className="perfil-link" href={aluno.portfolio} target="_blank" rel="noreferrer">Portfólio</a>
          )}
          <button className="btn-editar-perfil" onClick={() => setAba("editar")}>
            <Pencil size={14} /> Editar perfil
          </button>
        </div>
      </header>

      <hr className="divisor-perfil" />

      {/* BIO (somente leitura — edição fica no Currículo) */}
      <article className="dashboard-card-bg bio-card" data-reveal style={{ transitionDelay: "0.08s" }}>
        <div className="bio-header">
          <h3 className="titulo-bloco">Sobre mim</h3>
          <button className="btn-editar" onClick={() => setAba("editar")}>
            <Pencil size={13} /> Editar
          </button>
        </div>
        <p className="bio-texto">
          {aluno.bio || "Nenhuma biografia adicionada. Clique em Editar para preencher seu currículo."}
        </p>
      </article>

      {/* VAGAS */}
      <div className="dashboard-bloco">
        <h2 className="titulo-secao-perfil">Vagas recomendadas</h2>
        <div className="vagas-grid-cards">
          {vagasFiltradas.length === 0 && (
            <p>Nenhuma vaga compatível no momento.</p>
          )}
          {vagasFiltradas.slice(0, 6).map((vaga) => (
            <button
              key={vaga.id}
              type="button"
              className="vaga-card vaga-card-clicavel"
              onClick={() => setVagaDetalhe(vaga)}
            >
              <h4>{vaga.titulo}</h4>
              <p>{vaga.empresa?.nome || "Empresa"}</p>
              <span>{vaga.setor || "—"}</span>
              {candidatadas.includes(vaga.id) && (
                <span className="vaga-card-tag-enviada">Candidatura enviada</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* CANDIDATURAS */}
      <div className="dashboard-bloco">
        <h2 className="titulo-secao-perfil">Minhas candidaturas</h2>

        <div className="dashboard-card-bg no-padding">
          <div className="candidaturas-header">
            <span>Vaga</span>
            <span>Empresa</span>
            <span>Data</span>
            <span>Status</span>
          </div>

          {candidaturas.length === 0 && (
            <div className="candidaturas-linha">
              <span>Você ainda não se candidatou a nenhuma vaga.</span>
            </div>
          )}

          {candidaturas.map((item) => (
            <div key={item.id} className="candidaturas-linha">
              <span>{item.vaga?.titulo || "Vaga"}</span>
              <span>{item.vaga?.empresa?.nome || "—"}</span>
              <span>{new Date(item.createdAt).toLocaleDateString("pt-BR")}</span>
              <StatusCandidatura status={item.etapa} perspectiva="aluno" />
            </div>
          ))}
        </div>
      </div>

      {/* MODAL DETALHE DA VAGA */}
      {vagaDetalhe && (
        <VagaDetalheModal
          vaga={vagaDetalhe}
          jaCandidatou={candidatadas.includes(vagaDetalhe.id)}
          candidatando={candidatando}
          onCandidatar={candidatar}
          onFechar={() => setVagaDetalhe(null)}
        />
      )}
      </>
      )}
    </section>
  );
}
