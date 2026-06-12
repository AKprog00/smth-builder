import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-24 text-center">
      <div className="space-y-4">
        <h1 className="text-5xl font-bold tracking-tight text-foreground">
          smth<span className="text-primary">.</span>
        </h1>
        <p className="mx-auto max-w-xl text-lg text-muted-foreground">
          Модульный конструктор лендингов и сайтов-визиток. Собирайте страницы из
          готовых блоков методом drag-and-drop, настраивайте дизайн и публикуйте.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button render={<Link href="/dashboard" />} size="lg">
          Открыть дашборд
        </Button>
        <Button render={<Link href="/login" />} size="lg" variant="outline">
          Войти
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">Версия 0.1.0 · MVP в разработке</p>
    </main>
  );
}
