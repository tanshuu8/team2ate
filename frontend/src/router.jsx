import { createBrowserRouter } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import BasicInfo from './components/onboarding/BasicInfo.jsx';
import SelectCards from './components/onboarding/SelectCards.jsx';
import Personality from './components/onboarding/Personality.jsx';
import Dashboard from './pages/Dashboard';
import DashboardHome from './pages/Dashboard/DashboardHome';
import Discover from './pages/Dashboard/Discover';
import Connections from './pages/Dashboard/Connections';
import Projects from './pages/Dashboard/Projects.jsx';
import Messages from './pages/Dashboard/Messages';
import Profile from './pages/Dashboard/Profile';
import Settings from './pages/Dashboard/Settings';

const router = createBrowserRouter([
  {
    path: "/",
    element: <Landing />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/signup",
    element: <Signup />,
  },
  {
    path: "/onboarding",
    element: <BasicInfo />,
  },
  {
    path: "/onboarding/Select",
    element: <SelectCards />,
  },
  {
    path: "/onboarding/Personality",
    element: <Personality />,
  },
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardHome /> },
      { path: "discover", element: <Discover /> },
      { path: "projects", element: <Projects /> },
      { path: "connections", element: <Connections /> },
      { path: "messages", element: <Messages /> },
      { path: "profile", element: <Profile /> },
      { path: "settings", element: <Settings /> },
    ],
  },
]);

export default router;