import { useState, useMemo, useEffect } from 'react';
import { useNavigate }        from 'react-router-dom';
import { Button }             from '../../../components/Atoms/Button/Button';
import { CategoriesTable }    from '../../../components/Organisms/CategoriesTable/CategoriesTable';
import { ConfirmationModal }  from '../../../components/Organisms/ConfirmationModal/ConfirmationModal';
import type { Category }      from '../../../components/Organisms/CategoriesTable/CategoriesTable';
import styles from './AdminCategories.module.css';

export function AdminCategories() {
  const navigate = useNavigate();

  // vai comentar o estado das categorias, do termo de busca e da categoria a ser deletada
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [toDelete, setToDelete]     = useState<Category | null>(null);

  // ponte para o backend 
  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await fetch('http://localhost:3000/api/categories');
        const data = await response.json();
         setCategories(data);
      } catch (error) {
        console.error('Erro ao buscar as categorias no servidor:', error);
      }
    }

    fetchCategories();
  }, []);

  const filtered = useMemo<Category[]>(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(term) ||
        c.description.toLowerCase().includes(term),
    );
  }, [categories, searchTerm]);

  // função que chama o backend para deletar e atualiza o estado das categorias
  async function handleConfirmDelete(): Promise<void> {
    if (!toDelete) return;
    
    try {
      // FUTURAMENTE AQUI VAI O CÓDIGO PARA DELETAR NO BANCO:
      await fetch(`http://localhost:3000/api/categories/${toDelete.id}`, { method: 'DELETE' });
      
      setCategories((prev) => prev.filter((c) => c.id !== toDelete.id));
      setToDelete(null);
    } catch (error) {
      console.error('Erro ao deletar categoria:', error);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <h1 className={styles.pageTitle}>Categorias</h1>
        <div className={styles.topbarRight}>
          <div className={styles.searchWrapper}>
            <span className={styles.searchIcon}>🔍</span>
            <input
              className={styles.searchInput}
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Buscar categorias"
            />
          </div>
          <div className={styles.avatar}>AD</div>
        </div>
      </header>

      <main className={styles.content}>
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Categorias</h2>
            <p className={styles.sectionSubtitle}>
              {filtered.length} {filtered.length === 1 ? 'categoria cadastrada' : 'categorias cadastradas'}
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/admin/categories/create')}
          >
            + Criar Categoria
          </Button>
        </div>

        <CategoriesTable
          categories={filtered}
          onDelete={(c) => setToDelete(c)}
        />
      </main>

      {/* confirmação modal */}
      <ConfirmationModal
        isOpen={toDelete !== null}
        title="Excluir Categoria"
        message={`Tem certeza que deseja excluir a categoria "${toDelete?.name}"? Esta ação não poderá ser desfeita.`}
        confirmText="Excluir"
        onClose={() => setToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}