import { useState, useEffect } from "react";
import { useAuth } from "../../../contexts/AuthContext";
import api from "../../../services/api";
import "./Styles.css";

interface Perfil {
  nome: string;
  curso: string;
  bio: string;
  habilidades: string[];
  email: string;
  linkedin: string;
  portfolio: string;
  ano_formatura: string;
}

interface HabilidadeOption {
  id: number;
  nome: string;
  identificador: string;
}

export default function Curriculum() {
  const { usuario } = useAuth();

  const [perfil, setPerfil] = useState<Perfil>({
    nome: "",
    curso: "",
    bio: "",
    habilidades: [],
    email: "",
    linkedin: "",
    portfolio: "",
    ano_formatura: "",
  });

  const [habilidadesDisponiveis, setHabilidadesDisponiveis] = useState<HabilidadeOption[]>([]);
  const [skillSelecionada, setSkillSelecionada] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);

  useEffect(() => {
    api.get<HabilidadeOption[]>("/habilidades")
      .then(({ data }) => setHabilidadesDisponiveis(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    api.get("/users/me").then((res) => {
      const u = res.data;
      let habilidades: string[] = [];
      if (u.habilidades) {
        try { habilidades = JSON.parse(u.habilidades); } catch { habilidades = []; }
      }
      setPerfil({
        nome: u.nome || "",
        curso: u.curso || "",
        bio: u.bio || "",
        habilidades,
        email: u.email || "",
        linkedin: u.linkedin || "",
        portfolio: u.portfolio || "",
        ano_formatura: u.ano_formatura ? String(u.ano_formatura) : "",
      });
    });
  }, []);

  const adicionarSkill = () => {
    const skill = skillSelecionada.trim();
    if (skill && !perfil.habilidades.includes(skill)) {
      setPerfil({ ...perfil, habilidades: [...perfil.habilidades, skill] });
      setSkillSelecionada("");
    }
  };

  const removerSkill = (skill: string) => {
    setPerfil({ ...perfil, habilidades: perfil.habilidades.filter((s) => s !== skill) });
  };

  // Gera o currículo em PDF abrindo uma janela de impressão formatada.
  // O usuário escolhe "Salvar como PDF" no diálogo de impressão do navegador.
  const gerarPDF = () => {
    const escapar = (txt: string) =>
      txt.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    const skills = perfil.habilidades.length
      ? perfil.habilidades.map((s) => `<span class="skill">${escapar(s)}</span>`).join("")
      : "<em>Nenhuma habilidade cadastrada.</em>";

    const linha = (rotulo: string, valor: string) =>
      valor ? `<p><strong>${rotulo}:</strong> ${escapar(valor)}</p>` : "";

    const html = `<!doctype html>
<html lang="pt-br">
<head>
<meta charset="utf-8" />
<title>Currículo - ${escapar(perfil.nome || "Aluno")}</title>
<style>
  * { font-family: Arial, Helvetica, sans-serif; color: #1f2937; }
  body { margin: 40px; }
  h1 { margin: 0 0 4px; font-size: 26px; }
  .curso { color: #2563eb; font-weight: bold; margin-bottom: 16px; }
  h2 { font-size: 15px; border-bottom: 2px solid #2563eb; padding-bottom: 4px; margin-top: 24px; }
  p { font-size: 13px; line-height: 1.5; margin: 4px 0; }
  .skill { display: inline-block; background: #eff6ff; color: #1d4ed8;
           padding: 4px 10px; border-radius: 999px; font-size: 12px; margin: 3px 4px 3px 0; }
</style>
</head>
<body>
  <h1>${escapar(perfil.nome || "Nome não informado")}</h1>
  <div class="curso">${escapar(perfil.curso || "Curso não informado")}</div>

  <h2>Contato</h2>
  ${linha("E-mail", perfil.email)}
  ${linha("LinkedIn", perfil.linkedin)}
  ${linha("Portfólio", perfil.portfolio)}
  ${linha("Ano de formatura", perfil.ano_formatura)}

  <h2>Sobre</h2>
  <p>${escapar(perfil.bio || "—")}</p>

  <h2>Habilidades</h2>
  <div>${skills}</div>
</body>
</html>`;

    const janela = window.open("", "_blank");
    if (!janela) {
      setMensagem("Erro: permita pop-ups para gerar o PDF.");
      return;
    }
    janela.document.write(html);
    janela.document.close();
    janela.focus();
    // pequena espera para o conteúdo renderizar antes de imprimir
    setTimeout(() => janela.print(), 300);
  };

  const handleSalvar = async () => {
    if (!usuario) return;
    if (!perfil.nome.trim()) {
      setMensagem("Erro: o nome é obrigatório.");
      return;
    }
    setSalvando(true);
    setMensagem(null);
    try {
      await api.put(`/users/${usuario.id}`, {
        nome: perfil.nome,
        bio: perfil.bio,
        linkedin: perfil.linkedin,
        portfolio: perfil.portfolio,
        ano_formatura: perfil.ano_formatura ? Number(perfil.ano_formatura) : null,
        habilidades: JSON.stringify(perfil.habilidades),
      });
      setMensagem("Currículo salvo com sucesso!");
    } catch {
      setMensagem("Erro ao salvar. Tente novamente.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <section className="curriculum-page">
      <header className="curriculum-header-topo">
        <h1>Meu Currículo</h1>
        <p>Mantenha seus dados atualizados para atrair melhores oportunidades.</p>
      </header>

      <hr className="divisor-perfil" />

      <div className="curriculum-grid">
        {/* COLUNA ESQUERDA */}
        <div className="curriculum-col">
          <article className="dashboard-card-bg">
            <h3 className="titulo-bloco">Dados Pessoais</h3>

            <div className="form-group">
              <label>Nome Completo</label>
              <input
                type="text"
                value={perfil.nome}
                className="input-field"
                placeholder="Seu nome completo"
                onChange={(e) => setPerfil({ ...perfil, nome: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Curso Técnico</label>
              <input type="text" value={perfil.curso} disabled className="input-field disabled" />
              <span className="hint-curriculo">Para alterar o curso, vá em Configurações.</span>
            </div>

            <div className="form-group">
              <label>E-mail</label>
              <input type="text" value={perfil.email} disabled className="input-field disabled" />
            </div>

            <div className="form-row-curriculo">
              <div className="form-group">
                <label>Ano de Formatura</label>
                <input
                  type="number"
                  value={perfil.ano_formatura}
                  className="input-field"
                  placeholder="Ex: 2023"
                  onChange={(e) => setPerfil({ ...perfil, ano_formatura: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label>LinkedIn</label>
              <input
                type="text"
                value={perfil.linkedin}
                className="input-field"
                placeholder="linkedin.com/in/seu-perfil"
                onChange={(e) => setPerfil({ ...perfil, linkedin: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Portfólio / Site</label>
              <input
                type="text"
                value={perfil.portfolio}
                className="input-field"
                placeholder="github.com/seu-usuario"
                onChange={(e) => setPerfil({ ...perfil, portfolio: e.target.value })}
              />
            </div>
          </article>

          <article className="dashboard-card-bg mt-20">
            <h3 className="titulo-bloco">Sobre mim</h3>
            <p className="texto-informativo">
              Conte sobre sua trajetória, habilidades e objetivos profissionais.
            </p>
            <div className="biografia-box">
              <textarea
                className="biografia-textarea"
                value={perfil.bio}
                maxLength={600}
                onChange={(e) => setPerfil({ ...perfil, bio: e.target.value })}
              />
              <span className="contador-texto">{perfil.bio.length}/600</span>
            </div>
          </article>
        </div>

        {/* COLUNA DIREITA */}
        <div className="curriculum-col">
          <article className="dashboard-card-bg">
            <h3 className="titulo-bloco">Habilidades e Competências</h3>
            <div className="skills-container">
              {perfil.habilidades.map((skill) => (
                <span key={skill} className="tag-skill-edit">
                  {skill}
                  <button onClick={() => removerSkill(skill)}>&times;</button>
                </span>
              ))}
            </div>
            <div className="add-skill-row">
              <select
                value={skillSelecionada}
                className="input-field"
                onChange={(e) => setSkillSelecionada(e.target.value)}
              >
                <option value="">Selecione uma habilidade...</option>
                {habilidadesDisponiveis
                  .filter((h) => !perfil.habilidades.includes(h.nome))
                  .map((h) => (
                    <option key={h.id} value={h.nome}>{h.nome}</option>
                  ))}
              </select>
              <button className="btn-adicionar-skill" onClick={adicionarSkill} disabled={!skillSelecionada}>+</button>
            </div>
          </article>

          <article className="dashboard-card-bg mt-20">
            <h3 className="titulo-bloco">Currículo Profissional</h3>
            <p className="texto-informativo">
              Gere uma versão em PDF pronta para impressão ou envio por e-mail.
            </p>
            <button className="btn-gerar-pdf" onClick={gerarPDF}>
              📄 Gerar Currículo em PDF
            </button>
            <p className="texto-informativo" style={{ marginTop: 8 }}>
              Salve as alterações antes para incluir os dados mais recentes.
            </p>
          </article>
        </div>
      </div>

      {mensagem && (
        <div className={`config-feedback${mensagem.includes("Erro") ? " erro" : ""}`}>
          {mensagem}
        </div>
      )}

      <div className="curriculum-footer">
        <button className="btn-salvar-curriculo" onClick={handleSalvar} disabled={salvando}>
          {salvando ? "Salvando..." : "Salvar Alterações"}
        </button>
      </div>
    </section>
  );
}
