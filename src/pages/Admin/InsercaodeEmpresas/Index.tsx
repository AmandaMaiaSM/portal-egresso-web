import { useState, useEffect } from "react";
import api from "../../../services/api";
import "./Styles.css";

interface Empresa {
  id: number;
  nome: string;
  email: string;
  ativo: boolean;
}

interface FormEmpresa {
  nome_fantasia: string;
  cnpj: string;
  setor: string;
  cidade: string;
  email: string;
  telefone: string;
}

export default function InsercaoDeEmpresas() {
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [erroCnpj, setErroCnpj] = useState("");
  // Credenciais geradas pelo backend ao cadastrar a empresa.
  const [credenciais, setCredenciais] = useState<{ email: string; senha: string } | null>(null);

  const [form, setForm] = useState<FormEmpresa>({
    nome_fantasia: "",
    cnpj: "",
    setor: "",
    cidade: "",
    email: "",
    telefone: "",
  });

  // Lista as empresas cadastradas (/users?tipo=empresa).
  const carregar = () => {
    api
      .get<Empresa[]>("/users?tipo=empresa")
      .then((res) => setEmpresas(res.data))
      .catch(() => setEmpresas([]));
  };

  useEffect(() => {
    carregar();
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validarCNPJ(cnpj: string) {
    const apenasNumeros = cnpj.replace(/\D/g, "");
    if (apenasNumeros.length !== 14) {
      setErroCnpj("CNPJ inválido");
      return false;
    }
    setErroCnpj("");
    return true;
  }

  // Cadastra a empresa; o backend gera e devolve a senha inicial.
  async function cadastrarEmpresa(e: React.FormEvent) {
    e.preventDefault();
    if (!validarCNPJ(form.cnpj)) return;

    try {
      const { data } = await api.post("/users", {
        tipo: "empresa",
        nome: form.nome_fantasia,
        email: form.email,
        cnpj: form.cnpj.replace(/\D/g, ""),
        telefone: form.telefone,
        endereco: `${form.setor} - ${form.cidade}`,
      });

      setCredenciais({ email: form.email, senha: data.senha_inicial });
      setForm({ nome_fantasia: "", cnpj: "", setor: "", cidade: "", email: "", telefone: "" });
      carregar();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Não foi possível cadastrar a empresa.";
      alert(msg);
    }
  }

  return (
    <main className="dashboard-grid-insercao">
      <header className="dashboard-header-insercao">
        <div>
          <h1>Inserção de Empresas</h1>
          <p>Cadastro de empresas no portal</p>
        </div>
      </header>

      <section className="main-content-insercao">
        {/* FORMULÁRIO */}
        <div className="card-container-insercao">
          <h3>Cadastro de Empresa</h3>

          <form className="form-empresa-insercao" onSubmit={cadastrarEmpresa}>
            <input
              type="text"
              name="nome_fantasia"
              placeholder="Nome Fantasia"
              value={form.nome_fantasia}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="cnpj"
              placeholder="CNPJ"
              value={form.cnpj}
              onChange={handleChange}
              required
            />

            {erroCnpj && <span className="erro">{erroCnpj}</span>}

            <input
              type="text"
              name="setor"
              placeholder="Setor"
              value={form.setor}
              onChange={handleChange}
              required
            />

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="telefone"
              placeholder="Telefone"
              value={form.telefone}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="cidade"
              placeholder="Cidade"
              value={form.cidade}
              onChange={handleChange}
              required
            />

            <button className="btn-primario">Criar Empresa</button>
          </form>

          {/* Credenciais de primeiro acesso geradas pelo backend */}
          {credenciais && (
            <div className="login-temp">
              <p><strong>Empresa cadastrada!</strong> Repasse as credenciais:</p>
              <p>Usuário: {credenciais.email}</p>
              <p>Senha inicial: {credenciais.senha}</p>
            </div>
          )}
        </div>

        {/* LISTA */}
        <div className="card-container-insercao">
          <h3>Empresas Cadastradas</h3>

          <div className="lista-empresas-insercao">
            {empresas.length === 0 && <p>Nenhuma empresa cadastrada.</p>}

            {empresas.map((emp) => (
              <div key={emp.id} className="empresa-item-insercao">
                <div className="info-empresa">
                  <strong>{emp.nome}</strong>
                  <p>{emp.email}</p>
                  <p>Status: {emp.ativo ? "Ativo" : "Inativo"}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
