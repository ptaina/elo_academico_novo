import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Button } from '../../../components/Atoms/Button/Button';
import { Modal } from '../../../components/Atoms/Modal/Modal';
import styles from './AdminDashboard.module.css';

type SubmissionStatus = 'Pendente' | 'Aprovado' | 'Rejeitado';

interface Submission {
  id: number;
  journalName: string;
  submittedBy: string;
  date: string;
  status: SubmissionStatus;
  link: string;
}

interface StatCard {
  id: number;
  value: string;
  label: string;
  icon: string;
}

const statusClassMap: Record<SubmissionStatus, string> = {
  Pendente:  styles.badgePendente,
  Aprovado:  styles.badgeAprovado,
  Rejeitado: styles.badgeRejeitado,
};

export function AdminDashboard() {
  const navigate = useNavigate();

  const [statCards, setStatCards] = useState<StatCard[]>([]);
  const [recentSubmissions, setRecentSubmissions] = useState<Submission[]>([]);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    async function fetchDashboardData(): Promise<void> {
      try {
        setIsLoading(true);
        setError('');

        const [statsResponse, submissionsResponse] = await Promise.all([
         fetch('/api/admin/stats'),
         fetch('/api/admin/submissions/recent'),
        ]);
        const statsData: StatCard[] = await statsResponse.json();
        const submissionsData: Submission[] = await submissionsResponse.json();
        setStatCards(statsData);
        setRecentSubmissions(submissionsData);

      } catch (err) {
        setError('Não foi possível carregar os dados do dashboard. Tente novamente.');
        console.error('[AdminDashboard] fetchDashboardData:', err);
      } finally {
        setIsLoading(false);
      }
    }

    void fetchDashboardData();
  }, []);

  function handleOpenDetails(submission: Submission): void {
    setSelectedSubmission(submission);
  }

  function handleCloseModal(): void {
    setSelectedSubmission(null);
  }

  async function handleApprove(): Promise<void> {
    if (!selectedSubmission) return;
    try {
      await fetch(`/api/admin/submissions/${selectedSubmission.id}/approve`, { method: 'PATCH' });
      console.log('Aprovado:', selectedSubmission.journalName);
      handleCloseModal();
    } catch (err) {
      console.error('[AdminDashboard] handleApprove:', err);
    }
  }

  async function handleReject(): Promise<void> {
    if (!selectedSubmission) return;
    try {
      await fetch(`/api/admin/submissions/${selectedSubmission.id}/reject`, { method: 'PATCH' });
      console.log('Rejeitado:', selectedSubmission.journalName);
      handleCloseModal();
    } catch (err) {
      console.error('[AdminDashboard] handleReject:', err);
    }
  }

  if (isLoading) {
    return (
      <div className={styles.container}>
        <p className={styles.pageTitle}>Carregando...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <p className={styles.pageTitle}>{error}</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.topbar}>
        <h1 className={styles.pageTitle}>Dashboard</h1>
        <div className={styles.topbarRight}>
          <div className={styles.searchWrapper}>
            <span className={styles.searchIcon}></span>
            <input
              type="text"
              placeholder="Buscar..."
              className={styles.searchInput}
            />
          </div>
          <div className={styles.avatar}>AD</div>
        </div>
      </header>

      <section className={styles.statsGrid}>
        {statCards.map((card) => (
          <div key={card.id} className={styles.statCard}>
            <span className={styles.statIcon}>{card.icon}</span>
            <span className={styles.statValue}>{card.value}</span>
            <span className={styles.statLabel}>{card.label}</span>
          </div>
        ))}
      </section>

      <section className={styles.quickActions}>
        <h2 className={styles.sectionTitle}>Ações Rápidas</h2>
        <div className={styles.actionsRow}>
          <Button variant="primary" onClick={() => navigate('/admin/submissions')}>
            Revisar Submissões
          </Button>
          <Button variant="primary" onClick={() => navigate('/admin/magazines')}>
            Cadastrar Nova Revista
          </Button>
          <Button variant="primary" onClick={() => navigate('/admin/categories')}>
            Gerenciar Categorias
          </Button>
        </div>
      </section>

      <section className={styles.tableSection}>
        <h2 className={styles.sectionTitle}>Submissões Recentes</h2>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Nome da Revista</th>
                <th className={styles.th}>Enviado por</th>
                <th className={styles.th}>Data</th>
                <th className={styles.th}>Status</th>
                <th className={styles.th}>Ação</th>
              </tr>
            </thead>
            <tbody>
              {recentSubmissions.map((submission) => (
                <tr key={submission.id} className={styles.tr}>
                  <td className={styles.td}>{submission.journalName}</td>
                  <td className={styles.td}>{submission.submittedBy}</td>
                  <td className={styles.td}>{submission.date}</td>
                  <td className={styles.td}>
                    <span className={`${styles.badge} ${statusClassMap[submission.status]}`}>
                      {submission.status}
                    </span>
                  </td>
                  <td className={styles.td}>
                    <button
                      className={styles.detailsButton}
                      onClick={() => handleOpenDetails(submission)}
                    >
                      👁 Ver Detalhes
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        isOpen={selectedSubmission !== null}
        title="Detalhes da Submissão"
        onClose={handleCloseModal}
      >
        {selectedSubmission && (
          <>
            <div className={styles.modalContent}>
              <div className={styles.modalField}>
                <span className={styles.modalFieldLabel}>Nome da Revista</span>
                <span className={styles.modalFieldValue}>{selectedSubmission.journalName}</span>
              </div>
              <div className={styles.modalField}>
                <span className={styles.modalFieldLabel}>Enviado por</span>
                <span className={styles.modalFieldValue}>{selectedSubmission.submittedBy}</span>
              </div>
              <div className={styles.modalField}>
                <span className={styles.modalFieldLabel}>Data</span>
                <span className={styles.modalFieldValue}>{selectedSubmission.date}</span>
              </div>
              <div className={styles.modalField}>
                <span className={styles.modalFieldLabel}>Link da Revista</span>
                <a
                  href={selectedSubmission.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.modalLink}
                >
                  {selectedSubmission.link}
                </a>
              </div>
            </div>
            <div className={styles.modalFooter}>
              <Button variant="danger" size="md" onClick={handleReject}>
                Rejeitar
              </Button>
              <Button variant="primary" size="md" onClick={handleApprove}>
                Aprovar
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}