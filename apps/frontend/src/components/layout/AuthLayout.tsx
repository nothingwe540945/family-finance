import { Calendar, Check, Moon } from "lucide-react";
import type { ReactNode } from "react";

function Brand() {
  return (
    <div className="relative z-1 flex items-center gap-2.75">
      <span className="grid size-9.5 shrink-0 place-items-center rounded-md border border-primary/30 bg-primary/10 text-primary">
        <Moon size={25} strokeWidth={1.4} />
      </span>
      <span>
        <strong className="block font-display text-[17px] leading-normal font-semibold tracking-tight text-foreground">
          Family Finance
        </strong>
        <small className="mt-px block text-[10.5px] leading-normal tracking-[0.01em] text-soft-foreground">
          спокойно о деньгах
        </small>
      </span>
    </div>
  );
}

function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh grid-cols-1 bg-background text-foreground min-[961px]:grid-cols-[minmax(0,1fr)_minmax(420px,604px)]">
      <section className="relative hidden flex-col overflow-hidden border-r border-border bg-[radial-gradient(620px_500px_at_88%_78%,rgba(154,220,197,0.16),transparent_68%),radial-gradient(460px_360px_at_0%_100%,rgba(255,180,138,0.07),transparent_70%),linear-gradient(150deg,#102b32_0%,#0a1b20_56%,#08161a_100%)] px-14 pt-9.5 pb-8 min-[961px]:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(242,233,220,0.28)_0.8px,transparent_0.9px),radial-gradient(rgba(154,220,197,0.22)_0.7px,transparent_0.8px)] opacity-[0.45] bg-position-[0_0,36px_48px] bg-size-[132px_118px,176px_154px]"
        />

        <Brand />

        <div className="relative z-1 mt-16 max-w-145">
          <p className="mb-3 font-editorial text-[22px] font-normal italic tracking-[-0.01em] text-primary">
            для вас двоих
          </p>
          <h1 className="font-display text-[clamp(40px,4vw,57px)] leading-[1.03] font-semibold tracking-[-0.047em] text-foreground">
            Общий бюджет —
            <em className="mt-0.5 block font-editorial text-[clamp(38px,3.85vw,55px)] leading-[1.08] font-normal italic tracking-[-0.02em] text-primary">
              без неловких вопросов.
            </em>
          </h1>
          <p className="mt-5 max-w-117.5 text-sm leading-[1.62] text-muted-foreground">
            Доходы, обязательства и накопления — в одном спокойном месте.
            Видно, сколько свободно и что оплатить дальше.
          </p>
          <ul className="mt-5.5 flex list-none flex-wrap gap-x-5.5 gap-y-2.5 p-0">
            <li className="flex items-center gap-2 text-xs text-muted-foreground">
              <Check size={15} strokeWidth={2} className="shrink-0 text-primary" />
              Один бюджет на двоих
            </li>
            <li className="flex items-center gap-2 text-xs text-muted-foreground">
              <Check size={15} strokeWidth={2} className="shrink-0 text-primary" />
              Резерв не списывает деньги со счетов
            </li>
            <li className="flex items-center gap-2 text-xs text-muted-foreground">
              <Check size={15} strokeWidth={2} className="shrink-0 text-primary" />
              Работает на компьютере и телефоне
            </li>
          </ul>
        </div>

        <div className="relative z-1 min-h-70 flex-1">
          <div className="absolute -right-6 -bottom-11.5 size-105">
            <svg
              viewBox="0 0 440 440"
              className="block size-full"
              aria-hidden="true"
            >
              <defs>
                <radialGradient
                  id="authOrbitGlow"
                  cx="50%"
                  cy="50%"
                  r="50%"
                >
                  <stop offset="0" stopColor="#9adcc5" stopOpacity=".17" />
                  <stop offset="1" stopColor="#9adcc5" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="220" cy="220" r="206" fill="url(#authOrbitGlow)" />
              <circle
                cx="220"
                cy="220"
                r="192"
                fill="none"
                stroke="rgba(242,233,220,.1)"
                strokeWidth="1"
              />
              <circle
                cx="220"
                cy="220"
                r="154"
                fill="none"
                stroke="rgba(242,233,220,.07)"
                strokeWidth="1"
                strokeDasharray="2 9"
              />
              <circle
                cx="220"
                cy="220"
                r="112"
                fill="none"
                stroke="rgba(154,220,197,.14)"
                strokeWidth="1"
              />
              <circle
                cx="220"
                cy="220"
                r="192"
                fill="none"
                stroke="#9adcc5"
                strokeWidth="2.5"
                pathLength="100"
                strokeDasharray="58 42"
                strokeLinecap="round"
                transform="rotate(-90 220 220)"
              />
              <g fill="rgba(242,233,220,.3)">
                <circle cx="220" cy="28" r="2" />
                <circle cx="336" cy="60" r="1.6" />
                <circle cx="404" cy="158" r="1.4" />
                <circle cx="382" cy="338" r="1.8" />
                <circle cx="120" cy="388" r="1.5" />
                <circle cx="32" cy="250" r="1.7" />
              </g>
              <circle cx="220" cy="28" r="5" fill="#9adcc5" />
              <circle cx="127" cy="388" r="5" fill="#ffb48a" />
              <path
                d="M76 112l10-10M330 386l12 6M96 300l-10 4"
                stroke="rgba(242,233,220,.22)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <strong className="font-display text-[84px] leading-[0.95] font-bold tracking-[-0.045em] text-foreground">
                18
              </strong>
              <span className="mt-1.75 text-xs text-muted-foreground">
                дней до дохода
              </span>
              <em className="mt-2 font-editorial text-[12.5px] italic text-soft-foreground">
                12 января
              </em>
            </div>
          </div>

          <div className="absolute top-0.5 right-3 inline-flex h-9 items-center gap-2 rounded-full border border-border bg-foreground/5.5 px-3.5 text-[11.5px] text-muted-foreground backdrop-blur-[10px]">
            <Calendar size={14} strokeWidth={1.7} className="shrink-0 text-primary" />
            12 января <span className="text-soft-foreground">·</span> следующий доход
          </div>

          <div className="absolute bottom-8.5 left-0 w-73 rounded-[20px] border border-primary/22 bg-[rgba(9,25,30,0.74)] px-5 pt-4.25 pb-4 shadow-[0_26px_60px_rgba(0,0,0,0.3)] backdrop-blur-[14px]">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.01em] text-muted-foreground">
                <i className="block size-1.5 rounded-full bg-primary shadow-[0_0_0_4px_rgba(154,220,197,0.12)]" />
                Свободные деньги
              </span>
              <Moon size={18} strokeWidth={1.4} className="text-primary" />
            </div>
            <strong className="mt-2.25 block font-display text-[33px] leading-none font-bold tracking-[-0.045em] text-primary">
              148 300 ₽
            </strong>
            <div className="mt-3.25 flex justify-between gap-2.5 border-t border-border pt-2.75 text-[10.5px] text-soft-foreground">
              <span>
                Баланс{" "}
                <b className="font-semibold text-foreground">184 500 ₽</b>
              </span>
              <span>
                Резерв{" "}
                <b className="font-semibold text-foreground">36 200 ₽</b>
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-1 flex gap-2 text-[11px] text-soft-foreground">
          Family Finance <span>·</span> семейный бюджет на двоих
        </div>
      </section>

      <section className="flex min-h-dvh flex-col items-center justify-center bg-[#0c2026] bg-[radial-gradient(520px_360px_at_100%_0%,rgba(154,220,197,0.07),transparent_65%)] px-5.5 py-8 min-[961px]:px-12 min-[961px]:py-11">
        <div className="mb-7 min-[961px]:hidden">
          <Brand />
        </div>
        {children}
      </section>
    </div>
  );
}

export default AuthLayout;