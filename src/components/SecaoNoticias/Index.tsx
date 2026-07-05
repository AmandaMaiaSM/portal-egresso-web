import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Styles.css';
import api from '../../services/api';
import noticiaPlaceholder1 from '../../imagensdeTeste/iema-bacana-1-1.jpg';


// 1. As interfaces ficam sempre fora da função do componente
interface Noticia {
  id: number;
  tag: string;
  imagem: string;
  titulo: string;
  data: string;
  resumo: string;
}

// Formato cru vindo do backend.
interface NoticiaAPI {
  id: number;
  tag: string | null;
  imagem_url: string | null;
  titulo: string;
  data_publicacao: string | null;
  resumo: string | null;
}


interface SecaoNoticiasProps {
  esconderBotao?: boolean;
  filtro?: string;
}

// normaliza texto para busca (sem acento, minúsculo)
const normalizar = (texto: string) =>
  texto ? texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') : '';

const SecaoNoticias = ({ esconderBotao = false, filtro = '' }: SecaoNoticiasProps) => {
  const navigate = useNavigate();
  const [noticias, setNoticias] = useState<Noticia[]>([]);

  // Busca as notícias publicadas (rota pública /noticias).
  useEffect(() => {
    api
      .get<NoticiaAPI[]>("/noticias")
      .then((res) => {
        const lista = res.data.map((n) => ({
          id: n.id,
          tag: n.tag || "Notícia",
          imagem: n.imagem_url || noticiaPlaceholder1,
          titulo: n.titulo,
          data: n.data_publicacao
            ? new Date(n.data_publicacao).toLocaleDateString("pt-BR")
            : "",
          resumo: n.resumo || "",
        }));
        setNoticias(lista);
      })
      .catch(() => setNoticias([]));
  }, []);

  // Aplica o filtro de busca (título, tag ou resumo).
  const termo = normalizar(filtro.trim());
  const filtradas = termo
    ? noticias.filter(
        (n) =>
          normalizar(n.titulo).includes(termo) ||
          normalizar(n.tag).includes(termo) ||
          normalizar(n.resumo).includes(termo)
      )
    : noticias;

  // Na home (com botão) mostramos só as 3 mais recentes.
  const exibidas = esconderBotao ? filtradas : filtradas.slice(0, 3);

  return (
    <section className="secao-noticias" id="noticias">
      <h2 className="titulo-secao-noticia" data-reveal>Últimas Notícias</h2>

      <div className="container-noticias">
        {exibidas.length === 0 && (
          <p className="aviso-vazio">Nenhuma notícia publicada ainda.</p>
        )}
        {exibidas.map((item, index) => (
          <div
            className="card-noticia"
            key={item.id}
            data-reveal
            style={{ cursor: "pointer", transitionDelay: `${index * 0.12}s` }}
            onClick={() => navigate(`/painel-publico/noticia/${item.id}`)}
          >
            <span className="tag-noticia">{item.tag}</span>
            <img src={item.imagem} alt={item.titulo} />
            
            <div className="conteudo-noticia">
              <h3>{item.titulo}</h3>
              <span className="data-noticia">{item.data}</span>
              <p>{item.resumo}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Só renderiza a div se esconderBotao for false */}
      {!esconderBotao && (
        <div className="centralizar" data-reveal style={{ transitionDelay: "0.3s" }}>
          <button className="botao-ver-todas" onClick={() => navigate('/painel-publico/noticias')}>
            Ver Todas as Notícias
          </button>
        </div>
      )}
    </section>
  );
};

export default SecaoNoticias;