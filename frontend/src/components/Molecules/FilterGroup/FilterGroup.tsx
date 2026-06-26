import { SectionTitle } from '../../Atoms/SectionTitle/SectionTitle';
import { Checkbox } from '../../Atoms/Checkbox/Checkbox';
import styles from './FilterGroup.module.css';

interface FilterOption {
  id: string;
  label: string;
}

interface FilterGroupProps {
  title: string;
  options: FilterOption[];
  selectedIds: string[];
  onToggle: (id: string, checked: boolean) => void;
}

export function FilterGroup({ title, options, selectedIds, onToggle }: FilterGroupProps) {
  return (
    <div className={styles.group}>
      <SectionTitle>{title}</SectionTitle>
      <ul className={styles.list}>
        {options.map((option) => (
          <li key={option.id}>
            <Checkbox
              id={option.id}
              label={option.label}
              checked={selectedIds.includes(option.id)}
              onChange={(checked) => onToggle(option.id, checked)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}