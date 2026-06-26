import { useState, useMemo, useEffect } from 'react';
import { Input } from '../../../components/Atoms/Input/Input';
import { UserTable } from '../../../components/Organisms/UserTable/UserTable';
import { UserDetailsModal } from '../../../components/Organisms/UserDetailsModal/UserDetailsModal';
import { ConfirmationModal } from '../../../components/Organisms/ConfirmationModal/ConfirmationModal';
import { Button } from '../../../components/Atoms/Button/Button';
import { useNavigate } from 'react-router-dom';
import styles from './UsersManagement.module.css';

interface User {
  id: number;
  name: string;
  email: string;
  status: string;
  registeredAt: string;
  totalSubmissions: number;
}

export function UsersManagement() {
  const navigate = useNavigate();

  const [users, setUsers]                       = useState<User[]>([]);
  const [searchTerm, setSearchTerm]             = useState<string>('');
  const [selectedUser, setSelectedUser]         = useState<User | null>(null);
  const [isModalOpen, setIsModalOpen]           = useState<boolean>(false);
  const [userToBan, setUserToBan]               = useState<User | null>(null);
  const [isConfirmOpen, setIsConfirmOpen]       = useState<boolean>(false);
  const [isConfirmLoading, setIsConfirmLoading] = useState<boolean>(false);
  const [isLoading, setIsLoading]               = useState<boolean>(true);
  const [error, setError]                       = useState<string>('');

  useEffect(() => {
    async function fetchUsers(): Promise<void> {
      try {
        setIsLoading(true);
        setError('');

        // const response = await fetch('/api/users');
        // const data: User[] = await response.json();
        // setUsers(data);

      } catch (err) {
        setError('Não foi possível carregar os usuários. Tente novamente.');
        console.error('[UsersManagement] fetchUsers:', err);
      } finally {
        setIsLoading(false);
      }
    }

    void fetchUsers();
  }, []);

  const filteredUsers = useMemo<User[]>(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term),
    );
  }, [users, searchTerm]);

  function handleViewDetails(user: User): void {
    setSelectedUser(user);
    setIsModalOpen(true);
  }

  function handleCloseModal(): void {
    setIsModalOpen(false);
    setSelectedUser(null);
  }

  function handleBanUser(user: User): void {
    setUserToBan(user);
    setIsConfirmOpen(true);
  }

  function handleCloseConfirm(): void {
    setIsConfirmOpen(false);
    setUserToBan(null);
  }

  async function handleConfirmAction(): Promise<void> {
    if (!userToBan) return;
    setIsConfirmLoading(true);
    try {
      // await fetch(`/api/users/${userToBan.id}/ban`, { method: 'PATCH' });
      setUsers((prev) =>
        prev.map((u) => u.id === userToBan.id ? { ...u, status: 'Banido' } : u),
      );
      console.log('Usuário banido:', userToBan.name);
    } catch (err) {
      console.error('[UsersManagement] handleConfirmAction:', err);
    } finally {
      setIsConfirmLoading(false);
      handleCloseConfirm();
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
        <h1 className={styles.pageTitle}>Usuários</h1>
        <div className={styles.topbarRight}>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/admin/admins/create')}
          >
            + Novo Admin
          </Button>
          <div className={styles.searchWrapper}>
            <Input
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Buscar usuários"
            />
          </div>
          <div className={styles.avatar}>AD</div>
        </div>
      </header>

      <main className={styles.content}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Usuários</h2>
          <UserTable
            users={filteredUsers}
            onViewDetails={handleViewDetails}
            onBanUser={handleBanUser}
          />
        </section>
      </main>

      <UserDetailsModal
        user={selectedUser}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />

      <ConfirmationModal
        isOpen={isConfirmOpen}
        onClose={handleCloseConfirm}
        onConfirm={handleConfirmAction}
        isLoading={isConfirmLoading}
        title="Banir Usuário"
        message={
          userToBan
            ? `Tem certeza que deseja banir o usuário "${userToBan.name}"? Seu acesso será revogado imediatamente.`
            : ''
        }
        confirmText="Banir"
        cancelText="Cancelar"
      />
    </div>
  );
}