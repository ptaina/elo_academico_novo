import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { SubmissionsTable } from '../../../components/Organisms/SubmissionsTable/SubmissionsTable';
import { ConfirmationModal } from '../../../components/Organisms/ConfirmationModal/ConfirmationModal';
import type { Submission } from '../../../components/Organisms/SubmissionsTable/SubmissionsTable';
import styles from './AdminSubmissions.module.css';
import { Button } from '../../../components/Atoms/Button/Button';

const allAreas  = ['Todas', 'Ciências Exatas', 'Ciências Humanas', 'Ciências Biológicas', 'Ciências da Saúde', 'Engenharias'];
const allQualis = ['Todos', 'A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4', 'C'];

export function AdminSubmissions() {
  const navigate = useNavigate();

  const [submissions, setSubmissions]     = useState<Submission[]>([]);
  const [searchTerm, setSearchTerm]       = useState<string>('');
  const [filterArea, setFilterArea]       = useState<string>('Todas');
  const [filterQualis, setFilterQualis]   = useState<string>('Todos');
  const [isConfirmOpen, setIsConfirmOpen] = useState<boolean>(false);
  const [submissionToReject, setToReject] = useState<Submission | null>(null);
  const [isLoading, setIsLoading]         = useState<boolean>(true);
  const [error, setError]                 = useState<string>('');

  useEffect(() => {
    async function fetchSubmissions(): Promise<void> {
      try {
        setIsLoading(true);
        setError('');

         const response = await fetch('/api/submissions');
         const data: Submission[] = await response.json();
        setSubmissions(data);

      } catch (err) {
        setError('Não foi possível carregar as submissões. Tente novamente.');
        console.error('[AdminSubmissions] fetchSubmissions:', err);
      } finally {
        setIsLoading(false);
      }
    }

    void fetchSubmissions();
  }, []);

  const filteredSubmissions = useMemo<Submission[]>(() => {
    const term = searchTerm.toLowerCase().trim();
    return submissions.filter((s) => {
      const matchesSearch = !term || s.journalName.toLowerCase().includes(term) || s.submittedBy.toLowerCase().includes(term);
      const matchesArea   = filterArea   === 'Todas' || s.area   === filterArea;
      const matchesQualis = filterQualis === 'Todos' || s.qualis === filterQualis;
      return matchesSearch && matchesArea && matchesQualis;
    });
  }, [submissions, searchTerm, filterArea, filterQualis]);

  function handleViewDetails(submission: Submission): void {
    navigate(`/admin/submissions/${submission.id}`);
  }

  async function handleApprove(submission: Submission): Promise<void> {
    try {
      await fetch(`/api/submissions/${submission.id}/approve`, { method: 'PATCH' });
      console.log('Submissão aprovada:', submission.journalName);
    } catch (err) {
      console.error('[AdminSubmissions] handleApprove:', err);
    }
  }

  function handleRejectIntent(submission: Submission): void {
    setToReject(submission);
    setIsConfirmOpen(true);
  }

  async function handleConfirmReject(): Promise<void> {
    if (!submissionToReject) return;
    try {
      await fetch(`/api/submissions/${submissionToReject.id}/reject`, { method: 'PATCH' });
      setSubmissions((prev) => prev.filter((s) => s.id !== submissionToReject.id));
    } catch (err) {
      console.error('[AdminSubmissions] handleConfirmReject:', err);
    } finally {
      setIsConfirmOpen(false);
      setToReject(null);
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
        <h1 className={styles.pageTitle}>Submissões para Revisão</h1>
        <div className={styles.topbarRight}>
          <div className={styles.searchWrapper}>
            <span className={styles.searchIcon}></span>
            <input
              className={styles.searchInput}
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </header>

      <main className={styles.content}>
        <div className={styles.filters}>
          <div className={styles.filterRow}>
            <label className={styles.filterLabel}>Área</label>
            <select
              className={styles.filterSelect}
              value={filterArea}
              onChange={(e) => setFilterArea(e.target.value)}
            >
              {allAreas.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>

            <label className={styles.filterLabel}>Qualis</label>
            <select
              className={styles.filterSelect}
              value={filterQualis}
              onChange={(e) => setFilterQualis(e.target.value)}
            >
              {allQualis.map((q) => <option key={q} value={q}>{q}</option>)}
            </select>

            <Button
              variant="secondary"
              className={styles.clearFiltersBtn}
              size="sm"
              onClick={() => {
                setSearchTerm('');
                setFilterArea('Todas');
                setFilterQualis('Todos');
              }}
            >
              Limpar
            </Button>
          </div>
        </div>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Submissões para Revisão</h2>
          <SubmissionsTable
            submissions={filteredSubmissions}
            onApprove={handleApprove}
            onViewDetails={handleViewDetails}
            onReject={handleRejectIntent}
          />
        </section>
      </main>

      <ConfirmationModal
        isOpen={isConfirmOpen}
        title="Rejeitar Submissão"
        message={`Tem certeza que deseja rejeitar a submissão de "${submissionToReject?.journalName}"?`}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmReject}
      />
    </div>
  );
}