import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CardeCurso from '../../../components/CardCurso/Index';
import BuscadePesquisa from '../../../components/BuscadePesquisa/Index';
import api from '../../../services/api';
import './Styles.css';

interface Trilha {
  id: number;
  titulo: string;
  tema: string | null;
  nivel: string | null;
  horas: number | null;
  imagem_url: string | null;
}

interface Progresso {
  trilha_id: number;
  percentual: number;
  trilha: Trilha;
}

type ListaTrilhasProps = {
  tipo: 'novas' | 'realizadas';
};

export default function ListaTrilhas({ tipo }: ListaTrilhasProps) {
  const [busca, setBusca] = useState('');
  const [novas, setNovas] = useState<Trilha[]>([]);
  const [realizadas, setRealizadas] = useState<Progresso[]>([]);

  // Carrega trilhas disponíveis ou o progresso do aluno, conforme a aba.
  useEffect(() => {
    if (tipo === 'novas') {
      api.get<Trilha[]>('/trilhas').then((res) => setNovas(res.data)).catch(() => {});
    } else {
      api
        .get<Progresso[]>('/trilhas/meu-progresso')
        .then((res) => setRealizadas(res.data))
        .catch(() => setRealizadas([]));
    }
  }, [tipo]);

  const tituloPagina =
    tipo === 'novas' ? 'Todas as Trilhas Novas' : 'Minhas Trilhas Realizadas';

  // Normaliza para o formato do CardCurso.
  const cards =
    tipo === 'novas'
      ? novas.map((t) => ({
          id: t.id,
          titulo: t.titulo,
          categoria: t.tema || 'Geral',
          nivel: t.nivel || '—',
          tempo: `${t.horas ?? 0}h`,
          imagem: t.imagem_url || undefined,
          progresso: undefined as number | undefined,
        }))
      : realizadas.map((p) => ({
          id: p.trilha_id,
          titulo: p.trilha?.titulo || 'Trilha',
          categoria: p.trilha?.tema || 'Geral',
          nivel: p.trilha?.nivel || '—',
          tempo: `${p.trilha?.horas ?? 0}h`,
          imagem: p.trilha?.imagem_url || undefined,
          progresso: p.percentual,
        }));

  const cardsFiltrados = cards.filter((c) =>
    c.titulo.toLowerCase().includes(busca.toLowerCase())
  );

  const semTrilhasRealizadas = tipo === 'realizadas' && cards.length === 0;

  return (
    <div className="pagina-listagem-ListaTrilhas">
      <header className="header-listagem-ListaTrilhas">
        <Link to="../Trilhasdecursos" className="btn-voltar-ListaTrilhas">← Voltar</Link>
        <h1>{tituloPagina}</h1>
        <BuscadePesquisa
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </header>

      <main className="grid-cards-ListaTrilhas">
        {semTrilhasRealizadas ? (
          <div className="estado-vazio-ListaTrilhas">
            <p>Voce ainda nao se inscreveu em nenhum curso.</p>
            <Link to="../novas" className="btn-ver-trilhas-ListaTrilhas">
              Ver trilhas
            </Link>
          </div>
        ) : (
          cardsFiltrados.map((trilha) => (
            <CardeCurso
              key={trilha.id}
              cursoId={String(trilha.id)}
              titulo={trilha.titulo}
              categoria={trilha.categoria}
              nivel={trilha.nivel}
              tempo={trilha.tempo}
              imagem={trilha.imagem}
              progresso={trilha.progresso}
            />
          ))
        )}
      </main>
    </div>
  );
}
