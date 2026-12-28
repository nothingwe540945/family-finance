import { Button } from "@/components/ui/button";
import { register as registerRequest } from "@/features/auth/api/authApi";
import { ApiError } from "@/shared/api/http";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";

import AuthLayout from "@/components/layout/AuthLayout";
import { ArrowRight, Check, Lock, Mail, Users } from "lucide-react";

const registerSchema = z.object({
  familyName: z
    .string()
    .min(1, "Введите название семьи")
    .max(100, "Слишком длинное название"),
  email: z.email("Некорректный email"),
  password: z
    .string()
    .min(12, "Пароль должен быть не короче 12 символов")
    .max(128, "Слишком длинный пароль"),

  timezone: z.string().min(1, "Не удалось определить часовой пояс"),
});

type RegisterValues = z.infer<typeof registerSchema>;

function RegisterPage() {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      familyName: "",
      timezone: zone,
    },
  });

  const onSubmit = async (values: RegisterValues) => {
    setServerError(null);

    try {
      await registerRequest(values);
      setDone(true);
    } catch (error) {
      if (error instanceof ApiError) {
        setServerError(error.message);
      } else {
        setServerError("Не удалось создать семью. Попробуйте ещё раз.");
      }
    }
  };

  if (done) {
    return (
      <AuthLayout>
        <div className="w-full max-w-[384px] text-center">
          <div className="mx-auto mb-4.5 grid size-14 place-items-center rounded-full border border-primary/28 bg-primary/10 text-primary">
            <Check size={24} strokeWidth={1.8} />
          </div>
          <p className="mb-2.25 font-editorial text-xl font-normal italic tracking-[-0.01em] text-primary">
            готово
          </p>
          <h2 className="font-display text-[31px] leading-[1.1] font-semibold tracking-[-0.035em] text-foreground">
            Семья создана
          </h2>
          <p className="mt-2.5 text-[13px] leading-[1.55] text-muted-foreground">
            Теперь войдите в аккаунт — и можно начинать вечерний разговор о
            деньгах.
          </p>
          <Link
            className="mt-5.5 flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-primary px-4 text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary-strong"
            to="/login"
          >
            Перейти ко входу
            <ArrowRight size={16} strokeWidth={1.8} />
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="w-full max-w-[384px]">
        <div>
          <p className="mb-2.25 font-editorial text-xl font-normal italic tracking-[-0.01em] text-primary">
            первый шаг
          </p>
          <h2 className="font-display text-[31px] leading-[1.1] font-semibold tracking-[-0.035em] text-foreground">
            Создать семейный бюджет
          </h2>
          <p className="mt-2.5 text-[13px] leading-[1.55] text-muted-foreground">
            Назовите семью, укажите email и придумайте пароль — остальное
            соберём вместе.
          </p>
        </div>

        <form className="mt-6.5" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="mt-4 first:mt-0">
            <label
              className="mb-2 block text-xs font-medium text-muted-foreground"
              htmlFor="familyName"
            >
              Название семьи
            </label>
            <div className="flex h-12.5 items-center gap-2.5 rounded-[14px] border border-border bg-foreground/3.5 px-3.5 text-soft-foreground transition-[border-color,box-shadow] duration-200 focus-within:border-primary/55 focus-within:shadow-[0_0_0_3px_rgba(154,220,197,0.12)] has-[input[aria-invalid=true]]:border-destructive/55">
              <Users size={17} strokeWidth={1.7} className="shrink-0" />
              <input
                id="familyName"
                type="text"
                autoComplete="organization"
                placeholder="Например, «Наша семья»"
                aria-invalid={Boolean(errors.familyName)}
                className="h-full min-w-0 flex-1 border-0 bg-transparent text-sm text-foreground outline-none placeholder:text-soft-foreground"
                {...register("familyName")}
              />
            </div>
            {errors.familyName && (
              <p className="mt-1.5 text-xs leading-[1.35] text-destructive">
                {errors.familyName.message}
              </p>
            )}
          </div>

          <div className="mt-4">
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
                autoComplete="new-password"
                placeholder="Придумайте пароль"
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
            <p className="mt-1.5 text-[11px] leading-[1.45] text-soft-foreground">
              Минимум 12 символов
            </p>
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
            Создать семью
            <ArrowRight size={16} strokeWidth={1.8} />
          </Button>

          <div className="my-4.25 flex items-center gap-3 text-[11.5px] text-soft-foreground before:h-px before:flex-1 before:bg-border before:content-[''] after:h-px after:flex-1 after:bg-border after:content-['']">
            или
          </div>

          <Link
            className="flex h-12 w-full items-center justify-center rounded-[14px] border border-input bg-foreground/4 px-4 text-sm font-semibold text-foreground no-underline transition-colors hover:border-foreground/26 hover:bg-foreground/7"
            to="/login"
          >
            Уже есть аккаунт? Войти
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

export default RegisterPage;
