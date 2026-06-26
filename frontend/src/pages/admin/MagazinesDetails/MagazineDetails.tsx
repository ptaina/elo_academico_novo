import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Badge }  from '../../../components/Atoms/Badge/Badge';
import { Button } from '../../../components/Atoms/Button/Button';
import type { Magazine } from '../../../components/Organisms/MagazineTable/MagazineTable';
import styles from './MagazinesDetails.module.css';

const qualisOptions = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4', 'C'];
const categoryOptions = [
  'Ciências Exatas', 'Ciências Humanas', 'Ciências Biológicas',
  'Ciências da Saúde', 'Ciências Agrárias', 'Engenharias',
  'Ciências Sociais Aplicadas', 'Linguística, Letras e Artes',
];

type EditableFields = Omit<Magazine, 'id'>;

function buildForm(m: Magazine): EditableFields {
  return {
    name: m.name, issn: m.issn, knowledgeArea: m.knowledgeArea, qualis: m.qualis,
    description: m.description, officialLink: m.officialLink,
    category: m.category, hasFee: m.hasFee,
  };
}

export function MagazineDetails() {
  const { id }   = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [magazine, setMagazine]   = useState<Magazine | null>(null);
  const [form, setForm]           = useState<EditableFields | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving]   = useState<boolean>(false);
  const [error, setError]         = useState<string>('');

  useEffect(() => {
    async function fetchMagazine(): Promise<void> {
      try {
        setIsLoading(true);
        setError('');

        const response = await fetch(`/api/magazines/${id}`);
        const data: Magazine = await response.json();
        setMagazine(data);
        setForm(buildForm(data));

      } catch (err) {
        setError('Não foi possível carregar os dados da revista. Tente novamente.');
        console.error('[MagazineDetails] fetchMagazine:', err);
      } finally {
        setIsLoading(false);
      }
    }

    void fetchMagazine();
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
    if (!magazine || !form) return;
    try {
      setIsSaving(true);
      setError('');

      await fetch(`/api/magazines/${magazine.id}`, {
         method: 'PUT',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify(form),
      });

      setMagazine({ ...magazine, ...form });
      setIsEditing(false);
    } catch (err) {
      setError('Não foi possível salvar as alterações. Tente novamente.');
      console.error('[MagazineDetails] handleSave:', err);
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancel(): void {
    if (!magazine) return;
    setForm(buildForm(magazine));
    setIsEditing(false);
  }

  if (isLoading) {
    return (
      <div className={styles.page}>
        <p className={styles.pageTitle}>Carregando...</p>
      </div>
    );
  }

  if (!magazine || !form) {
    return (
      <div className={styles.page}>
        <div className={styles.notFound}>
          <p>{error || 'Revista não encontrada.'}</p>
          <Button variant="secondary" onClick={() => navigate('/admin/magazines')}>← Voltar</Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <Button variant="ghost" size="sm" onClick={() => navigate('/admin/magazines')}>
          ← Voltar
        </Button>
        <h1 className={styles.pageTitle}>Detalhes da Revista</h1>
        <div className={styles.spacer} />
      </header>

      <main className={styles.content}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <h2 className={styles.cardTitle}>{magazine.name}</h2>
              <p className={styles.cardSub}>ISSN {magazine.issn}</p>
            </div>
            {!isEditing && (
              <Button variant="secondary" size="sm" onClick={() => setIsEditing(true)}>
                ✏ Editar
              </Button>
            )}
          </div>

          <div className={styles.divider} />

          {error && <p className={styles.pageTitle}>{error}</p>}

          {!isEditing && (
            <div className={styles.readGrid}>
              <div className={styles.fieldBlock}>
                <span className={styles.fieldLabel}>Nome da Revista</span>
                <span className={styles.fieldValue}>{magazine.name}</span>
              </div>
              <div className={styles.fieldBlock}>
                <span className={styles.fieldLabel}>ISSN</span>
                <span className={styles.fieldValue}>{magazine.issn}</span>
              </div>
              <div className={styles.fieldBlock}>
                <span className={styles.fieldLabel}>Qualis</span>
                <Badge label={magazine.qualis} />
              </div>
              <div className={styles.fieldBlock}>
                <span className={styles.fieldLabel}>Área</span>
                <span className={styles.fieldValue}>{magazine.knowledgeArea}</span>
              </div>
              <div className={`${styles.fieldBlock} ${styles.fullWidth}`}>
                <span className={styles.fieldLabel}>Descrição</span>
                <p className={styles.fieldDescription}>{magazine.description}</p>
              </div>
              <div className={`${styles.fieldBlock} ${styles.fullWidth}`}>
                <span className={styles.fieldLabel}>Link Oficial</span>
                <a href={magazine.officialLink} target="_blank" rel="noopener noreferrer" className={styles.fieldLink}>
                  {magazine.officialLink}
                </a>
              </div>
              <div className={styles.fieldBlock}>
                <span className={styles.fieldLabel}>Categoria</span>
                <span className={styles.fieldValue}>{magazine.category}</span>
              </div>
              <div className={styles.fieldBlock}>
                <span className={styles.fieldLabel}>Taxa de Publicação</span>
                <Badge label={magazine.hasFee ? 'Possui taxa' : 'Sem taxa'} />
              </div>
            </div>
          )}

          {isEditing && (
            <div className={styles.editForm}>
              <div className={styles.editGrid}>
                <div className={styles.inputBlock}>
                  <label className={styles.inputLabel} htmlFor="name">Nome da Revista</label>
                  <input id="name" name="name" className={styles.input} value={form.name} onChange={handleChange} />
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
                  <label className={styles.inputLabel} htmlFor="knowledgeArea">Área</label>
                  <input id="knowledgeArea" name="knowledgeArea" className={styles.input} value={form.knowledgeArea} onChange={handleChange} />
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
                  <label className={styles.inputLabel} htmlFor="category">Categoria</label>
                  <select id="category" name="category" className={styles.select} value={form.category} onChange={handleChange}>
                    {categoryOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className={styles.inputBlock}>
                  <span className={styles.inputLabel}>Taxa de Publicação</span>
                  <div className={styles.radioGroup}>
                    <label className={styles.radioLabel}>
                      <input type="radio" className={styles.radioInput} checked={!form.hasFee} onChange={() => handleFeeChange(false)} />
                      Sem taxa
                    </label>
                    <label className={styles.radioLabel}>
                      <input type="radio" className={styles.radioInput} checked={form.hasFee} onChange={() => handleFeeChange(true)} />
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