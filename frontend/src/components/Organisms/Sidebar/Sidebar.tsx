import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileCheck,
  BookOpen,
  Tag,
  Users,
} from 'lucide-react';
import styles from './Sidebar.module.css';

// TypeScript para de reclamar
interface NavItem {
  path: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean; 
}

const navItems: NavItem[] = [
  // Ajustei a rota para '/admin' e coloquei o 'end: true'
  { path: '/admin',             label: 'Dashboard',               icon: <LayoutDashboard size={18} />, end: true },
  { path: '/admin/submissions', label: 'Submissões para Revisão', icon: <FileCheck size={18} />, end: true },
  { path: '/admin/magazines',   label: 'Revistas',                icon: <BookOpen size={18} />, end: true },
  { path: '/admin/categories',  label: 'Categorias',              icon: <Tag size={18} />, end: true },
  { path: '/admin/users',       label: 'Usuários',                icon: <Users size={18} />, end: true },
];

export function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandName}>Elo Acadêmico</span>
        <span className={styles.brandSub}>Painel Admin</span>
      </div>

      <nav className={styles.nav}>
        <ul className={styles.navList}>
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.end} // o 'end' tá aqui cabeçona, para de perder isso
                className={({ isActive }) =>
                  `${styles.navLink} ${isActive ? styles.active : ''}`
                }
              >
                <span className={styles.navIcon}>{item.icon}</span>
                <span className={styles.navLabel}>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}