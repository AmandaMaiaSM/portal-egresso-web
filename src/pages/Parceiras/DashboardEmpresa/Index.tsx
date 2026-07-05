import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line,
} from "recharts";
import api from "../../../services/api";
import "./Styles.css";

interface Vaga {
  id: number;
  titulo: string;
  status: string;
  candidaturas_atuais: number;
  limite_candidaturas: number;
}

interface Emprego {
  id: number;
}

interface FunilItem { etapa: string; rotulo: string; total: number; }
interface SerieItem { mes: string; total: number; }

export default function DashboardEmpresa() {
  const [vagas, setVagas] = useState<Vaga[]>([]);
  const [contratados, setContratados] = useState(0);
  const [funil, setFunil] = useState<FunilItem[]>([]);
  const [serie, setSerie] = useState<SerieItem[]>([]);
  const [meses, setMeses] = useState(6);

  // Carrega vagas da empresa e total de contratações.
  useEffect(() => {
    api.get<Vaga[]>("/vagas").then((res) => setVagas(res.data)).catch(() => {});
    api
      .get<Emprego[]>("/empregos/empresa")
      .then((res) => setContratados(res.data.length))
      .catch(() => setContratados(0));
  }, []);

  // funil + série temporal da empresa
  useEffect(() => {
    api
      .get<{ funil: FunilItem[]; serie: SerieItem[] }>(`/empresa/dashboard?meses=${meses}`)
      .then((res) => { setFunil(res.data.funil); setSerie(res.data.serie); })
      .catch(() => { setFunil([]); setSerie([]); });
  }, [meses]);

  // Indicadores calculados a partir das vagas reais.
  const vagasAtivas = vagas.filter((v) => v.status === "ativa").length;
  const novasCandidaturas = vagas.reduce(
    (soma, v) => soma + v.candidaturas_atuais,
    0
  );
  const vagasEmAlerta = vagas.filter(
    (v) =>
      v.limite_candidaturas > 0 &&
      v.candidaturas_atuais / v.limite_candidaturas >= 0.9
  );

  return (
    <section className="dashboard-empresa">
      {/* TÍTULO */}
      <header className="dashboard-header">
        <div>
          <h1>Dashboard da Empresa</h1>
          <p>Visão geral das suas vagas, candidaturas e contratações.</p>
        </div>
        <div className="dashboard-periodo">
          <label>Período:</label>
          <select value={meses} onChange={(e) => setMeses(Number(e.target.value))}>
            <option value={3}>Últimos 3 meses</option>
            <option value={6}>Últimos 6 meses</option>
            <option value={12}>Últimos 12 meses</option>
          </select>
        </div>
      </header>

      {/* INDICADORES */}
      <div className="dashboard-cards">
        <div className="card-indicador">
          <h3>{vagasAtivas}</h3>
          <span>Vagas Ativas</span>
        </div>

        <div className="card-indicador destaque">
          <h3>{novasCandidaturas}</h3>
          <span>Candidaturas Recebidas</span>
        </div>

        <div className="card-indicador sucesso">
          <h3>{contratados}</h3>
          <span>Total de Contratados</span>
        </div>

        <div className="card-indicador alerta">
          <h3>{vagasEmAlerta.length}</h3>
          <span>Vagas em Alerta</span>
        </div>
      </div>

      {/* GRÁFICOS */}
      <div className="dashboard-graficos">
        <div className="grafico-card">
          <h3>Funil de candidaturas</h3>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={funil}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="rotulo" fontSize={11} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: "#f3f4f6" }} />
                <Bar dataKey="total" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={34} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grafico-card">
          <h3>Candidaturas por mês</h3>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <LineChart data={serie}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="mes" fontSize={11} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="total" stroke="#16a34a" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* TABELAS */}
      <div className="dashboard-tabelas">
        {/* RESUMO DE VAGAS */}
        <div className="tabela-card">
          <h3>Minhas Vagas</h3>
          <table>
            <thead>
              <tr>
                <th>Vaga</th>
                <th>Candidatos</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {vagas.length === 0 && (
                <tr>
                  <td colSpan={3}>Nenhuma vaga cadastrada.</td>
                </tr>
              )}
              {vagas.map((vaga) => (
                <tr key={vaga.id}>
                  <td>{vaga.titulo}</td>
                  <td>
                    {vaga.candidaturas_atuais} / {vaga.limite_candidaturas}
                  </td>
                  <td>{vaga.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* VAGAS EM ALERTA */}
        <div className="tabela-card alerta">
          <h3>Vagas Próximas do Limite</h3>
          <ul>
            {vagasEmAlerta.length === 0 && <li>Nenhuma vaga em alerta.</li>}
            {vagasEmAlerta.map((vaga) => (
              <li key={vaga.id}>
                <strong>{vaga.titulo}</strong>
                <span>
                  {vaga.candidaturas_atuais}/{vaga.limite_candidaturas} preenchidas
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
