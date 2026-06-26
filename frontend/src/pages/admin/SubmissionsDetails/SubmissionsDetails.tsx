import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Badge }  from '../../../components/Atoms/Badge/Badge';
import { Button } from '../../../components/Atoms/Button/Button';
import type { Submission } from '../../../components/Organisms/SubmissionsTable/SubmissionsTable';
import styles from './SubmissionsDetails.module.css';

const qualisOptions   = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4', 'C'];
const categoryOptions = [
  'Ciências Exatas', 'Ciências Humanas', 'Ciências Biológicas',
  'Ciências da Saúde', 'Ciências Agrárias', 'Engenharias',
  'Ciências Sociais Aplicadas', 'Linguística, Letras e Artes',
];

type EditableFields = Omit<Submission, 'id' | 'submittedBy' | 'submittedAt'>;

function buildForm(s: Submission): EditableFields {
  return {
    journalName:  s.journalName,
    area:         s.area,
    issn:         s.issn,
    qualis:       s.qualis,
    description:  s.description,
    officialLink: s.officialLink,
    category:     s.category,
    hasFee:       s.hasFee,
  };
}

export function SubmissionsDetailsPage() {
  const { id }   = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [submission, setSubmission] = useState<Submission | null>(null);
  const [form, setForm]             = useState<EditableFields | null>(null);
  const [isEditing, setIsEditing]   = useState<boolean>(false);
  const [isLoading, setIsLoading]   = useState<boolean>(true);
  const [isSaving, setIsSaving]     = useState<boolean>(false);
  const [error, setError]           = useState<string>('');

  useEffect(() => {
    async function fetchSubmission(): Promise<void> {
      try {
        setIsLoading(true);
        setError('');

         const response = await fetch(`/api/submissions/${id}`);
         const data: Submission = await response.json();
         setSubmission(data);
         setForm(buildForm(data));

      } catch (err) {
        setError('Não foi possível carregar os dados da submissão. Tente novamente.');
        console.error('[SubmissionsDetails] fetchSubmission:', err);
      } finally {
        setIsLoading(false);
      }
    }

    void fetchSubmission();
  }, [id]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ): void {
    const { name, value } = e.target;
    setForm((prev) => (prev ? { ...prev, [name]: value } : prev));
  }

  function handleFeeChange(value: boolean): void {
    setForm((prev) => (prev ? { ...prev, hasFee: value } : prev));
  }

  async function handleSave(): Promise<void> {
    if (!submission || !form) return;
    try {
      setIsSaving(true);
      setError('');

       await fetch(`/api/submissions/${submission.id}`, {
         method: 'PUT',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify(form),
       });

      setSubmission({ ...submission, ...form });
      setIsEditing(false);
    } catch (err) {
      setError('Não foi possível salvar as alterações. Tente novamente.');
      console.error('[SubmissionsDetails] handleSave:', err);
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancel(): void {
    if (!submission) return;
    setForm(buildForm(submission));
    setIsEditing(false);
  }

  if (isLoading) {
    return (
      <div className={styles.page}>
        <p className={styles.loading}>Carregando...</p>
      </div>
    );
  }

  if (!submission || !form) {
    return (
      <div className={styles.page}>
        <div className={styles.notFound}>
          <p>{error || 'Submissão não encontrada.'}</p>
          <Button variant="secondary" onClick={() => navigate('/admin/submissions')}>
            ← Voltar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <button className={styles.backBtn} onClick={() => navigate('/admin/submissions')}>
          <span className={styles.backArrow}>←</span>
          Voltar
        </button>
        <h1 className={styles.pageTitle}>Detalhes da Submissão</h1>
        <div className={styles.pageHeaderSpacer} />
      </header>

      <main className={styles.content}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <h2 className={styles.cardTitle}>{submission.journalName}</h2>
              <p className={styles.cardSub}>
                Enviada por <strong>{submission.submittedBy}</strong> em {submission.submittedAt}
              </p>
            </div>
            {!isEditing && (
              <button className={styles.editBtn} onClick={() => setIsEditing(true)}>
                ✏ Editar
              </button>
            )}
          </div>

          <div className={styles.divider} />

          {error && <p className={styles.loading}>{error}</p>}

          {!isEditing && (
            <div className={styles.readGrid}>
              <div className={styles.fieldBlock}>
                <span className={styles.fieldLabel}>Nome da Revista</span>
                <span className={styles.fieldValue}>{submission.journalName}</span>
              </div>
              <div className={styles.fieldBlock}>
                <span className={styles.fieldLabel}>ISSN</span>
                <span className={styles.fieldValue}>{submission.issn}</span>
              </div>
              <div className={styles.fieldBlock}>
                <span className={styles.fieldLabel}>Qualis</span>
                <Badge label={submission.qualis} />
              </div>
              <div className={styles.fieldBlock}>
                <span className={styles.fieldLabel}>Área</span>
                <span className={styles.fieldValue}>{submission.area}</span>
              </div>
              <div className={`${styles.fieldBlock} ${styles.fullWidth}`}>
                <span className={styles.fieldLabel}>Descrição</span>
                <p className={styles.fieldDescription}>{submission.description}</p>
              </div>
              <div className={`${styles.fieldBlock} ${styles.fullWidth}`}>
                <span className={styles.fieldLabel}>Link Oficial</span>
                <a
                  href={submission.officialLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.fieldLink}
                >
                  {submission.officialLink}
                </a>
              </div>
              <div className={styles.fieldBlock}>
                <span className={styles.fieldLabel}>Categoria Sugerida</span>
                <span className={styles.fieldValue}>{submission.category}</span>
              </div>
              <div className={styles.fieldBlock}>
                <span className={styles.fieldLabel}>Taxa de Publicação</span>
                <Badge label={submission.hasFee ? 'Possui taxa' : 'Sem taxa'} />
              </div>
              <div className={styles.fieldBlock}>
                <span className={styles.fieldLabel}>Enviado por</span>
                <span className={styles.fieldValue}>{submission.submittedBy}</span>
              </div>
              <div className={styles.fieldBlock}>
                <span className={styles.fieldLabel}>Data de Envio</span>
                <span className={styles.fieldValue}>{submission.submittedAt}</span>
              </div>
            </div>
          )}

          {isEditing && (
            <div className={styles.editForm}>
              <div className={styles.editGrid}>
                <div className={styles.inputBlock}>
                  <label className={styles.inputLabel} htmlFor="journalName">Nome da Revista</label>
                  <input id="journalName" name="journalName" className={styles.input} value={form.journalName} onChange={handleChange} />
                </div>
                <div className={styles.inputBlock}>
                  <label className={styles.inputLabel} htmlFor="issn">ISSN</label>
                  <input id="issn" name="issn" className={styles.input} value={form.issn} onChange={handleChange} />
                </div>
                <div className={styles.inputBlock}>
                  <label className={styles.inputLabel} htmlFor="qualis">Qualis</label>
                  <select id="qualis" name="qualis" className={styles.select} value={form.qualis} onChange={handleChange}>
                    {qualisOptions.map((q) => <option key={q} value={q}>{q}</option>)}
                  </select>
                </div>
                <div className={styles.inputBlock}>
                  <label className={styles.inputLabel} htmlFor="area">Área</label>
                  <input id="area" name="area" className={styles.input} value={form.area} onChange={handleChange} />
                </div>
                <div className={`${styles.inputBlock} ${styles.fullWidth}`}>
                  <label className={styles.inputLabel} htmlFor="description">Descrição</label>
                  <textarea id="description" name="description" className={styles.textarea} value={form.description} onChange={handleChange} rows={4} />
                </div>
                <div className={`${styles.inputBlock} ${styles.fullWidth}`}>
                  <label className={styles.inputLabel} htmlFor="officialLink">Link Oficial</label>
                  <input id="officialLink" name="officialLink" className={styles.input} value={form.officialLink} onChange={handleChange} />
                </div>
                <div className={styles.inputBlock}>
                  <label className={styles.inputLabel} htmlFor="category">Categoria Sugerida</label>
                  <select id="category" name="category" className={styles.select} value={form.category} onChange={handleChange}>
                    {categoryOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className={styles.inputBlock}>
                  <span className={styles.inputLabel}>Taxa de Publicação</span>
                  <div className={styles.radioGroup}>
                    <label className={styles.radioLabel}>
                      <input type="radio" name="hasFee" className={styles.radioInput} checked={!form.hasFee} onChange={() => handleFeeChange(false)} />
                      Sem taxa
                    </label>
                    <label className={styles.radioLabel}>
                      <input type="radio" name="hasFee" className={styles.radioInput} checked={form.hasFee} onChange={() => handleFeeChange(true)} />
                      Possui taxa
                    </label>
                  </div>
                </div>
              </div>

              <div className={styles.editFooter}>
                <Button variant="secondary" size="md" onClick={handleCancel} disabled={isSaving}>
                  Cancelar
                </Button>
                <Button variant="primary" size="md" onClick={handleSave} disabled={isSaving}>
                  {isSaving ? 'Salvando...' : 'Salvar Alterações'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}