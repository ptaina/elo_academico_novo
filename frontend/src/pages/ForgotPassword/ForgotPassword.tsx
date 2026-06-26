import { useState } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, ArrowLeft } from 'lucide-react';
import { Input } from '../../components/Atoms/Input/Input';
import { Button } from '../../components/Atoms/Button/Button';
import styles from './ForgotPassword.module.css';

interface ForgotPasswordFormData {
  email: string;
}

export function ForgotPassword() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<ForgotPasswordFormData>({ email: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  function isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function handleEmailChange(event: ChangeEvent<HTMLInputElement>): void {
    setFormData({ email: event.target.value });
    if (error) setError('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (!isValidEmail(formData.email)) {
      setError('Informe um e-mail válido');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Envia o e-mail ao backend para verificar se existe no banco de dados
       const response = await fetch('/api/auth/forgot-password', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email }),
       });
       if (!response.ok) throw new Error('E-mail não encontrado em nossa base de dados.');

      navigate('/reset-password', { state: { email: formData.email } });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Ocorreu um erro inesperado. Tente novamente.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.iconBadge}>
          <Mail size={24} strokeWidth={2} />
        </div>

        <header className={styles.formHeader}>
          <h1 className={styles.formTitle}>Esqueceu sua senha?</h1>
          <p className={styles.formSubtitle}>
            Informe seu e-mail cadastrado para prosseguir com a redefinição de sua senha.
          </p>
        </header>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <Input
            id="email"
            label="E-mail"
            type="email"
            placeholder="seu@email.com"
            value={formData.email}
            onChange={handleEmailChange}
            error={error}
            autoComplete="email"
            autoFocus
          />

          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading}
            className={styles.submitButton}
          >
            Continuar &rarr;
          </Button>
        </form>

        <Link to="/login" className={styles.backLink}>
          <ArrowLeft size={16} />
          Voltar para o login
        </Link>
      </div>
    </div>
  );
}