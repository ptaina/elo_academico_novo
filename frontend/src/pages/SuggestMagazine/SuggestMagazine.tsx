import { useState } from 'react';
import { Button } from '../../components/Atoms/Button/Button';
import styles from './SuggestMagazine.module.css';

type QualisClassification = 'A1' | 'A2' | 'A3' | 'A4' | 'B1' | 'B2' | 'B3' | 'B4' | 'C' | '';

interface SuggestMagazineForm {
  name: string;
  issn: string;
  knowledgeArea: string;
  officialLink: string;
  qualis: QualisClassification;
  hasFee: boolean;
  description: string;
}

const knowledgeAreas: string[] = [
  'Ciências Exatas e da Terra',
  'Ciências Biológicas',
  'Engenharias',
  'Ciências da Saúde',
  'Ciências Agrárias',
  'Ciências Sociais Aplicadas',
  'Ciências Humanas',
  'Linguística, Letras e Artes',
  'Multidisciplinar',
];

const qualisOptions: Exclude<QualisClassification, ''>[] = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4', 'C'];

const emptyForm: SuggestMagazineForm = {
  name: '',
  issn: '',
  knowledgeArea: '',
  officialLink: '',
  qualis: '',
  hasFee: false,
  description: '',
};

export function SuggestMagazine() {
  const [form, setForm]               = useState<SuggestMagazineForm>(emptyForm);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isLoading, setIsLoading]     = useState<boolean>(false);
  const [error, setError]             = useState<string>('');

  const isSubmitDisabled =
    form.name.trim().length === 0 ||
    form.issn.trim().length === 0 ||
    form.knowledgeArea.trim().length === 0 ||
    form.officialLink.trim().length === 0 ||
    form.qualis.length === 0;

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ): void {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleFeeChange(value: boolean): void {
    setForm((prev) => ({ ...prev, hasFee: value }));
  }

  async function handleSubmit(): Promise<void> {
    if (isSubmitDisabled || isLoading) return;
    try {
      setIsLoading(true);
      setError('');

      await fetch('/api/suggestions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

      setIsSubmitted(true);
    } catch (err) {
      setError('Não foi possível enviar a sugestão. Tente novamente.');
      console.error('[SuggestMagazine] handleSubmit:', err);
    } finally {
      setIsLoading(false);
    }
  }

  function handleReset(): void {
    setForm(emptyForm);
    setIsSubmitted(false);
    setError('');
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>

        {isSubmitted && (
          <div className={styles.successWrapper}>
            <div className={styles.successIcon}>
              <svg viewBox="0 0 52 52" fill="none" className={styles.checkSvg}>
                <circle cx="26" cy="26" r="25" stroke="#16a34a" strokeWidth="2" fill="#f0fdf4" />
                <path
                  d="M15 26.5L22 33.5L37 18.5"
                  stroke="#16a34a"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h2 className={styles.successTitle}>Sugestão enviada com sucesso!</h2>
            <p className={styles.successText}>
              Muito obrigado pela sua contribuição! Nossa equipe fará a análise da
              revista sugerida e, se aprovada, ela logo fará parte do nosso{' '}
              <strong>Elo Acadêmico</strong>.
            </p>
            <Button variant="secondary" size="md" onClick={handleReset}>
              Enviar outra sugestão
            </Button>
          </div>
        )}

        {!isSubmitted && (
          <>
            <div className={styles.cardHeader}>
              <h1 className={styles.title}>Sugerir Nova Revista</h1>
              <p className={styles.subtitle}>
                Conhece uma revista científica que deveria estar no nosso acervo?
                Envie os dados abaixo para análise da nossa equipe.
              </p>
            </div>

            <div className={styles.divider} />

            {error && <p className={styles.subtitle}>{error}</p>}

            <div className={styles.form}>
              <div className={styles.inputBlock}>
                <label className={styles.inputLabel} htmlFor="name">
                  Nome da Revista
                  <span className={styles.required}> *</span>
                </label>
                <input
                  id="name"
                  name="name"
                  className={styles.input}
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Ex: Revista Brasileira de Computação"
                  autoFocus
                />
              </div>

              <div className={styles.row}>
                <div className={styles.inputBlock}>
                  <label className={styles.inputLabel} htmlFor="issn">
                    ISSN
                    <span className={styles.required}> *</span>
                  </label>
                  <input
                    id="issn"
                    name="issn"
                    className={styles.input}
                    value={form.issn}
                    onChange={handleChange}
                    placeholder="Ex: 1234-5678"
                  />
                </div>

                <div className={styles.inputBlock}>
                  <label className={styles.inputLabel} htmlFor="knowledgeArea">
                    Área de Conhecimento
                    <span className={styles.required}> *</span>
                  </label>
                  <select
                    id="knowledgeArea"
                    name="knowledgeArea"
                    className={styles.select}
                    value={form.knowledgeArea}
                    onChange={handleChange}
                  >
                    <option value="">Selecione uma área...</option>
                    {knowledgeAreas.map((area) => (
                      <option key={area} value={area}>{area}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={styles.row}>
                <div className={styles.inputBlock}>
                  <label className={styles.inputLabel} htmlFor="qualis">
                    Qualis
                    <span className={styles.required}> *</span>
                  </label>
                  <select
                    id="qualis"
                    name="qualis"
                    className={styles.select}
                    value={form.qualis}
                    onChange={handleChange}
                  >
                    <option value="">Selecione...</option>
                    {qualisOptions.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.inputBlock}>
                  <span className={styles.inputLabel}>Taxa de Publicação</span>
                  <div className={styles.radioGroup}>
                    <label className={styles.radioLabel}>
                      <input
                        type="radio"
                        className={styles.radioInput}
                        checked={!form.hasFee}
                        onChange={() => handleFeeChange(false)}
                      />
                      Sem taxa
                    </label>
                    <label className={styles.radioLabel}>
                      <input
                        type="radio"
                        className={styles.radioInput}
                        checked={form.hasFee}
                        onChange={() => handleFeeChange(true)}
                      />
                      Possui taxa
                    </label>
                  </div>
                </div>
              </div>

              <div className={styles.inputBlock}>
                <label className={styles.inputLabel} htmlFor="officialLink">
                  Link Oficial
                  <span className={styles.required}> *</span>
                </label>
                <input
                  id="officialLink"
                  name="officialLink"
                  type="url"
                  className={styles.input}
                  value={form.officialLink}
                  onChange={handleChange}
                  placeholder="https://..."
                />
              </div>

              <div className={styles.inputBlock}>
                <label className={styles.inputLabel} htmlFor="description">
                  Motivo / Descrição
                  <span className={styles.optional}> (opcional)</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  className={styles.textarea}
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Conte brevemente por que essa revista deveria ser incluída no acervo..."
                  rows={4}
                />
              </div>

              <div className={styles.submitWrapper}>
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleSubmit}
                  disabled={isSubmitDisabled || isLoading}
                >
                  {isLoading ? 'Enviando...' : 'Enviar Sugestão'}
                </Button>
              </div>
            </div>
          </>
        )}

      </div>
    </div>
  );
}