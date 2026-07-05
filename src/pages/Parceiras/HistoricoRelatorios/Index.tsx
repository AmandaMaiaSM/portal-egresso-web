import { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import api from "../../../services/api";
import "./Styles.css";

interface Emprego {
  id: number;
  data_contratacao: string | null;
  data_desligamento: string | null;
  aluno?: { id: number; nome: string } | null;
  vaga?: { id: number; titulo: string } | null;
}

interface Vaga {
  id: number;
  titulo: string;
  status: string;
  candidaturas_atuais: number;
}

const HistoricoRelatorios = () => {
  const [contratacoes, setContratacoes] = useState<Emprego[]>([]);
  const [vagas, setVagas] = useState<Vaga[]>([]);
  const [carregando, setCarregando] = useState(true);

  // Contratações reais da empresa logada + suas vagas.
  useEffect(() => {
    Promise.all([
      api.get<Emprego[]>("/empregos/empresa").then((r) => r.data).catch(() => []),
      api.get<Vaga[]>("/vagas").then((r) => r.data).catch(() => []),
    ])
      .then(([emp, vgs]) => {
        setContratacoes(emp);
        setVagas(vgs);
      })
      .finally(() => setCarregando(false));
  }, []);

  // Métricas reais.
  const totalContratacoes = contratacoes.length;
  const vagasEncerradas = vagas.filter((v) => v.status === "encerrada").length;
  const efetividadeMedia =
    vagasEncerradas === 0
      ? 0
      : Math.round((totalContratacoes / vagasEncerradas) * 100);

  // Comparativo candidatos x contratações por vaga (para o gráfico).
  const dadosGrafico = useMemo(() => {
    const contratadosPorVaga = contratacoes.reduce<Record<number, number>>(
      (acc, e) => {
        const vagaId = e.vaga?.id;
        if (vagaId) acc[vagaId] = (acc[vagaId] || 0) + 1;
        return acc;
      },
      {}
    );

    return vagas.map((v) => ({
      vaga: v.titulo.length > 18 ? v.titulo.slice(0, 18) + "…" : v.titulo,
      Candidatos: v.candidaturas_atuais,
      Contratações: contratadosPorVaga[v.id] || 0,
    }));
  }, [vagas, contratacoes]);

  return (
    <div className="pagina-wrapper-HR">
      <main className="main-content-HR">
        {/* Cabeçalho */}
        <header className="secao-header-HR">
          <div className="titulo-container-HR">
            <h1>Histórico e Relatórios</h1>
          </div>
        </header>

        {/* Dashboard de Métricas */}
        <section className="dashboard-metrics-HR">
          <div className="metric-card-HR">
            <h4>Total de Contratações</h4>
            <span className="valor-HR">{totalContratacoes}</span>
          </div>

          <div className="metric-card-HR">
            <h4>Vagas Encerradas</h4>
            <span className="valor-HR">{vagasEncerradas}</span>
          </div>

          <div className="metric-card-HR">
            <h4>Efetividade Média</h4>
            <span className="valor-HR">{efetividadeMedia}%</span>
          </div>
        </section>

        {/* Histórico de Contratações */}
        <section className="historico-secao-HR">
          <h3>Registro de Contratações</h3>

          <div className="tabela-container-HR">
            <table className="tabela-estilizada-HR">
              <thead>
                <tr>
                  <th>Aluno</th>
                  <th>Vaga Originária</th>
                  <th>Data de Início</th>
                  <th>Status Atual</th>
                </tr>
              </thead>

              <tbody>
                {carregando && (
                  <tr>
                    <td colSpan={4}>Carregando...</td>
                  </tr>
                )}

                {!carregando && contratacoes.length === 0 && (
                  <tr>
                    <td colSpan={4}>Nenhuma contratação registrada ainda.</td>
                  </tr>
                )}

                {contratacoes.map((item) => {
                  const ativo = !item.data_desligamento;
                  return (
                    <tr key={item.id}>
                      <td>{item.aluno?.nome || "—"}</td>
                      <td>{item.vaga?.titulo || "—"}</td>
                      <td>
                        {item.data_contratacao
                          ? new Date(item.data_contratacao).toLocaleDateString(
                              "pt-BR"
                            )
                          : "—"}
                      </td>
                      <td>
                        <span
                          className={
                            ativo ? "badge-sucesso-HR" : "badge-encerrado-HR"
                          }
                        >
                          {ativo ? "Ativo" : "Encerrado"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Relatórios / Gráficos */}
        <section className="relatorios-performance-HR">
          <h3>Desempenho das Vagas</h3>
          {dadosGrafico.length === 0 ? (
            <div className="grafico-placeholder-HR">
              <p>Cadastre vagas para visualizar o comparativo.</p>
            </div>
          ) : (
            <div style={{ width: "100%", height: 320 }}>
              <ResponsiveContainer>
                <BarChart data={dadosGrafico}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="vaga" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Candidatos" fill="#94a3b8" />
                  <Bar dataKey="Contratações" fill="#16a34a" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default HistoricoRelatorios;
