import { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";

import "swiper/swiper.css";

import "./Styles.css";
import api from "../../services/api";

import iemagemTesteIEMA1 from "../../imagensdeTeste/iema-bacana-1-1.jpg";
import iemagemTesteIEMA2 from "../../imagensdeTeste/iema-bacana-2.jpeg";
import iemagemTesteIEMA3 from "../../imagensdeTeste/iema-bacana-3.jpeg";

interface Slide {
  titulo: string;
  texto: string;
  botao: string;      // rótulo exibido no botão
  link?: string;      // destino; o botão só aparece quando existir
  imagem: string;
}

// Exibidos caso o backend ainda não tenha slides cadastrados,
// para que a home nunca fique vazia.
const SLIDES_PADRAO: Slide[] = [
  {
    titulo: "Conectando histórias, construindo futuros",
    texto: "O Portal para o alunos do IEMA é um espaço dedicado ao acompanhamento da trajetória dos nossos ex-alunos.",
    botao: "Saiba Mais",
    link: "#home",
    imagem: iemagemTesteIEMA1
  },
  {
    titulo: "Mantenha seu DNA IEMA vivo",
    texto: "Atualize seu perfil e compartilhe suas conquistas com a nossa comunidade acadêmica.",
    botao: "Ver Perfil",
    link: "#home",
    imagem: iemagemTesteIEMA2
  },
  {
    titulo: "Oportunidades e Networking",
    texto: "Acesse vagas exclusivas e conecte-se com outros profissionais formados pelo IEMA.",
    botao: "Explorar",
    link: "#home",
    imagem: iemagemTesteIEMA3
  }
];

const CarrosselHome = () => {

  const [slides, setSlides] = useState<Slide[]>(SLIDES_PADRAO);

  // Busca os slides ativos da API (rota pública /slides).
  useEffect(() => {
    api
      .get("/slides")
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setSlides(
            res.data.map((s: { titulo: string; subtitulo?: string; imagem_url: string; link?: string | null }) => ({
              titulo: s.titulo,
              texto: s.subtitulo || "",
              botao: "Saiba Mais",
              link: s.link?.trim() || undefined,
              imagem: s.imagem_url,
            }))
          );
        }
      })
      .catch(() => {
        // mantém os slides padrão em caso de falha
      });
  }, []);

 return (
  <section className="secao-carrossel" id="home">
    <Swiper
      className="meu-swiper"
      modules={[Navigation, Pagination, Autoplay]}
      spaceBetween={0}
      slidesPerView={1}
      navigation
      pagination={{ clickable: true }}
      autoplay={{
        delay: 5000,
        disableOnInteraction: false,
      }}
      loop
    >
      {slides.map((slide, indice) => (
        <SwiperSlide key={indice}>
          <div className="slide-wrapper">
            <img
              src={slide.imagem}
              alt={slide.titulo}
              className="imagem-slide"
            />

            <div className="conteudo-slide-overlay">
              <h2>{slide.titulo}</h2>
              <p>{slide.texto}</p>
              {slide.link && (
                <button
                  className="botao-destaque"
                  onClick={() => window.open(slide.link, "_blank", "noopener,noreferrer")}
                >
                  {slide.botao}
                </button>
              )}
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  </section>
);
}
export default CarrosselHome;