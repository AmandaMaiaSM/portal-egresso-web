import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line,
} from 'recharts';
import { GraduationCap, FileText, Building2, Users, PlusCircle, ClipboardList } from 'lucide-react';
import api from '../../../services/api';
import "./Styles.css";

interface FunilItem { etapa: string; rotulo: string; total: number; }
interface SerieItem { mes: string; total: number; }

interface DashboardData {
  total_alunos: number;
  total_empresas: number;
  total_noticias: number;
  total_vagas_ativas: number;
  total_candidaturas: number;
  total_contratados: number;
  funil: FunilItem[];
  serie: SerieItem[];
}

export default function DashboardAdmin() {
  const navigate = useNavigate();
  const [dados, setDados] = useState<DashboardData | null>(null);
  const [meses, setMeses] = useState(6);

  useEffect(() => {
    api.get<DashboardData>(`/admin/dashboard?meses=${meses}`).then((res) => setDados(res.data)).catch(() => {});
  }, [meses]);

  const estatisticas = [
    { id: 1, label: "Alunos", valor: dados?.total_alunos ?? 0, icon: GraduationCap, cor: "#4f46e5" },
    { id: 2, label: "Empresas", valor: dados?.total_empresas ?? 0, icon: Building2, cor: "#ef4444" },
    { id: 3, label: "Notícias", valor: dados?.total_noticias ?? 0, icon: FileText, cor: "#f59e0b" },
    { id: 4, label: "Vagas Ativas", valor: dados?.total_vagas_ativas ?? 0, icon: Users, cor: "#10b981" },
  ];

  return (
    <main className="dashboard-grid dashboard-admin">
      <header className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Bem-vindo ao painel administrativo</p>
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

      {/* CARDS */}
      <section className="stats-container">
        {estatisticas.map((stat) => (
          <div key={stat.id} className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: `${stat.cor}20`, color: stat.cor }}>
              <stat.icon size={24} />
            </div>
            <div>
              <span>{stat.label}</span>
              <h3>{stat.valor}</h3>
            </div>
          </div>
        ))}
      </section>

      {/* GRÁFICOS */}
      <section className="main-content">
        <div className="card-container">
          <h3>Funil de candidaturas</h3>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={dados?.funil ?? []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="rotulo" axisLine={false} tickLine={false} fontSize={11} />
                <YAxis axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: '#f3f4f6' }} />
                <Bar dataKey="total" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-container">
          <h3>Candidaturas por mês</h3>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <LineChart data={dados?.serie ?? []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="mes" axisLine={false} tickLine={false} fontSize={11} />
                <YAxis axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="total" stroke="#16a34a" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* AÇÕES + RESUMO */}
      <aside className="sidebar-content">
        <div className="card-container">
          <h3>Ações Rápidas</h3>
          <div className="acoes-lista">
            <button className="btn-acao" onClick={() => navigate('/painel-admin/central-noticias')}>
              <PlusCircle size={16} /> Criar Notícia
            </button>
            <button className="btn-acao" onClick={() => navigate('/painel-admin/candidaturas')}>
              <ClipboardList size={16} /> Ver Candidaturas
            </button>
          </div>
        </div>

        <div className="card-container">
          <h3>Resumo</h3>
          <ul className="feed-atualizacoes">
            <li><strong>{dados?.total_candidaturas ?? 0} candidaturas</strong><small>registradas no portal</small></li>
            <li><strong>{dados?.total_contratados ?? 0} contratações</strong><small>realizadas por empresas parceiras</small></li>
          </ul>
        </div>
      </aside>
    </main>
  );
}
