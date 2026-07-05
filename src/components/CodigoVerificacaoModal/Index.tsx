import { useEffect, useState } from "react";
import { X, ShieldCheck } from "lucide-react";
import "./Styles.css";

interface Props {
  titulo: string;
  // e-mail de destino (mostrado mascarado, se informado)
  email?: string;
  descricao?: string;
  carregando?: boolean;
  erro?: string;
  // quando true, pede também a nova senha (fluxos de redefinir/trocar senha)
  comSenha?: boolean;
  onConfirmar: (codigo: string, novaSenha?: string) => void;
  onReenviar?: () => void;
  onFechar: () => void;
}

// mascara o e-mail: joao@gmail.com -> jo***@gmail.com
function mascararEmail(email?: string) {
  if (!email || !email.includes("@")) return email || "";
  const [user, dominio] = email.split("@");
  const inicio = user.slice(0, 2);
  return `${inicio}${"*".repeat(Math.max(1, user.length - 2))}@${dominio}`;
}

export default function CodigoVerificacaoModal({
  titulo,
  email,
  descricao,
  carregando = false,
  erro,
  comSenha = false,
  onConfirmar,
  onReenviar,
  onFechar,
}: Props) {
  const [codigo, setCodigo] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erroLocal, setErroLocal] = useState("");
  const [cooldown, setCooldown] = useState(0);

  // cooldown do botão de reenviar
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleConfirmar = (e: React.FormEvent) => {
    e.preventDefault();
    setErroLocal("");

    if (codigo.trim().length !== 6) {
      setErroLocal("O código tem 6 caracteres.");
      return;
    }

    if (comSenha) {
      if (novaSenha.length < 6) {
        setErroLocal("A nova senha deve ter ao menos 6 caracteres.");
        return;
      }
      if (novaSenha !== confirmarSenha) {
        setErroLocal("As senhas não coincidem.");
        return;
      }
    }

    onConfirmar(codigo.trim().toUpperCase(), comSenha ? novaSenha : undefined);
  };

  const handleReenviar = () => {
    if (cooldown > 0 || !onReenviar) return;
    onReenviar();
    setCooldown(30);
  };

  return (
    <div className="cvm-overlay">
      <div className="cvm-modal">
        <div className="cvm-header">
          <div className="cvm-titulo">
            <ShieldCheck size={20} />
            <h2>{titulo}</h2>
          </div>
          <button type="button" className="cvm-fechar" onClick={onFechar}>
            <X size={20} />
          </button>
        </div>

        <p className="cvm-descricao">
          {descricao ||
            `Enviamos um código de 6 caracteres para ${mascararEmail(email)}. Ele expira em 10 minutos.`}
        </p>

        <p className="cvm-aviso-spam">
          Não encontrou o e-mail? Verifique também a caixa de <strong>spam</strong> ou a aba de <strong>promoções</strong>.
        </p>

        <form onSubmit={handleConfirmar} className="cvm-form">
          <input
            className="cvm-input-codigo"
            type="text"
            inputMode="text"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.toUpperCase())}
            autoFocus
          />

          {comSenha && (
            <>
              <input
                className="cvm-input"
                type="password"
                placeholder="Nova senha"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
              />
              <input
                className="cvm-input"
                type="password"
                placeholder="Confirmar nova senha"
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
              />
            </>
          )}

          {(erroLocal || erro) && (
            <span className="cvm-erro">{erroLocal || erro}</span>
          )}

          <button type="submit" className="cvm-btn-confirmar" disabled={carregando}>
            {carregando ? "Verificando..." : "Confirmar"}
          </button>

          {onReenviar && (
            <button
              type="button"
              className="cvm-btn-reenviar"
              onClick={handleReenviar}
              disabled={cooldown > 0}
            >
              {cooldown > 0 ? `Reenviar código (${cooldown}s)` : "Reenviar código"}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
