import React, { useState, FormEvent } from 'react';
import { supabase } from '../services/supabase';
import { IconSparkles, IconArrowPath } from './Icon';

const AuthPage: React.FC = () => {
  const [isLoginView, setIsLoginView] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleAuth = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (isLoginView) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        if (!companyName.trim()) {
            throw new Error("O nome da empresa é obrigatório.");
        }
        // Pass company name in metadata for the trigger to use
        const { data, error } = await supabase.auth.signUp({ 
            email, 
            password,
            options: {
                data: {
                    company_name: companyName.trim(),
                }
            }
        });
        if (error) throw error;
        
        setMessage("Cadastro realizado! Verifique seu e-mail para confirmar a conta.");
      }
    } catch (err: any) {
        console.error('Authentication error:', err);
        let errorMessage = 'Ocorreu um erro inesperado. Tente novamente.';
        
        // Safely extract the error message string
        const message = err.message || '';

        if (message.includes('Invalid login credentials')) {
            errorMessage = 'Credenciais de login inválidas. Verifique seu e-mail e senha.';
        } else if (message.includes('User already registered')) {
            errorMessage = 'Este e-mail já está cadastrado. Tente fazer login.';
        } else if (message.includes('Password should be at least 6 characters')) {
            errorMessage = 'A senha deve ter pelo menos 6 caracteres.';
        } else if (message.includes('Email not confirmed')) {
            errorMessage = 'Por favor, confirme seu e-mail antes de fazer login.';
        } else if (message.includes('to be a valid email')) {
            errorMessage = 'Por favor, insira um endereço de e-mail válido.';
        } else if (message) {
            // Use the original message if it's a string and not one of the common cases
            errorMessage = message;
        }

        setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen font-sora p-4 sm:p-8 flex items-center justify-center animate-fade-in">
      <div className="w-full max-w-md mx-auto">
        <header className="mb-8 text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
                <IconSparkles className="w-12 h-12 text-teal-400" />
                <h1 className="text-5xl sm:text-6xl font-bold bg-gradient-to-r from-teal-400 to-cyan-500 text-transparent bg-clip-text">
                AgencIA
                </h1>
            </div>
            <p className="text-slate-300 mt-2 text-xl">Sua agência criativa de IA autônoma.</p>
        </header>

        <div className="bg-white/5 backdrop-blur-xl p-8 rounded-2xl shadow-2xl border border-white/10">
          <h2 className="text-2xl font-bold text-center text-slate-100 mb-6">{isLoginView ? 'Acessar sua Conta' : 'Criar Nova Conta'}</h2>
          <form onSubmit={handleAuth} className="space-y-6">
            {!isLoginView && (
              <div>
                <label htmlFor="companyName" className="block text-sm font-medium text-slate-300 mb-2">Nome da Empresa</label>
                <input
                  id="companyName"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Sua Empresa Inc."
                  required
                  className="w-full bg-black/20 border border-white/10 rounded-lg shadow-sm p-3 text-sm focus:ring-1 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>
            )}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com"
                required
                className="w-full bg-black/20 border border-white/10 rounded-lg shadow-sm p-3 text-sm focus:ring-1 focus:ring-teal-500 focus:border-teal-500"
              />
            </div>
            <div>
              <label htmlFor="password"className="block text-sm font-medium text-slate-300 mb-2">Senha</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-black/20 border border-white/10 rounded-lg shadow-sm p-3 text-sm focus:ring-1 focus:ring-teal-500 focus:border-teal-500"
              />
            </div>
            
            {error && <p className="text-red-400 text-xs text-center">{error}</p>}
            {message && <p className="text-green-400 text-xs text-center">{message}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out shadow-lg hover:shadow-teal-500/30 disabled:opacity-50"
            >
              {loading && <IconArrowPath className="w-5 h-5 animate-spin" />}
              {isLoginView ? 'Entrar' : 'Cadastrar'}
            </button>
          </form>
          <p className="text-center text-sm text-slate-400 mt-6">
            {isLoginView ? "Não tem uma conta?" : "Já tem uma conta?"}
            <button onClick={() => { setIsLoginView(!isLoginView); setError(null); setMessage(null); }} className="font-semibold text-teal-400 hover:text-teal-300 ml-1">
              {isLoginView ? "Cadastre-se" : "Faça login"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;