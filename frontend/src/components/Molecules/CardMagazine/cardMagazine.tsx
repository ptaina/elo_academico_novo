import { Badge } from '../../Atoms/Badge/Badge';
import { Button } from '../../Atoms/Button/Button';
import type { QualisEstrato } from '../../../types/Magazine';
import styles from './cardMagazine.module.css';

export type { QualisEstrato };

interface CardMagazineProps {
  id:          number;
  nome:        string;
  area:        string;
  qualis:      QualisEstrato;
  possuiTaxa:  boolean;
  linkOficial: string;
}

export function CardMagazine({ id, nome, area, qualis, possuiTaxa, linkOficial }: CardMagazineProps) {
  return (
    <article
      className={styles.card}
      data-testid={`card-magazine-${id}`}
    >
      <div className={styles.header}>
        <Badge label={qualis} />
        <Badge label={possuiTaxa ? 'Paga' : 'Gratuita'} />
      </div>

      <h3 className={styles.nome}>{nome}</h3>
      <p className={styles.area}>{area}</p>

      <Button
        variant="secondary"
        size="sm"
        testId={`btn-acessar-${id}`}
        onClick={() => window.open(linkOficial, '_blank', 'noopener,noreferrer')}
      >
        Acessar Site Oficial ↗
      </Button>
    </article>
  );
}