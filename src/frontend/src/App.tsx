import { createRouter, RouterProvider, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile, useGetUserRole } from './hooks/useQueries';
import Layout from './components/Layout';
import RoleSelectionModal from './components/RoleSelectionModal';
import ClientDashboard from './pages/ClientDashboard';
import FreelancerDashboard from './pages/FreelancerDashboard';
import ProjectListingPage from './pages/ProjectListingPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import CreateProjectPage from './pages/CreateProjectPage';
import MessagesPage from './pages/MessagesPage';
import ProfilePage from './pages/ProfilePage';
import LandingPage from './pages/LandingPage';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from 'next-themes';

const rootRoute = createRootRoute({
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LandingPage,
});

const clientDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard/client',
  component: ClientDashboard,
});

const freelancerDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard/freelancer',
  component: FreelancerDashboard,
});

const projectsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/projects',
  component: ProjectListingPage,
});

const projectDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/projects/$id',
  component: ProjectDetailPage,
});

const createProjectRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/projects/new',
  component: CreateProjectPage,
});

const messagesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/messages',
  component: MessagesPage,
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/profile',
  component: ProfilePage,
});

const profileViewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/profile/$userId',
  component: ProfilePage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  clientDashboardRoute,
  freelancerDashboardRoute,
  projectsRoute,
  projectDetailRoute,
  createProjectRoute,
  messagesRoute,
  profileRoute,
  profileViewRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

function AppContent() {
  const { identity, loginStatus } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: userRole, isLoading: roleLoading, isFetched: roleFetched } = useGetUserRole();
  const { data: userProfile, isLoading: profileLoading, isFetched: profileFetched } = useGetCallerUserProfile();

  const showRoleSelection = isAuthenticated && !roleLoading && roleFetched && userRole === null;

  return (
    <>
      <RouterProvider router={router} />
      {showRoleSelection && <RoleSelectionModal />}
      <Toaster />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AppContent />
    </ThemeProvider>
  );
}
