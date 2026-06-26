import { useState } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, ArrowLeft } from 'lucide-react';
import { Input } from '../../components/Atoms/Input/Input';
import { Button } from '../../components/Atoms/Button/Button';
import styles from './ResetPassword.module.css';

interface ResetPasswordFormData {
  email: string;
  cpf: string;
  password: string;
  confirmPassword: string;
}

interface ResetPasswordFormErrors {
  email?: string;
  cpf?: string;
  password?: string;
  confirmPassword?: string;
  form?: string;
}

interface LocationState {
  email?: string;
}

export function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as LocationState | null;

  const [formData, setFormData] = useState<ResetPasswordFormData>({
    email: locationState?.email ?? '',
    cpf: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<ResetPasswordFormErrors>({});
  const [isLoading, setIsLoading] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined, form: undefined }));
  }

  function validate(): boolean {
    const newErrors: ResetPasswordFormErrors = {};

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      newErrors.email = 'O e-mail é obrigatório';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Informe um e-mail válido';
    }

    const cpfDigits = formData.cpf.replace(/\D/g, '');
    if (!formData.cpf) {
      newErrors.cpf = 'O CPF é obrigatório';
    } else if (cpfDigits.length !== 11) {
      newErrors.cpf = 'O CPF deve conter 11 dígitos';
    }

    if (!formData.password) {
      newErrors.password = 'A senha é obrigatória';
    } else if (formData.password.length < 8) {
      newErrors.password = 'A senha deve ter no mínimo 8 caracteres';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Confirme a nova senha';
    } else if (formData.confirmPassword !== formData.password) {
      newErrors.confirmPassword = 'As senhas não coincidem';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (!validate()) return;

    setIsLoading(true);
    setErrors({});

    try {
      const payload = {
        email: formData.email.trim().toLowerCase(),
        cpf: formData.cpf.replace(/\D/g, ''),
        password: formData.password,
      };

      // Envia e-mail, CPF e nova senha ao backend para validar identidade e atualizar no banco
       const response = await fetch('/api/auth/reset-password', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify(payload),
       });
       if (!response.ok) {
         const data = await response.json();
         throw new Error(data.message ?? 'Erro ao redefinir a senha.');
       }

      navigate('/login');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Ocorreu um erro inesperado. Tente novamente.';
      setErrors({ form: message });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.iconBadge}>
          <Lock size={24} strokeWidth={2} />
        </div>

        <header className={styles.formHeader}>
          <h1 className={styles.formTitle}>Criar nova senha</h1>
          <p className={styles.formSubtitle}>
            Escolha uma senha forte para manter sua conta protegida.
          </p>
        </header>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <Input
            id="email"
            name="email"
            label="E-mail da conta"
            type="email"
            placeholder="seu@email.com"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            autoComplete="email"
            autoFocus
          />

          <Input
            id="cpf"
            name="cpf"
            label="CPF"
            type="text"
            placeholder="000.000.000-00"
            value={formData.cpf}
            onChange={handleChange}
            error={errors.cpf}
            autoComplete="off"
          />

          <div className={styles.inputGroup}>
            <Input
              id="password"
              name="password"
              label="Nova senha"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              autoComplete="new-password"
            />
            {!errors.password && (
              <span className={styles.helperText}>Mínimo de 8 caracteres</span>
            )}
          </div>

          <Input
            id="confirmPassword"
            name="confirmPassword"
            label="Confirmar senha"
            type="password"
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            autoComplete="new-password"
          />

          {errors.form && (
            <p className={styles.formError} role="alert">
              {errors.form}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading}
            className={styles.submitButton}
          >
            Redefinir senha &rarr;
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