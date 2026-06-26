import { useState } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { Input } from '../../components/Atoms/Input/Input';
import { Button } from '../../components/Atoms/Button/Button';
import styles from './CreateAccount.module.css';

// ─── Interfaces ───────────────────────────────────────────────────────────────

interface RegisterFormData {
  name: string;
  cpf: string;
  email: string;
  password: string;
  phone: string;
  zipCode: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  acceptedTerms: boolean;
}

interface RegisterFormErrors {
  name?: string;
  cpf?: string;
  email?: string;
  password?: string;
  phone?: string;
  zipCode?: string;
  street?: string;
  number?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  acceptedTerms?: string;
  form?: string;
}

// ─── Máscaras ─────────────────────────────────────────────────────────────────

const formatCPF = (value: string): string =>
  value
    .replace(/\D/g, '')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})/, '$1-$2')
    .replace(/(-\d{2})\d+?$/, '$1');

const formatPhone = (value: string): string =>
  value
    .replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d{1,4})/, '$1-$2')
    .replace(/(-\d{4})\d+?$/, '$1');

const formatZipCode = (value: string): string =>
  value
    .replace(/\D/g, '')
    .replace(/(\d{5})(\d{1,3})/, '$1-$2')
    .replace(/(-\d{3})\d+?$/, '$1');

const MASKED_FIELDS: Record<string, (v: string) => string> = {
  cpf:     formatCPF,
  phone:   formatPhone,
  zipCode: formatZipCode,
};

const EMPTY_FORM: RegisterFormData = {
  name:         '',
  cpf:          '',
  email:        '',
  password:     '',
  phone:        '',
  zipCode:      '',
  street:       '',
  number:       '',
  complement:   '',
  neighborhood: '',
  city:         '',
  state:        '',
  acceptedTerms: false,
};


