import { Button } from "@/components/ui/button";

function App() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <h1 className="text-2xl font-semibold">Family Finance</h1>

        <p className="text-muted-foreground">
          UI-компоненты успешно подключены
        </p>

        <Button onClick={() => alert("Кнопка работает!")}>
          Проверить кнопку
        </Button>
      </div>
    </main>
  );
}

export default App;
