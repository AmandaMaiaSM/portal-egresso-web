import { useEffect, useRef, useState } from "react";
import { X, Send } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../services/api";
import "./Styles.css";

interface Mensagem {
  id: number;
  autor_id: number;
  autor_tipo: string;
  texto: string;
  createdAt: string;
  autor?: { nome: string };
}

interface Props {
  candidaturaId: number;
  titulo?: string;
  onFechar: () => void;
}

// Chat por candidatura, reutilizado por aluno e empresa.
export default function ChatCandidatura({ candidaturaId, titulo, onFechar }: Props) {
  const { usuario } = useAuth();
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const fimRef = useRef<HTMLDivElement>(null);

  const carregar = () => {
    api.get<Mensagem[]>(`/candidaturas/${candidaturaId}/mensagens`)
      .then((r) => setMensagens(r.data))
      .catch(() => setMensagens([]));
  };

  // carrega ao abrir e faz polling leve enquanto o chat está aberto
  useEffect(() => {
    carregar();
    const t = setInterval(() => {
      if (!document.hidden) carregar();
    }, 20000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candidaturaId]);

  useEffect(() => {
    fimRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensagens]);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!texto.trim()) return;
    setEnviando(true);
    try {
      await api.post(`/candidaturas/${candidaturaId}/mensagens`, { texto });
      setTexto("");
      carregar();
    } catch {
      toast.error("Não foi possível enviar a mensagem.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="chat-overlay" onClick={onFechar}>
      <div className="chat-modal" onClick={(e) => e.stopPropagation()}>
        <div className="chat-header">
          <span>{titulo || "Conversa"}</span>
          <button className="chat-fechar" onClick={onFechar}><X size={18} /></button>
        </div>

        <div className="chat-corpo">
          {mensagens.length === 0 && <p className="chat-vazio">Nenhuma mensagem ainda. Diga olá!</p>}
          {mensagens.map((m) => {
            const minha = m.autor_id === usuario?.id;
            return (
              <div key={m.id} className={`chat-msg ${minha ? "minha" : "outra"}`}>
                {!minha && <span className="chat-autor">{m.autor?.nome || "—"}</span>}
                <p>{m.texto}</p>
                <small>{new Date(m.createdAt).toLocaleString("pt-BR")}</small>
              </div>
            );
          })}
          <div ref={fimRef} />
        </div>

        <form className="chat-form" onSubmit={enviar}>
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Escreva uma mensagem..."
          />
          <button type="submit" disabled={enviando || !texto.trim()} aria-label="Enviar">
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
