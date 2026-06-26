import { useState } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '../../components/Atoms/Input/Input';
import { Button } from '../../components/Atoms/Button/Button';
import { useAuth } from '../../context/AuthContext';
import styles from './Login.module.css';

interface LoginFormState {
  email: string;
  password: string;
}

export function Login() {
  const { login } = useAuth();
  const navigate   = useNavigate();

  const [formData, setFormData]   = useState<LoginFormState>({ email: '', password: '' });
  const [error, setError]         = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      await login(formData.email, formData.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao entrar. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>): void {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  return (
    <div className={styles.container}>
      <aside className={styles.leftPanel}>
        <div className={styles.leftContent}>
          <h1 className={styles.brandName}>Elo Acadêmico</h1>
          <p className={styles.brandSubtitle}>
            Conectando pesquisadores às melhores revistas científicas do Brasil
          </p>
        </div>
      </aside>

      <main className={styles.rightPanel}>
        <div className={styles.formWrapper}>
          <div className={styles.formHeader}>
            <h2 className={styles.formTitle}>Entrar</h2>
            <p className={styles.formSubtitle}>Acesse sua conta para continuar</p>
          </div>

          <form onSubmit={handleSubmit} className={styles.form} noValidate>
            <div className={styles.fieldGroup}>
              <label htmlFor="email" className={styles.label}>E-mail</label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="seu@email.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="password" className={styles.label}>Senha</label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
              />
            </div>

            <div className={styles.rememberRow}>
              <Link to="/forgot-password" className={styles.forgotLink}>
                Esqueceu a senha?
              </Link>
            </div>

            {error && (
              <p role="alert" style={{ color: 'var(--color-error, red)', fontSize: '0.875rem' }}>
                {error}
              </p>
            )}

            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Entrando…' : 'Entrar →'}
            </Button>
          </form>

          <p className={styles.createAccountText}>
            Não tem uma conta?{' '}
            <Link to="/register" className={styles.createAccountLink}>Criar Conta</Link>
          </p>

          <Link to="/" className={styles.backLink}>← Voltar para página inicial</Link>
        </div>
      </main>
    </div>
  );
}
