import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../components/Atoms/Button/Button';
import styles from './CategoriesCreate.module.css';

interface CategoryCreateForm {
  name: string;
  description: string;
}

const emptyForm: CategoryCreateForm = {
  name: '',
  description: '',
};

export function CategoriesCreate() {
  const navigate = useNavigate();
  const [form, setForm] = useState<CategoryCreateForm>(emptyForm);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ): void {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(): void {
    const trimmedName = form.name.trim();
    if (!trimmedName) return;
    console.log('Nova categoria:', { ...form, name: trimmedName });
    navigate('/admin/categories');
  }

  const isSubmitDisabled = form.name.trim().length === 0;

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/admin/categories')}
        >
          ← Voltar
        </Button>
        <h1 className={styles.pageTitle}>Criar Categoria</h1>
        <div className={styles.spacer} />
      </header>

      <main className={styles.content}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Nova Categoria</h2>
            <p className={styles.cardSub}>
              Preencha as informações abaixo para cadastrar uma nova categoria de periódicos.
            </p>
          </div>

          <div className={styles.divider} />

          <div className={styles.form}>
            <div className={styles.inputBlock}>
              <label className={styles.inputLabel} htmlFor="name">
                Nome da Categoria
                <span className={styles.required}>*</span>
              </label>
              <input
                id="name"
                name="name"
                className={styles.input}
                value={form.name}
                onChange={handleChange}
                placeholder="Ex: Ciências Exatas e da Terra"
                autoFocus
              />
              <span className={styles.inputHint}>
                O nome deve ser único e descritivo.
              </span>
            </div>

            <div className={styles.inputBlock}>
              <label className={styles.inputLabel} htmlFor="description">
                Descrição
              </label>
              <textarea
                id="description"
                name="description"
                className={styles.textarea}
                value={form.description}
                onChange={handleChange}
                placeholder="Descreva brevemente o escopo desta categoria..."
                rows={5}
              />
              <span className={styles.inputHint}>
                Opcional. Ajuda pesquisadores a entender o escopo da categoria.
              </span>
            </div>

            <div className={styles.footer}>
              <Button
                variant="secondary"
                size="md"
                onClick={() => navigate('/admin/categories')}
              >
                Cancelar
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={handleSubmit}
                disabled={isSubmitDisabled}
              >
                Salvar Categoria
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}