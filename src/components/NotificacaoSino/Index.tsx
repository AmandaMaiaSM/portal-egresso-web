import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./Styles.css";

interface Notificacao {
  id: number;
  titulo: string;
  texto: string | null;
  link: string | null;
  lida: boolean;
  createdAt: string;
}

const INTERVALO_MS = 45000;

export default function NotificacaoSino() {
  const navigate = useNavigate();
  const [aberto, setAberto] = useState(false);
  const [contador, setContador] = useState(0);
  const [lista, setLista] = useState<Notificacao[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);

  // polling do contador (pausa quando a aba está em segundo plano)
  useEffect(() => {
    let ativo = true;
    const buscar = () => {
      if (document.hidden) return;
      api.get<{ total: number }>("/notificacoes/contador")
        .then((r) => ativo && setContador(r.data.total))
        .catch(() => {});
    };
    buscar();
    const t = setInterval(buscar, INTERVALO_MS);
    return () => { ativo = false; clearInterval(t); };
  }, []);

  // fecha ao clicar fora
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setAberto(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const abrir = async () => {
    const novo = !aberto;
    setAberto(novo);
    if (novo) {
      try {
        const { data } = await api.get<Notificacao[]>("/notificacoes");
        setLista(data);
      } catch {
        setLista([]);
      }
    }
  };

  const abrirNotificacao = async (n: Notificacao) => {
    try {
      if (!n.lida) {
        await api.put(`/notificacoes/${n.id}/lida`);
        setContador((c) => Math.max(0, c - 1));
        setLista((prev) => prev.map((x) => (x.id === n.id ? { ...x, lida: true } : x)));
      }
    } catch {
      // ignora
    }
    setAberto(false);
    if (n.link) navigate(n.link);
  };

  const marcarTodas = async () => {
    try {
      await api.put("/notificacoes/lidas");
      setContador(0);
      setLista((prev) => prev.map((x) => ({ ...x, lida: true })));
    } catch {
      // ignora
    }
  };

  return (
    <div className="sino-wrap" ref={wrapRef}>
      <button className="sino-btn" onClick={abrir} aria-label="Notificações">
        <Bell size={20} />
        {contador > 0 && <span className="sino-badge">{contador > 9 ? "9+" : contador}</span>}
      </button>

      {aberto && (
        <div className="sino-dropdown">
          <div className="sino-header">
            <span>Notificações</span>
            {lista.some((n) => !n.lida) && (
              <button className="sino-marcar" onClick={marcarTodas}>Marcar todas</button>
            )}
          </div>
          <div className="sino-lista">
            {lista.length === 0 && <p className="sino-vazio">Nenhuma notificação.</p>}
            {lista.map((n) => (
              <button
                key={n.id}
                className={`sino-item ${n.lida ? "" : "nao-lida"}`}
                onClick={() => abrirNotificacao(n)}
              >
                <strong>{n.titulo}</strong>
                {n.texto && <span>{n.texto}</span>}
                <small>{new Date(n.createdAt).toLocaleDateString("pt-BR")}</small>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
