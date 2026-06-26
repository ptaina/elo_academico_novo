import { useState } from 'react';
import type * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { Input } from '../../../components/Atoms/Input/Input';
import { Button } from '../../../components/Atoms/Button/Button';
import styles from './AdminCreate.module.css';

interface AdminCreateForm {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface AdminCreateFormErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const EMPTY_FORM: AdminCreateForm = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN_LENGTH = 8;

function validateForm(form: AdminCreateForm): AdminCreateFormErrors {
  const errors: AdminCreateFormErrors = {};

  if (!form.fullName.trim()) {
    errors.fullName = 'O nome completo é obrigatório.';
  } else if (form.fullName.trim().length < 3) {
    errors.fullName = 'O nome deve ter ao menos 3 caracteres.';
  }

  if (!form.email.trim()) {
    errors.email = 'O e-mail é obrigatório.';
  } else if (!EMAIL_REGEX.test(form.email)) {
    errors.email = 'Informe um e-mail válido.';
  }

  if (!form.password) {
    errors.password = 'A senha é obrigatória.';
  } else if (form.password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `A senha deve ter ao menos ${PASSWORD_MIN_LENGTH} caracteres.`;
  }

  if (!form.confirmPassword) {
    errors.confirmPassword = 'Confirme a senha.';
  } else if (form.password !== form.confirmPassword) {
    errors.confirmPassword = 'As senhas não coincidem.';
  }

  return errors;
}

function hasErrors(errors: AdminCreateFormErrors): boolean {
  return Object.values(errors).some(Boolean);
}


export function AdminCreate() {
  const navigate = useNavigate();

  const [form, setForm] = useState<AdminCreateForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<AdminCreateFormErrors>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>('');

  function handleChange(e: React.ChangeEvent<HTMLInputElement>): void {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    if (errors[name as keyof AdminCreateFormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();

    const validationErrors = validateForm(form);
    if (hasErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: 'admin' as const,
      };

       const response = await fetch('/api/admin/users', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify(payload),
       });
       if (!response.ok) throw new Error('Erro ao cadastrar administrador.');
       await response.json();

      setSuccessMessage(`Admin "${payload.fullName}" cadastrado com sucesso!`);
      setForm(EMPTY_FORM);

      setTimeout(() => navigate('/admin/users'), 1800);
    } catch {
      setErrors({ email: 'Ocorreu um erro ao cadastrar. Tente novamente.' });
    } finally {
      setIsLoading(false);
    }
  }

  const isFormEmpty =
    !form.fullName && !form.email && !form.password && !form.confirmPassword;


  return (
    <div className={styles.page}>

      <header className={styles.topbar}>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/admin/users')}
          type="button"
          aria-label="Voltar para Usuários"
        >
          ← Voltar
        </Button>

        <h1 className={styles.pageTitle}>Cadastrar Novo Admin</h1>

        <div className={styles.topbarSpacer} aria-hidden="true" />
      </header>

      <main className={styles.content}>

        {successMessage && (
          <div className={styles.successBanner} role="status" aria-live="polite">
            <ShieldCheck size={16} aria-hidden="true" />
            <span>{successMessage}</span>
          </div>
        )}

        <div className={styles.card}>

          <div className={styles.cardHeader}>
            <div className={styles.cardIconWrapper} aria-hidden="true">
              <ShieldCheck size={20} strokeWidth={2} />
            </div>
            <div>
              <h2 className={styles.cardTitle}>Novo Administrador</h2>
              <p className={styles.cardSubtitle}>
                Preencha os dados abaixo. O novo admin terá acesso completo ao painel.
              </p>
            </div>
          </div>

          <div className={styles.divider} />

          <form
            className={styles.form}
            onSubmit={handleSubmit}
            noValidate
            aria-label="Formulário de cadastro de administrador"
          >

            <div className={styles.fieldRow}>
              <Input
                id="fullName"
                name="fullName"
                label="Nome Completo *"
                type="text"
                placeholder="Ex: Ana Carolina Souza"
                value={form.fullName}
                onChange={handleChange}
                error={errors.fullName}
                autoComplete="name"
                autoFocus
                disabled={isLoading}
              />

              <Input
                id="email"
                name="email"
                label="E-mail *"
                type="email"
                placeholder="admin@dominio.com"
                value={form.email}
                onChange={handleChange}
                error={errors.email}
                autoComplete="email"
                disabled={isLoading}
              />
            </div>

            <div className={styles.fieldRow}>
              <Input
                id="password"
                name="password"
                label="Senha *"
                type="password"
                placeholder="Mínimo 8 caracteres"
                value={form.password}
                onChange={handleChange}
                error={errors.password}
                autoComplete="new-password"
                disabled={isLoading}
              />

              <Input
                id="confirmPassword"
                name="confirmPassword"
                label="Confirmar Senha *"
                type="password"
                placeholder="Repita a senha"
                value={form.confirmPassword}
                onChange={handleChange}
                error={errors.confirmPassword}
                autoComplete="new-password"
                disabled={isLoading}
              />
            </div>

            <div className={styles.infoBox} role="note">
              <span className={styles.infoIcon} aria-hidden="true">ℹ</span>
              <p className={styles.infoText}>
                O nível de acesso será definido como <strong>Admin</strong> por padrão.
                Somente o Admin Principal pode promover ou revogar permissões.
              </p>
            </div>

            <div className={styles.formFooter}>
              <Button
                variant="secondary"
                size="md"
                type="button"
                onClick={() => navigate('/admin/users')}
                disabled={isLoading}
              >
                Cancelar
              </Button>

              <Button
                variant="primary"
                size="md"
                type="submit"
                isLoading={isLoading}
                disabled={isLoading || isFormEmpty}
              >
                {isLoading ? 'Cadastrando…' : 'Cadastrar Admin'}
              </Button>
            </div>

          </form>
        </div>
      </main>
    </div>
  );
}