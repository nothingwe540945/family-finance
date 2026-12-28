import { Button } from "@/components/ui/button";
import { registerByInvitation as registerByInvitationRequest } from "@/features/auth/api/authApi";
import { ApiError } from "@/shared/api/http";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useSearchParams } from "react-router-dom";
import { z } from "zod";

import AuthLayout from "@/components/layout/AuthLayout";
import { ArrowRight, Check, Lock, Mail, Ticket } from "lucide-react";

const inviteSchema = z.object({
  token: z.string().min(1, "Нужен код из ссылки"),
  email: z.email("Некорректный email"),
  password: z
    .string()
    .min(12, "Пароль должен быть не короче 12 символов")
    .max(128, "Слишком длинный пароль"),
});

type InviteValues = z.infer<typeof inviteSchema>;

function InvitePage() {
  const [params] = useSearchParams();
  const tokenFromUrl = params.get("token") ?? "";

  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<InviteValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      token: tokenFromUrl,
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: InviteValues) => {
    setServerError(null);

    try {
      await registerByInvitationRequest(values);
      setDone(true);
    } catch (error) {
      if (error instanceof ApiError) {
        setServerError(error.message);
      } else {
        setServerError("Не удалось принять приглашение. Попробуйте ещё раз.");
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
            Вы в семье
          </h2>
          <p className="mt-2.5 text-[13px] leading-[1.55] text-muted-foreground">
            Теперь войдите в аккаунт, чтобы увидеть общий бюджет и ближайшие
            платежи.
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
            вас пригласили
          </p>
          <h2 className="font-display text-[31px] leading-[1.1] font-semibold tracking-[-0.035em] text-foreground">
            Присоединиться к семье
          </h2>
          <p className="mt-2.5 text-[13px] leading-[1.55] text-muted-foreground">
            Укажите email, на который пришло приглашение, и придумайте пароль.
          </p>
        </div>

        <form className="mt-6.5" onSubmit={handleSubmit(onSubmit)} noValidate>
          {tokenFromUrl ? (
            <input type="hidden" {...register("token")} />
          ) : (
            <div className="mt-4 first:mt-0">
              <label
                className="mb-2 block text-xs font-medium text-muted-foreground"
                htmlFor="token"
              >
                Код приглашения
              </label>
              <div className="flex h-12.5 items-center gap-2.5 rounded-[14px] border border-border bg-foreground/3.5 px-3.5 text-soft-foreground transition-[border-color,box-shadow] duration-200 focus-within:border-primary/55 focus-within:shadow-[0_0_0_3px_rgba(154,220,197,0.12)] has-[input[aria-invalid=true]]:border-destructive/55">
                <Ticket size={17} strokeWidth={1.7} className="shrink-0" />
                <input
                  id="token"
                  type="text"
                  autoComplete="off"
                  placeholder="Вставьте код из ссылки"
                  aria-invalid={Boolean(errors.token)}
                  className="h-full min-w-0 flex-1 border-0 bg-transparent text-sm text-foreground outline-none placeholder:text-soft-foreground"
                  {...register("token")}
                />
              </div>
              {errors.token && (
                <p className="mt-1.5 text-xs leading-[1.35] text-destructive">
                  {errors.token.message}
                </p>
              )}
            </div>
          )}

          <div className={tokenFromUrl ? "" : "mt-4"}>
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
            <p className="mt-1.5 text-[11px] leading-[1.45] text-soft-foreground">
              Укажите email, на который вы получили приглашение
            </p>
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
            Присоединиться к семье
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
            Уже есть аккаунт?{" "}
            <Link
              className="border-b border-primary/35 text-primary no-underline transition-colors hover:border-primary"
              to="/login"
            >
              Войти
            </Link>
          </p>
        </form>

        <p className="mt-7.5 flex items-center justify-center gap-1.75 text-[11px] text-soft-foreground">
          <Lock size={14} strokeWidth={1.7} className="shrink-0 text-primary" />
          Приглашение привязано к email получателя
        </p>
      </div>
    </AuthLayout>
  );
}

export default InvitePage;
