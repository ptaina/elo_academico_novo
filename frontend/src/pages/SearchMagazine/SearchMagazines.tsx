import { useState, useMemo, useEffect } from 'react';
import { Input } from '../../components/Atoms/Input/Input';
import { Button } from '../../components/Atoms/Button/Button';
import { FilterSidebar } from '../../components/Organisms/FilterSidebar/Filtersidebar';
import { CardMagazine } from '../../components/Molecules/CardMagazine/cardMagazine';
import styles from './SearchMagazines.module.css';
import type { Magazine } from '../../types/Magazine';

interface ActiveFilters {
  knowledgeAreas: string[];
  qualis: string[];
  publicationFee: string[];
}

const qualisIdToLabel: Record<string, string> = {
  a1: 'A1', a2: 'A2', b1: 'B1', b2: 'B2', b3: 'B3', b4: 'B4', c: 'C',
};

const areaIdToLabel: Record<string, string> = {
  exatas:      'Ciências Exatas e da Terra',
  biologicas:  'Ciências Biológicas',
  engenharias: 'Engenharias',
  saude:       'Ciências da Saúde',
  agrarias:    'Ciências Agrárias',
  sociais:     'Ciências Sociais Aplicadas',
  humanas:     'Ciências Humanas',
  letras:      'Linguística, Letras e Artes',
};

export function SearchMagazines() {
  const [magazines, setMagazines]         = useState<Magazine[]>([]);
  const [searchTerm, setSearchTerm]       = useState<string>('');
  const [activeFilters, setActiveFilters] = useState<ActiveFilters>({
    knowledgeAreas: [],
    qualis: [],
    publicationFee: [],
  });
  const [isLoading, setIsLoading]         = useState<boolean>(true);
  const [error, setError]                 = useState<string>('');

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
        console.error('[SearchMagazines] fetchMagazines:', err);
      } finally {
        setIsLoading(false);
      }
    }

    void fetchMagazines();
  }, []);

  const filteredMagazines = useMemo<Magazine[]>(() => {
    const normalizedTerm = searchTerm.toLowerCase().trim();

    return magazines.filter((magazine) => {
      const matchesSearch =
        !normalizedTerm ||
        magazine.nome.toLowerCase().includes(normalizedTerm) ||
        magazine.area.toLowerCase().includes(normalizedTerm);

      const selectedQualisLabels = activeFilters.qualis.map((id) => qualisIdToLabel[id]);
      const matchesQualis =
        activeFilters.qualis.length === 0 ||
        selectedQualisLabels.includes(magazine.qualis);

      const selectedAreaLabels = activeFilters.knowledgeAreas.map((id) => areaIdToLabel[id]);
      const matchesArea =
        activeFilters.knowledgeAreas.length === 0 ||
        selectedAreaLabels.some((label) =>
          magazine.area.toLowerCase().includes(label.toLowerCase()),
        );

      const matchesFee =
        activeFilters.publicationFee.length === 0 ||
        (activeFilters.publicationFee.includes('free') && !magazine.possuiTaxa) ||
        (activeFilters.publicationFee.includes('paid') && magazine.possuiTaxa);

      return matchesSearch && matchesQualis && matchesArea && matchesFee;
    });
  }, [magazines, searchTerm, activeFilters]);

  function handleApplyFilters(filters: ActiveFilters): void {
    setActiveFilters(filters);
  }

  const hasActiveSearch = searchTerm.trim().length > 0;

  if (isLoading) {
    return (
      <div className={styles.pageWrapper}>
        <FilterSidebar onApply={handleApplyFilters} />
        <main className={styles.main}>
          <header className={styles.header}>
            <h1 className={styles.title}>Buscar Revistas</h1>
            <p className={styles.description}>
              Encontre periódicos científicos de alto impacto para a sua próxima publicação.
            </p>
          </header>
          <p className={styles.resultsTitle}>Carregando...</p>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.pageWrapper}>
        <FilterSidebar onApply={handleApplyFilters} />
        <main className={styles.main}>
          <header className={styles.header}>
            <h1 className={styles.title}>Buscar Revistas</h1>
            <p className={styles.description}>
              Encontre periódicos científicos de alto impacto para a sua próxima publicação.
            </p>
          </header>
          <p className={styles.emptyMessage}>{error}</p>
        </main>
      </div>
    );
  }

  return (
    <div className={styles.pageWrapper}>
      <FilterSidebar onApply={handleApplyFilters} />

      <main className={styles.main}>
        <header className={styles.header}>
          <h1 className={styles.title}>Buscar Revistas</h1>
          <p className={styles.description}>
            Encontre periódicos científicos de alto impacto para a sua próxima publicação.
          </p>
        </header>

        <section className={styles.searchSection}>
          <div className={styles.searchBar}>
            <Input
              placeholder="Digite o nome da revista, ISSN ou área de conhecimento..."
              aria-label="Buscar revistas"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
            <Button variant="primary" size="md">
              Buscar
            </Button>
          </div>
        </section>

        <section className={styles.resultsSection}>
          <h2 className={styles.resultsTitle}>
            {hasActiveSearch
              ? `${filteredMagazines.length} resultado${filteredMagazines.length !== 1 ? 's' : ''} encontrado${filteredMagazines.length !== 1 ? 's' : ''}`
              : 'Revistas Científicas'}
          </h2>

          {filteredMagazines.length > 0 ? (
            <div className={styles.grid}>
              {filteredMagazines.map((magazine) => (
                <CardMagazine
                  key={magazine.id}
                  id={magazine.id}
                  nome={magazine.nome}
                  area={magazine.area}
                  qualis={magazine.qualis}
                  possuiTaxa={magazine.possuiTaxa}
                  linkOficial={magazine.linkOficial}
                />
              ))}
            </div>
          ) : (
            <p className={styles.emptyMessage}>
              Nenhuma revista encontrada para{' '}
              {hasActiveSearch ? (
                <>
                  "<strong>{searchTerm}</strong>".{' '}
                </>
              ) : null}
              Tente ajustar os filtros ou o termo de busca.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}