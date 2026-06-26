import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../components/Atoms/Button/Button';
import styles from './MagazineCreate.module.css';

interface MagazineCreateForm {
  name: string;
  issn: string;
  knowledgeArea: string;
  qualis: string;
  description: string;
  officialLink: string;
  category: string;
  hasFee: boolean;
}

const qualisOptions = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4', 'C'];
const categoryOptions = [
  'Ciências Exatas', 'Ciências Humanas', 'Ciências Biológicas',
  'Ciências da Saúde', 'Ciências Agrárias', 'Engenharias',
  'Ciências Sociais Aplicadas', 'Linguística, Letras e Artes',
];

const emptyForm: MagazineCreateForm = {
  name: '', issn: '', knowledgeArea: '', qualis: 'A1',
  description: '', officialLink: '', category: '', hasFee: false,
};

export function MagazineCreate() {
  const navigate = useNavigate();

  const [form, setForm]         = useState<MagazineCreateForm>(emptyForm);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError]       = useState<string>('');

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
    try {
      setIsLoading(true);
      setError('');

      await fetch('/api/magazines', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      navigate('/admin/magazines');
    } catch (err) {
      setError('Não foi possível cadastrar a revista. Tente novamente.');
      console.error('[MagazineCreate] handleSubmit:', err);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <Button variant="ghost" size="sm" onClick={() => navigate('/admin/magazines')}>
          ← Voltar
        </Button>
        <h1 className={styles.pageTitle}>Cadastrar Nova Revista</h1>
        <div className={styles.spacer} />
      </header>

      <main className={styles.content}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Informações da Revista</h2>
            <p className={styles.cardSub}>Preencha todos os campos para cadastrar um novo periódico.</p>
          </div>

          <div className={styles.divider} />

          {error && <p className={styles.pageTitle}>{error}</p>}

          <div className={styles.form}>
            <div className={styles.grid}>
              <div className={styles.inputBlock}>
                <label className={styles.inputLabel} htmlFor="name">Nome da Revista</label>
                <input id="name" name="name" className={styles.input} value={form.name} onChange={handleChange} placeholder="Ex: Revista Brasileira de Computação" />
              </div>

              <div className={styles.inputBlock}>
                <label className={styles.inputLabel} htmlFor="issn">ISSN</label>
                <input id="issn" name="issn" className={styles.input} value={form.issn} onChange={handleChange} placeholder="Ex: 1234-5678" />
              </div>

              <div className={styles.inputBlock}>
                <label className={styles.inputLabel} htmlFor="qualis">Qualis</label>
                <select id="qualis" name="qualis" className={styles.select} value={form.qualis} onChange={handleChange}>
                  {qualisOptions.map((q) => <option key={q} value={q}>{q}</option>)}
                </select>
              </div>

              <div className={styles.inputBlock}>
                <label className={styles.inputLabel} htmlFor="knowledgeArea">Área</label>
                <input id="knowledgeArea" name="knowledgeArea" className={styles.input} value={form.knowledgeArea} onChange={handleChange} placeholder="Ex: Ciências Exatas" />
              </div>

              <div className={`${styles.inputBlock} ${styles.fullWidth}`}>
                <label className={styles.inputLabel} htmlFor="description">Descrição</label>
                <textarea id="description" name="description" className={styles.textarea} value={form.description} onChange={handleChange} rows={4} placeholder="Descreva o periódico, escopo e objetivo..." />
              </div>

              <div className={`${styles.inputBlock} ${styles.fullWidth}`}>
                <label className={styles.inputLabel} htmlFor="officialLink">Link Oficial</label>
                <input id="officialLink" name="officialLink" className={styles.input} value={form.officialLink} onChange={handleChange} placeholder="https://..." />
              </div>

              <div className={styles.inputBlock}>
                <label className={styles.inputLabel} htmlFor="category">Categoria</label>
                <select id="category" name="category" className={styles.select} value={form.category} onChange={handleChange}>
                  <option value="">Selecione...</option>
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

            <div className={styles.footer}>
              <Button variant="secondary" size="md" onClick={() => navigate('/admin/magazines')}>
                Cancelar
              </Button>
              <Button variant="primary" size="md" onClick={handleSubmit} disabled={isLoading}>
                {isLoading ? 'Salvando...' : 'Salvar Nova Revista'}
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}