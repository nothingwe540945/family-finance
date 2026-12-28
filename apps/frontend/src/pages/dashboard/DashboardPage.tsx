import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/AuthProvider";

function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <main>
      {user?.email && <span>{user.email}</span>}
      <h1>Family Finance</h1>
      <p>Главная страница семейных финансов</p>

      <Button onClick={() => void logout()}>Выйти</Button>
    </main>
  );
}

export default DashboardPage;
