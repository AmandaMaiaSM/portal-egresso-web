import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import "./Styles.css";

interface ConfirmOptions {
  titulo?: string;
  mensagem: string;
  confirmar?: string;
  cancelar?: string;
  perigo?: boolean;
}

type ConfirmFn = (opcoes: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

// Provider de confirmação baseado em Promise — substitui window.confirm.
// Uso: const confirmar = useConfirm(); if (await confirmar({ mensagem })) {...}
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [opcoes, setOpcoes] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((v: boolean) => void) | null>(null);

  const confirmar = useCallback<ConfirmFn>((opts) => {
    setOpcoes(opts);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const fechar = (resultado: boolean) => {
    resolver.current?.(resultado);
    resolver.current = null;
    setOpcoes(null);
  };

  return (
    <ConfirmContext.Provider value={confirmar}>
      {children}
      {opcoes && (
        <div className="confirm-overlay" onClick={() => fechar(false)}>
          <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
            {opcoes.titulo && <h3 className="confirm-titulo">{opcoes.titulo}</h3>}
            <p className="confirm-mensagem">{opcoes.mensagem}</p>
            <div className="confirm-acoes">
              <button className="confirm-btn confirm-btn-cancelar" onClick={() => fechar(false)}>
                {opcoes.cancelar || "Cancelar"}
              </button>
              <button
                className={`confirm-btn ${opcoes.perigo ? "confirm-btn-perigo" : "confirm-btn-ok"}`}
                onClick={() => fechar(true)}
                autoFocus
              >
                {opcoes.confirmar || "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error("useConfirm deve ser usado dentro de ConfirmProvider");
  return ctx;
}
