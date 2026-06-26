import { createBrowserRouter } from 'react-router-dom';

import { Home } from '../pages/Home/Home';

import { MainLayout }      from '../layouts/MainLayout';
import { AdminLayout }     from '../layouts/Adminlayout/AdminLayout';

import { UserDashboard }   from '../pages/UserDashboard/UserDashboard';
import { SearchMagazines } from '../pages/SearchMagazine/SearchMagazines';
import { Login }           from '../pages/Login/Login';
import { CreateAccount }   from '../pages/Register/CreateAccount';
import { SuggestMagazine } from '../pages/SuggestMagazine/SuggestMagazine';
import { ForgotPassword } from '../pages/ForgotPassword/ForgotPassword';
import { ResetPassword }  from '../pages/ResetPassword/ResetPassword';

import { AdminDashboard }  from '../pages/admin/Dashboard/AdminDashboard';
import { AdminMagazines }  from '../pages/admin/Magazines/AdminMagazines';
import { MagazineDetails }    from '../pages/admin/MagazinesDetails/MagazineDetails';
import { MagazineCreate }     from '../pages/admin/MagazinesCreate/MagazineCreate';
import { AdminSubmissions } from '../pages/admin/Submissions/AdminSubmissions'; // Tá dando erro pq tá vazio SE ACALAM CARAI
import { SubmissionsDetailsPage } from '../pages/admin/SubmissionsDetails/SubmissionsDetails';
import { AdminCategories } from '../pages/admin/Categories/AdminCategories';
import { CategoriesCreate }   from '../pages/admin/CategoriesCreate/CategoriesCreate';
import { UsersManagement }      from '../pages/admin/Users/UsersManagement';
import { AdminCreate } from '../pages/admin/AdminCreate/AdminCreate';

import { NotFound }        from '../pages/Errors/NotFound';

import { ProtectedRoute } from './ProtectedRoute';

export const router = createBrowserRouter([
  {

    path: '/',
    element: <MainLayout />,
    children: [
      { index: true,             element: <Home /> },             // Fazer toda a explicação do elo
      { path: 'search',          element: <SearchMagazines /> },  // /buscar
      { path: 'login',           element: <Login /> },            // /login
      { path: 'forgot-password', element: <ForgotPassword /> },   // /esqueci-senha
      { path: 'reset-password',  element: <ResetPassword /> },    // /redefinir-senha
      { path: 'register',     element: <CreateAccount /> },    // /criar-conta
      { path: 'suggest-magazine', element: <SuggestMagazine /> },  // /sugerir-revista
      { path: 'dashboard',       element: <UserDashboard /> },  // /dashboard
    ],
  },
  {

    path: '/admin',
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true,              element: <AdminDashboard /> },   // /admin
      { path: 'magazines',         element: <AdminMagazines /> },   // /admin/revistas
       { path: '/admin/magazines/create',      element: <MagazineCreate /> }, // /admin/revistas/criar
        { path: '/admin/magazines/:id',         element: <MagazineDetails />}, // Página nova de detalhes
      { path: 'submissions',        element: <AdminSubmissions /> },  // /admin/submissoes/ tela principal tá
      { path: 'submissions/:id',  element: <SubmissionsDetailsPage /> }, // Página nova de detalhes
      { path: 'categories',       element: <AdminCategories /> },  // /admin/categorias
      { path: 'categories/create', element: <CategoriesCreate /> }, // /admin/categorias/criar
      { path: 'users',         element: <UsersManagement /> },       // /admin/usuarios
      { path: 'admins/create', element: <AdminCreate /> }, // /admin/admins/create
    ],
  },
  {
    path: '*',
    element: <NotFound />,
  },
]);