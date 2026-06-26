import { useState, useMemo, useEffect } from 'react';
import { useNavigate }     from 'react-router-dom';
import { Button }          from '../../../components/Atoms/Button/Button';
import { MagazineTable }   from '../../../components/Organisms/MagazineTable/MagazineTable';
import { ConfirmationModal } from '../../../components/Organisms/ConfirmationModal/ConfirmationModal';
import type { Magazine }   from '../../../components/Organisms/MagazineTable/MagazineTable';
import styles from './AdminMagazines.module.css';

export function AdminMagazines() {
  const navigate = useNavigate();

  const [magazines, setMagazines]   = useState<Magazine[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [toDelete, setToDelete]     = useState<Magazine | null>(null);
  const [isLoading, setIsLoading]   = useState<boolean>(true);
  const [error, setError]           = useState<string>('');

  useEffect(() => {
    async function fetchMagazines(): Promise<void> {
      try {
        setIsLoading(true);
        setError('');

        const response = await fetch('/api/magazines');
        const data: Magazine[] = await response.json();
        setMagazines(data);

      } catch (err) {
        setError('Não foi possível carregar as revistas. Tente novamente.');
        console.error('[AdminMagazines] fetchMagazines:', err);
      } finally {
        setIsLoading(false);
      }
    }

    void fetchMagazines();
  }, []);

  const filtered = useMemo<Magazine[]>(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return magazines;
    return magazines.filter(
      (m) => m.name.toLowerCase().includes(term) || m.issn.includes(term),
    );
  }, [magazines, searchTerm]);

  async function handleConfirmDelete(): Promise<void> {
    if (!toDelete) return;
    try {
      await fetch(`/api/magazines/${toDelete.id}`, { method: 'DELETE' });
      setMagazines((prev) => prev.filter((m) => m.id !== toDelete.id));
      setToDelete(null);
    } catch (err) {
      console.error('[AdminMagazines] handleConfirmDelete:', err);
    }
  }

  if (isLoading) {
    return (
      <div className={styles.page}>
        <p className={styles.pageTitle}>Carregando...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.page}>
        <p className={styles.pageTitle}>{error}</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <h1 className={styles.pageTitle}>Revistas</h1>
        <div className={styles.topbarRight}>
          <div className={styles.searchWrapper}>
            <span className={styles.searchIcon}></span>
            <input
              className={styles.searchInput}
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Buscar revistas"
            />
          </div>
          <div className={styles.avatar}>AD</div>
        </div>
      </header>

      <main className={styles.content}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Revistas</h2>
          <Button variant="primary" size="sm" onClick={() => navigate('/admin/magazines/create')}>
            + Cadastrar Nova Revista
          </Button>
        </div>

        <MagazineTable magazines={filtered} onDelete={(m) => setToDelete(m)} />
      </main>

      <ConfirmationModal
        isOpen={toDelete !== null}
        title="Excluir Revista"
        message={`Tem certeza que deseja excluir "${toDelete?.name}"? Esta ação não poderá ser desfeita.`}
        confirmText="Excluir"
        onClose={() => setToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}