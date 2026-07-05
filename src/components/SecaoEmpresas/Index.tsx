import './Styles.css';
import LogoBrisa2026 from '../../assets/logoBrisaIema.png'
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../../services/api';

interface EstatisticasParceiras {
  conexoes: number;
  contratados: number;
  empregabilidade: number;
}

const SecaoEmpresas = ({ esconderBotao = false }: { esconderBotao?: boolean }) => {
  const navigate = useNavigate();

  // estatísticas reais vindas do backend (com fallback institucional)
  const [stats, setStats] = useState<EstatisticasParceiras | null>(null);

  useEffect(() => {
    api
      .get<EstatisticasParceiras>('/users/parceiras/estatisticas')
      .then((res) => setStats(res.data))
      .catch(() => setStats(null));
  }, []);

  const conteudo = {
    titulo: "Oportunidades e Parcerias",
    descricao1: "O IEMA mantém convênios com diversas empresas e indústrias para garantir que nossos alunos e egressos tenham acesso direto a vagas de estágio e emprego.",
    descricao2: "Conectamos o talento técnico formado em nossas unidades com as demandas reais do mercado de trabalho do Maranhão.",
    textoBotao: "Empresas Parceiras",
  };

  // usa os números reais quando disponíveis; senão, mantém os institucionais
  const estatisticas = stats
    ? [
        { numero: `${stats.conexoes}`, rotulo: "Conexões" },
        { numero: `${stats.contratados}`, rotulo: "Alunos Contratados" },
        { numero: `${stats.empregabilidade}%`, rotulo: "Empregabilidade" },
      ]
    : [
        { numero: "50+", rotulo: "Conexões" },
        { numero: "1.200+", rotulo: "Alunos Contratados" },
        { numero: "85%", rotulo: "Empregabilidade" },
      ];

  return (
    <section className="secao-empresas" id="parcerias">
      <div className="container-empresas">
        <div className="texto-empresas" data-reveal="left">
          <h2>{conteudo.titulo}</h2>
          <p>{conteudo.descricao1}</p>
          <p>{conteudo.descricao2}</p>
          <button className="botao-conhecer-vagas" style={esconderBotao ? { display: 'none' } : {}}
          onClick={() => navigate('/painel-publico/parceiras')}>
            {conteudo.textoBotao}
          </button>
        </div>
        <div className="imagem-empresas" data-reveal="right">
          <img src={LogoBrisa2026} alt="Logo IEMA" />
        </div>
      </div>

      <div className="estatisticas-empresas">
        {estatisticas.map((item, index) => (
          <div
            className="estatistica-item"
            key={index}
            data-reveal="scale"
            style={{ transitionDelay: `${index * 0.15}s` }}
          >
            <span className="numero">{item.numero}</span>
            <span className="rotulo">{item.rotulo}</span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default SecaoEmpresas;