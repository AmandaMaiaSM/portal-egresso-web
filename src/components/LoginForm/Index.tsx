import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Styles.css';
import logoIema from '../../assets/logoIEMA02-2.png';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import CodigoVerificacaoModal from '../CodigoVerificacaoModal/Index';

export default function LoginAluno() {
  const [gmail, setGmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // verificação de e-mail pendente (login bloqueado até confirmar)
  const [modalAberto, setModalAberto] = useState(false);
  const [verificando, setVerificando] = useState(false);
  const [erroModal, setErroModal] = useState('');

  const redirecionar = (tipo: string) => {
    if (tipo === 'aluno') navigate('/painel-aluno');
    else if (tipo === 'empresa') navigate('/painel-empresa');
    else if (tipo === 'admin') navigate('/painel-admin');
  };

  // Autentica no backend e redireciona conforme o perfil do usuário.
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setCarregando(true);
    try {
      const usuario = await login(gmail, senha);
      redirecionar(usuario.tipo);
    } catch (e: unknown) {
      const resp = (e as {
        response?: {
          data?: { email_nao_verificado?: boolean; conta_desativada?: boolean; error?: string };
        };
      })?.response?.data;
      if (resp?.conta_desativada) {
        // credenciais corretas, mas a conta foi desativada pelo admin
        setErro(resp.error || 'Sua conta está desativada. Entre em contato com a administração do portal.');
      } else if (resp?.email_nao_verificado) {
        // credenciais corretas, mas e-mail ainda não confirmado
        setErroModal('');
        setModalAberto(true);
      } else {
        setErro('E-mail ou senha inválidos.');
      }
    } finally {
      setCarregando(false);
    }
  };

  const handleVerificarCodigo = async (codigo: string) => {
    setVerificando(true);
    setErroModal('');
    try {
      await api.post('/auth/verificar-cadastro', { email: gmail, codigo });
      // confirmado: faz o login de fato e redireciona
      const usuario = await login(gmail, senha);
      setModalAberto(false);
      redirecionar(usuario.tipo);
    } catch (e: unknown) {
      setErroModal(
        (e as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Código inválido ou expirado.'
      );
    } finally {
      setVerificando(false);
    }
  };

  const handleReenviarCodigo = async () => {
    try {
      await api.post('/auth/reenviar-codigo', { email: gmail, finalidade: 'cadastro' });
    } catch {
      // silencioso
    }
  };

  return (
    <div className="layoutlogin-aluno">
      <div className="container-login">

        {/* Lado Esquerdo: Identidade Visual */}
        <div className="painel-visual">
          <img src={logoIema} alt="Logo IEMA" />

        </div>

        {/* Lado Direito: Formulário */}
        <div className="painel-formulario">
          <form onSubmit={handleLogin}>
            <h1>Login</h1>


            <div className="campo-input">
              <label htmlFor="egmail">Email</label>
              <input
                type="text"
                id="egmail"
                placeholder="Digite seu Egmail"
                value={gmail}
                onChange={(e) => setGmail(e.target.value)}
                required
              />
            </div>

            <div className="campo-input">
              <label htmlFor="senha">Senha</label>
              <input
                type="password"
                id="senha"
                placeholder="********"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
              />
            </div>

            {erro && <p className="mensagem-erro">{erro}</p>}

            <button type="submit" className="btn-login" disabled={carregando}>
              {carregando ? 'Entrando...' : 'Entrar'}
            </button>

            <div className="links-auxiliares">
              <a href="/esqueci-senha">Esqueci minha senha</a>
              <span>Ainda não tem conta? <a href="/cadastro">Cadastre-se</a></span>
            </div>
          </form>
        </div>

      </div>

      {modalAberto && (
        <CodigoVerificacaoModal
          titulo="Confirme seu e-mail"
          email={gmail}
          descricao="Seu e-mail ainda não foi confirmado. Digite o código que enviamos para concluir o acesso."
          carregando={verificando}
          erro={erroModal}
          onConfirmar={(codigo) => handleVerificarCodigo(codigo)}
          onReenviar={handleReenviarCodigo}
          onFechar={() => setModalAberto(false)}
        />
      )}
    </div>
  );
}
