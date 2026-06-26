import { useState } from 'react';
import { FilterGroup } from '../../Molecules/FilterGroup/FilterGroup';
import styles from './FilterSidebar.module.css';

interface SelectedFilters {
  knowledgeAreas: string[];
  qualis: string[];
  publicationFee: string[];
}

interface FilterSidebarProps {
  onApply?: (filters: SelectedFilters) => void;
}

const knowledgeAreaOptions = [
  { id: 'exatas',      label: 'Ciências Exatas e da Terra'  },
  { id: 'biologicas',  label: 'Ciências Biológicas'         },
  { id: 'engenharias', label: 'Engenharias'                 },
  { id: 'saude',       label: 'Ciências da Saúde'           },
  { id: 'agrarias',    label: 'Ciências Agrárias'           },
  { id: 'sociais',     label: 'Ciências Sociais Aplicadas'  },
  { id: 'humanas',     label: 'Ciências Humanas'            },
  { id: 'letras',      label: 'Linguística, Letras e Artes' },
];

const qualisOptions = [
  { id: 'a1', label: 'A1' },
  { id: 'a2', label: 'A2' },
  { id: 'b1', label: 'B1' },
  { id: 'b2', label: 'B2' },
  { id: 'b3', label: 'B3' },
  { id: 'b4', label: 'B4' },
  { id: 'c',  label: 'C'  },
];

const publicationFeeOptions = [
  { id: 'free', label: 'Gratuita' },
  { id: 'paid', label: 'Paga'     },
];

export function FilterSidebar({ onApply }: FilterSidebarProps) {
  const [selectedFilters, setSelectedFilters] = useState<SelectedFilters>({
    knowledgeAreas: [],
    qualis: [],
    publicationFee: [],
  });
  const [mobileOpen, setMobileOpen] = useState(false); // único estado novo

  function handleToggle(
    group: keyof SelectedFilters,
    id: string,
    checked: boolean,
  ): void {
    setSelectedFilters((prev) => ({
      ...prev,
      [group]: checked
        ? [...prev[group], id]
        : prev[group].filter((item) => item !== id),
    }));
  }

  function handleApply(): void {
    onApply?.(selectedFilters);
    setMobileOpen(false); // fecha o painel após aplicar
  }

  function handleClear(): void {
    setSelectedFilters({ knowledgeAreas: [], qualis: [], publicationFee: [] });
  }

  const totalSelected =
    selectedFilters.knowledgeAreas.length +
    selectedFilters.qualis.length +
    selectedFilters.publicationFee.length;

  return (
    <aside className={`${styles.sidebar} ${mobileOpen ? styles.sidebarOpen : ''}`}>
      <div className={styles.header}>
        <span className={styles.headerTitle}>Filtros</span>

        <div className={styles.headerRight}>
          {totalSelected > 0 && (
            <button className={styles.clearBtn} onClick={handleClear}>
              Limpar ({totalSelected})
            </button>
          )}
          {/* Botão hamburguer — só renderiza em mobile via CSS */}
          <button
            className={styles.toggleBtn}
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Fechar filtros' : 'Abrir filtros'}
          >
            {mobileOpen ? '✕' : '☰'}
            <span className={styles.toggleLabel}>
              {mobileOpen ? 'Fechar' : 'Filtros'}
              {totalSelected > 0 && !mobileOpen && (
                <span className={styles.toggleBadge}>{totalSelected}</span>
              )}
            </span>
          </button>
        </div>
      </div>

      <div className={styles.body}>
        <FilterGroup
          title="Área do Conhecimento"
          options={knowledgeAreaOptions}
          selectedIds={selectedFilters.knowledgeAreas}
          onToggle={(id, checked) => handleToggle('knowledgeAreas', id, checked)}
        />
        <div className={styles.divider} />
        <FilterGroup
          title="Avaliação Qualis"
          options={qualisOptions}
          selectedIds={selectedFilters.qualis}
          onToggle={(id, checked) => handleToggle('qualis', id, checked)}
        />
        <div className={styles.divider} />
        <FilterGroup
          title="Taxa de Publicação"
          options={publicationFeeOptions}
          selectedIds={selectedFilters.publicationFee}
          onToggle={(id, checked) => handleToggle('publicationFee', id, checked)}
        />
      </div>

      <div className={styles.footer}>
        <button className={styles.applyBtn} onClick={handleApply}>
          Aplicar Filtros
        </button>
      </div>
    </aside>
  );
}