export function CreateAccount() {
  const [formData, setFormData] = useState<RegisterFormData>(EMPTY_FORM);
  const [errors, setErrors]     = useState<RegisterFormErrors>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);

  function handleInputChange(event: ChangeEvent<HTMLInputElement>): void {
    const { name, value, type, checked } = event.target;

    const masker = MASKED_FIELDS[name];
    const finalValue = type === 'checkbox' ? checked : (masker ? masker(value) : value);

    setFormData((prev) => ({ ...prev, [name]: finalValue }));

    if (errors[name as keyof RegisterFormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined, form: undefined }));
    }
  }

  function validate(): boolean {
    const newErrors: RegisterFormErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.name.trim() || formData.name.trim().length < 3)
      newErrors.name = 'Informe seu nome completo (mínimo 3 caracteres).';

    if (formData.cpf.replace(/\D/g, '').length !== 11)
      newErrors.cpf = 'CPF deve conter 11 dígitos.';

    if (!emailRegex.test(formData.email))
      newErrors.email = 'Informe um e-mail válido.';

    if (formData.password.length < 8)
      newErrors.password = 'A senha deve ter no mínimo 8 caracteres.';

    if (formData.phone.replace(/\D/g, '').length < 10)
      newErrors.phone = 'Informe um telefone válido.';

    if (formData.zipCode.replace(/\D/g, '').length !== 8)
      newErrors.zipCode = 'CEP deve conter 8 dígitos.';

    if (!formData.street.trim())
      newErrors.street = 'Informe a rua.';

    if (!formData.number.trim())
      newErrors.number = 'Informe o número.';

    if (!formData.neighborhood.trim())
      newErrors.neighborhood = 'Informe o bairro.';

    if (!formData.city.trim())
      newErrors.city = 'Informe a cidade.';

    if (!formData.state.trim())
      newErrors.state = 'Informe o estado.';

    if (!formData.acceptedTerms)
      newErrors.acceptedTerms = 'Você deve aceitar os termos para continuar.';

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
        name:         formData.name.trim(),
        email:        formData.email.trim().toLowerCase(),
        password:     formData.password,
        cpf:          formData.cpf.replace(/\D/g, ''),
        phone:        formData.phone.replace(/\D/g, ''),
        zipCode:      formData.zipCode.replace(/\D/g, ''),
        street:       formData.street.trim(),
        number:       formData.number.trim(),
        complement:   formData.complement.trim(),
        neighborhood: formData.neighborhood.trim(),
        city:         formData.city.trim(),
        state:        formData.state.trim(),
      };

      const response = await fetch('/api/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, confirmPassword: formData.password }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error((data as { message?: string }).message ?? 'Erro ao criar a conta. Tente novamente.');
      }
      setFormData(EMPTY_FORM);

      // navigate('/login'); // redirecionar após o cadastro bem-sucedido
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
      {/* Painel esquerdo */}
      <section className={styles.leftPanel}>
        <div className={styles.backgroundPattern} />
        <div className={styles.glowCircle1} />
        <div className={styles.glowCircle2} />
        <div className={styles.leftContent}>
          <h1 className={styles.logoTitle}>Elo Acadêmico</h1>
          <p className={styles.logoSubtitle}>
            Junte-se à comunidade acadêmica e descubra as melhores oportunidades de publicação
          </p>
        </div>
      </section>

      {/* Painel direito forms */}
      <main className={styles.rightPanel}>
        <div className={styles.formWrapper}>
          <header className={styles.formHeader}>
            <h2 className={styles.formTitle}>Criar Conta</h2>
            <p className={styles.formSubtitle}>Preencha os dados para começar</p>
          </header>

          <form onSubmit={handleSubmit} className={styles.form} noValidate>

            {/* Dados pessoais */}
            <fieldset className={styles.fieldset}>
              <legend className={styles.fieldsetLegend}>Dados pessoais</legend>

              <Input
                label="Nome Completo"
                name="name"
                type="text"
                placeholder="Digite seu nome completo"
                value={formData.name}
                onChange={handleInputChange}
                error={errors.name}
                required
              />

              <div className={styles.fieldRow}>
                <Input
                  label="CPF"
                  name="cpf"
                  type="text"
                  placeholder="000.000.000-00"
                  value={formData.cpf}
                  onChange={handleInputChange}
                  error={errors.cpf}
                  required
                  maxLength={14}
                />
                <Input
                  label="Telefone"
                  name="phone"
                  type="tel"
                  placeholder="(00) 00000-0000"
                  value={formData.phone}
                  onChange={handleInputChange}
                  error={errors.phone}
                  required
                  maxLength={15}
                />
              </div>

              <Input
                label="E-mail"
                name="email"
                type="email"
                placeholder="seu@email.com"
                value={formData.email}
                onChange={handleInputChange}
                error={errors.email}
                required
              />

              <div className={styles.inputGroup}>
                <Input
                  label="Senha"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleInputChange}
                  error={errors.password}
                  required
                />
                {!errors.password && (
                  <span className={styles.helperText}>Mínimo de 8 caracteres</span>
                )}
              </div>
            </fieldset>

            {/* Endereço */}
            <fieldset className={styles.fieldset}>
              <legend className={styles.fieldsetLegend}>Endereço</legend>

              <div className={styles.fieldRow}>
                <div className={styles.fieldColNarrow}>
                  <Input
                    label="CEP"
                    name="zipCode"
                    type="text"
                    placeholder="00000-000"
                    value={formData.zipCode}
                    onChange={handleInputChange}
                    error={errors.zipCode}
                    required
                    maxLength={9}
                  />
                </div>
                <div className={styles.fieldColWide}>
                  <Input
                    label="Rua"
                    name="street"
                    type="text"
                    placeholder="Nome da rua ou avenida"
                    value={formData.street}
                    onChange={handleInputChange}
                    error={errors.street}
                    required
                  />
                </div>
              </div>

              <div className={styles.fieldRow}>
                <div className={styles.fieldColNarrow}>
                  <Input
                    label="Número"
                    name="number"
                    type="text"
                    placeholder="Ex: 142"
                    value={formData.number}
                    onChange={handleInputChange}
                    error={errors.number}
                    required
                  />
                </div>
                <div className={styles.fieldColWide}>
                  <Input
                    label="Complemento"
                    name="complement"
                    type="text"
                    placeholder="Apto, sala, bloco... (opcional)"
                    value={formData.complement}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className={styles.fieldRow}>
                <Input
                  label="Bairro"
                  name="neighborhood"
                  type="text"
                  placeholder="Nome do bairro"
                  value={formData.neighborhood}
                  onChange={handleInputChange}
                  error={errors.neighborhood}
                  required
                />
                <Input
                  label="Cidade"
                  name="city"
                  type="text"
                  placeholder="Nome da cidade"
                  value={formData.city}
                  onChange={handleInputChange}
                  error={errors.city}
                  required
                />
              </div>

              <div className={styles.fieldRow}>
                <div className={styles.fieldColNarrow}>
                  <Input
                    label="Estado (UF)"
                    name="state"
                    type="text"
                    placeholder="Ex: SP"
                    value={formData.state}
                    onChange={handleInputChange}
                    error={errors.state}
                    required
                    maxLength={2}
                  />
                </div>
              </div>
            </fieldset>

            {/* Termos */}
            <div className={styles.checkboxContainer}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="acceptedTerms"
                  checked={formData.acceptedTerms}
                  onChange={handleInputChange}
                  className={styles.hiddenCheckbox}
                  required
                />
                <span className={styles.customCheckbox} />
                <span className={styles.checkboxText}>
                  Concordo com os{' '}
                  <Link to="/termos" className={styles.inlineLink}>
                    Termos de Uso
                  </Link>{' '}
                  e{' '}
                  <Link to="/privacidade" className={styles.inlineLink}>
                    Política de Privacidade
                  </Link>
                </span>
              </label>
              {errors.acceptedTerms && (
                <p className={styles.fieldError}>{errors.acceptedTerms}</p>
              )}
            </div>

            {/* Erro global da API */}
            {errors.form && (
              <p className={styles.formError} role="alert">
                {errors.form}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              disabled={isLoading}
              className={styles.submitButton}
            >
              Criar Conta &rarr;
            </Button>
          </form>

          <footer className={styles.formFooter}>
            <p className={styles.loginRedirect}>
              Já tem uma conta?{' '}
              <Link to="/login" className={styles.footerLinkBold}>
                Entrar
              </Link>
            </p>
            <Link to="/" className={styles.backHomeLink}>
              &larr; Voltar para página inicial
            </Link>
          </footer>
        </div>
      </main>
    </div>
  );
}