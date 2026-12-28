import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/AuthProvider";
import { ApiError } from "@/shared/api/http";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";

import AuthLayout from "@/components/layout/AuthLayout";
import { ArrowRight, Lock, Mail } from "lucide-react";

const loginSchema = z.object({
  email: z.email("Некорректный email"),
  password: z.string().min(1, "Введите пароль"),
});

type LoginValues = z.infer<typeof loginSchema>;

function LoginPage() {
  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginValues) => {
    setServerError(null);

    try {
      await login(values);
    } catch (error) {
      if (error instanceof ApiError) {
        setServerError(error.message);
      } else {
        setServerError("Не удалось войти. Попробуйте ещё раз.");
      }
    }
  };

  return (
    <AuthLayout>
      <div className="w-full max-w-[384px]">
        <div>
          <p className="mb-2.25 font-editorial text-xl font-normal italic tracking-[-0.01em] text-primary">
            с возвращением
          </p>
          <h2 className="font-display text-[31px] leading-[1.1] font-semibold tracking-[-0.035em] text-foreground">
            Войти в бюджет
          </h2>
          <p className="mt-2.5 text-[13px] leading-[1.55] text-muted-foreground">
            Введите email и пароль — и продолжим вечер.
          </p>
        </div>

        <form className="mt-6.5" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="mt-4 first:mt-0">
            <label
              className="mb-2 block text-xs font-medium text-muted-foreground"
              htmlFor="email"
            >
              Email
            </label>
            <div className="flex h-12.5 items-center gap-2.5 rounded-[14px] border border-border bg-foreground/3.5 px-3.5 text-soft-foreground transition-[border-color,box-shadow] duration-200 focus-within:border-primary/55 focus-within:shadow-[0_0_0_3px_rgba(154,220,197,0.12)] has-[input[aria-invalid=true]]:border-destructive/55">
              <Mail size={17} strokeWidth={1.7} className="shrink-0" />
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="anna@example.com"
                aria-invalid={Boolean(errors.email)}
                className="h-full min-w-0 flex-1 border-0 bg-transparent text-sm text-foreground outline-none placeholder:text-soft-foreground"
                {...register("email")}
              />
            </div>
            {errors.email && (
              <p className="mt-1.5 text-xs leading-[1.35] text-destructive">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="mt-4">
            <label
              className="mb-2 block text-xs font-medium text-muted-foreground"
              htmlFor="password"
            >
              Пароль
            </label>
            <div className="flex h-12.5 items-center gap-2.5 rounded-[14px] border border-border bg-foreground/3.5 px-3.5 text-soft-foreground transition-[border-color,box-shadow] duration-200 focus-within:border-primary/55 focus-within:shadow-[0_0_0_3px_rgba(154,220,197,0.12)] has-[input[aria-invalid=true]]:border-destructive/55">
              <Lock size={17} strokeWidth={1.7} className="shrink-0" />
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Ваш пароль"
                aria-invalid={Boolean(errors.password)}
                className="h-full min-w-0 flex-1 border-0 bg-transparent text-sm text-foreground outline-none placeholder:text-soft-foreground"
                {...register("password")}
              />
            </div>
            {errors.password && (
              <p className="mt-1.5 text-xs leading-[1.35] text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>

          {serverError && (
            <p
              className="mt-4 rounded-xl border border-destructive/25 bg-destructive-soft px-3 py-2.5 text-xs leading-[1.4] text-destructive"
              role="alert"
            >
              {serverError}
            </p>
          )}

          <Button
            className="mt-5.5 flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
            type="submit"
            disabled={isSubmitting}
          >
            Войти
            <ArrowRight size={16} strokeWidth={1.8} />
          </Button>

          <div className="my-4.25 flex items-center gap-3 text-[11.5px] text-soft-foreground before:h-px before:flex-1 before:bg-border before:content-[''] after:h-px after:flex-1 after:bg-border after:content-['']">
            или
          </div>

          <Link
            className="flex h-12 w-full items-center justify-center rounded-[14px] border border-input bg-foreground/4 px-4 text-sm font-semibold text-foreground no-underline transition-colors hover:border-foreground/26 hover:bg-foreground/7"
            to="/register"
          >
            Создать семейный бюджет
          </Link>

          <p className="mt-4.25 text-center text-xs leading-normal text-soft-foreground">
            Есть приглашение от партнёра?{" "}
            <Link
              className="border-b border-primary/35 text-primary no-underline transition-colors hover:border-primary"
              to="/invite"
            >
              Присоединиться по ссылке
            </Link>
          </p>
        </form>
      </div>
    </AuthLayout>
  );
}

export default LoginPage;
