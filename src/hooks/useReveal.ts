import { useEffect } from "react";

/**
 * Observa todos os elementos com [data-reveal] e adiciona .is-visible
 * quando entram na viewport. Usa MutationObserver para pegar elementos
 * que aparecem depois (cards carregados da API).
 */
export function useReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    const scan = () => {
      document
        .querySelectorAll<HTMLElement>("[data-reveal]:not(.is-visible)")
        .forEach((el) => observer.observe(el));
    };

    scan();

    // Re-escaneia quando novos nós forem inseridos (conteúdo async da API)
    const mutation = new MutationObserver(scan);
    mutation.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutation.disconnect();
    };
  }, []);
}
