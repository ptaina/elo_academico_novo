import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/Api';
import { Badge } from '../../components/Atoms/Badge/Badge';
import { Button } from '../../components/Atoms/Button/Button';
import styles from './UserDashboard.module.css';

type SuggestionStatusBackend = 'PENDING' | 'APPROVED' | 'REJECTED';
type SuggestionStatusLabel = 'Em Análise' | 'Aprovada' | 'Rejeitada';

interface SuggestionEntry {
  id: number;
  name: string;
  submittedAt: string;
  status: SuggestionStatusBackend;
}

interface UserProfile {
  name: string;
}

function translateStatus(status: SuggestionStatusBackend): SuggestionStatusLabel {
  const map: Record<SuggestionStatusBackend, SuggestionStatusLabel> = {
    PENDING: 'Em Análise',
    APPROVED: 'Aprovada',
    REJECTED: 'Rejeitada',
  };
  return map[status];
}

export function UserDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [suggestions, setSuggestions] = useState<SuggestionEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    async function fetchDashboardData() {
      setIsLoading(true);
      setError('');

      try {
        const [userData, suggestionsData] = await Promise.all([
          api.get<UserProfile>('/users/me'),
          api.get<SuggestionEntry[]>('/suggestions/my'),
        ]);
        setUser(userData);
        setSuggestions(suggestionsData);
      } catch (err) {
        setError('Não foi possível carregar os dados. Tente novamente mais tarde.');
        console.error('[UserDashboard] fetchDashboardData:', err);
      } finally {
        setIsLoading(false);
      }
    }

    void fetchDashboardData();
  }, []);

  const totalSuggestions = suggestions.length;

  if (isLoading) {
    return (
      <div className={styles.page}>
        <p className={styles.welcomeSubtitle}>Carregando...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.page}>
        <p className={styles.welcomeSubtitle}>{error}</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>

      <section className={styles.welcomeSection}>
        <div className={styles.welcomeText}>
          <h1 className={styles.welcomeTitle}>
            Olá, {user?.name.split(' ')[0]}!
          </h1>
          <p className={styles.welcomeSubtitle}>
            Acompanhe o status das suas contribuições.
          </p>
        </div>

        <div className={styles.headerActions}>
          <Button
            variant="outline"
            size="md"
            onClick={() => navigate('/search')}
          >
            Pesquisar Revistas
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate('/suggest-magazine')}
          >
            + Sugerir Nova Revista
          </Button>
        </div>
      </section>

      <section className={styles.summarySection}>
        <div className={styles.summaryCard}>
          <span className={styles.summaryIcon}></span>
          <div className={styles.summaryBody}>
            <span className={styles.summaryValue}>{totalSuggestions}</span>
            <span className={styles.summaryLabel}>Revistas Sugeridas</span>
          </div>
        </div>
      </section>

      <section className={styles.historySection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Histórico de Sugestões</h2>
          <span className={styles.sectionCount}>
            {totalSuggestions} {totalSuggestions === 1 ? 'envio' : 'envios'}
          </span>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Nome da Revista</th>
                <th className={styles.th}>Data de Envio</th>
                <th className={styles.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {suggestions.map((entry) => (
                <tr key={entry.id} className={styles.tr}>
                  <td className={styles.td}>
                    <span className={styles.journalName}>{entry.name}</span>
                  </td>
                  <td className={styles.td}>
                    <span className={styles.dateText}>{entry.submittedAt}</span>
                  </td>
                  <td className={styles.td}>
                    <Badge label={translateStatus(entry.status)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
}
























/*import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../../components/Atoms/Badge/Badge';
import { Button } from '../../components/Atoms/Button/Button';
import styles from './UserDashboard.module.css';

interface SuggestionEntry {
  id: number;
  journalName: string;
  submittedAt: string;
  status: 'Em Análise' | 'Aprovada' | 'Rejeitada';
}

interface UserProfile {
  name: string;
}

export function UserDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [suggestions, setSuggestions] = useState<SuggestionEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    async function fetchDashboardData() {
      setIsLoading(true);
      setError('');

      try {
        const [userResponse, suggestionsResponse] = await Promise.all([
          fetch('/api/users/me'),
          fetch('/api/suggestions/mine'),
        ]);
        const userData: UserProfile = await userResponse.json();
        const suggestionsData: SuggestionEntry[] = await suggestionsResponse.json();
        setUser(userData);
        setSuggestions(suggestionsData);
      } catch (err) {
        setError('Não foi possível carregar os dados. Tente novamente mais tarde.');
        console.error('[UserDashboard] fetchDashboardData:', err);
      } finally {
        setIsLoading(false);
      }
    }

    void fetchDashboardData();
  }, []);

  const totalSuggestions = suggestions.length;

  if (isLoading) {
    return (
      <div className={styles.page}>
        <p className={styles.welcomeSubtitle}>Carregando...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.page}>
        <p className={styles.welcomeSubtitle}>{error}</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>

      <section className={styles.welcomeSection}>
        <div className={styles.welcomeText}>
          <h1 className={styles.welcomeTitle}>
            Olá, {user?.name.split(' ')[0]}!
          </h1>
          <p className={styles.welcomeSubtitle}>
            Acompanhe o status das suas contribuições.
          </p>
        </div>

        <div className={styles.headerActions}>
          <Button
            variant="outline"
            size="md"
            onClick={() => navigate('/search')}
          >
            Pesquisar Revistas
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate('/suggest-magazine')}
          >
            + Sugerir Nova Revista
          </Button>
        </div>
      </section>

      <section className={styles.summarySection}>
        <div className={styles.summaryCard}>
          <span className={styles.summaryIcon}></span>
          <div className={styles.summaryBody}>
            <span className={styles.summaryValue}>{totalSuggestions}</span>
            <span className={styles.summaryLabel}>Revistas Sugeridas</span>
          </div>
        </div>
      </section>

      <section className={styles.historySection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Histórico de Sugestões</h2>
          <span className={styles.sectionCount}>
            {totalSuggestions} {totalSuggestions === 1 ? 'envio' : 'envios'}
          </span>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Nome da Revista</th>
                <th className={styles.th}>Data de Envio</th>
                <th className={styles.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {suggestions.map((entry) => (
                <tr key={entry.id} className={styles.tr}>
                  <td className={styles.td}>
                    <span className={styles.journalName}>{entry.journalName}</span>
                  </td>
                  <td className={styles.td}>
                    <span className={styles.dateText}>{entry.submittedAt}</span>
                  </td>
                  <td className={styles.td}>
                    <Badge label={entry.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
}*/