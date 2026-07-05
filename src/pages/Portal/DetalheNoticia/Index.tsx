import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Cabecalho from '../../../components/Cabecalho/Index';
import api from '../../../services/api';
import './Styles.css';

interface Noticia {
  titulo: string;
  conteudo: string;
  data_publicacao: string | null;
  imagem_url: string | null;
  link_externo: string | null;
}

const DetalheNoticia = () => {
  const { id } = useParams();
  const [noticia, setNoticia] = useState<Noticia | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  // Busca a notícia publicada pelo ID (rota pública /noticias/:id).
  useEffect(() => {
    api
      .get<Noticia>(`/noticias/${id}`)
      .then((res) => setNoticia(res.data))
      .catch(() => setErro('Notícia não encontrada.'))
      .finally(() => setCarregando(false));
  }, [id]);

  return (
    <div className="pagina-detalhe-noticia">
      <Cabecalho />
      <main className="container-leitura">
        {carregando && <p>Carregando...</p>}
        {erro && <p>{erro}</p>}

        {noticia && (
          <article className="artigo-noticia">
            <span className="data-publicacao">
              Publicado em:{' '}
              {noticia.data_publicacao
                ? new Date(noticia.data_publicacao).toLocaleDateString('pt-BR')
                : '—'}
            </span>
            <h1>{noticia.titulo}</h1>
            {noticia.imagem_url && (
              <img
                src={noticia.imagem_url}
                alt={noticia.titulo}
                className="imagem-destaque"
              />
            )}
            <div className="texto-completo">
              <p>{noticia.conteudo}</p>
            </div>

            {noticia.link_externo && (
              <p>
                <a href={noticia.link_externo} target="_blank" rel="noreferrer">
                  Saiba mais
                </a>
              </p>
            )}

            <button className="botao-voltar" onClick={() => window.history.back()}>
              ← Voltar
            </button>
          </article>
        )}
      </main>
    </div>
  );
};

export default DetalheNoticia;
