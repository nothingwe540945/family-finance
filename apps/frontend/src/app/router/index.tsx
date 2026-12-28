import { GuestRoute, ProtectedRoute } from "@/features/auth/RouteGuards";
import DashboardPage from "@/pages/dashboard/DashboardPage";
import InvitePage from "@/pages/invite/InvitePage";
import LoginPage from "@/pages/login/LoginPage";
import RegisterPage from "@/pages/register/RegisterPage";
import { createBrowserRouter } from "react-router-dom";

const router = createBrowserRouter([
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/",
        element: <DashboardPage />,
      },
    ],
  },
  {
    element: <GuestRoute />,
    children: [
      {
        path: "/login",
        element: <LoginPage />,
      },
      {
        path: "/register",
        element: <RegisterPage />,
      },
      {
        path: "/invite",
        element: <InvitePage />,
      },
    ],
  },
]);

export default router;
