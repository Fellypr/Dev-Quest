"use client";
import Link from "next/link";
import { Check, Eye, EyeOff, Lock, LogIn, Mail } from "lucide-react";
import { useLogin } from "@/Features/Auth/Hooks/useLogin";
import { CardSuccess } from "@/Features/Auth/Components/CardSuccess";
import { CardError } from "@/Features/Auth/Components/CardError";

export function AuthLoginForm() {
  const {
    register,
    handleSubmit,
    errors,
    isSubmitting,
    remember,
    setRemember,
    showPassword,
    setShowPassword,
    isSuccess,
    handleSuccessClose,
    errorMessage,
    handleErrorClose,
  } = useLogin();

  const inputWrapperClass = (hasError?: boolean) =>
    `group field ${hasError ? "data-[invalid=true]" : ""}`;

  const errorMessageClass = "field-error";


  return (
    <main className="relative flex min-h-screen w-full items-center justify-center px-5 py-8 sm:px-8 lg:px-10 xl:px-14">


      <section className="glass-panel relative w-full max-w-[27.5rem] overflow-hidden px-6 py-7 sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute -right-28 -top-24 h-72 w-72 rounded-full bg-secondary-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-tertiary-600/20 blur-3xl" />

        <div className="relative z-10">
          <h2 className="text-h2 text-fg-primary sm:text-h1">
            Bem-vindo de volta
          </h2>

          <p className="mt-3 text-body-md text-fg-secondary sm:text-body-lg">
            Entre na sua conta para continuar sua jornada.
          </p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="email"
                className="field-label"
              >
                E-mail
              </label>
              <div className={inputWrapperClass(!!errors.Email)} data-invalid={!!errors.Email}>
                <Mail className="size-5 shrink-0" strokeWidth={1.8} />
                <input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  className="field-input"
                  required
                  {...register("Email")}
                />
              </div>
              {errors.Email && (
                <p id="email-error" className={errorMessageClass}>
                  {errors.Email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="field-label"
              >
                Senha
              </label>
              <div className={inputWrapperClass(!!errors.Password)} data-invalid={!!errors.Password}>
                <Lock className="size-5 shrink-0" strokeWidth={1.8} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Digite sua senha"
                  className="field-input"
                  {...register("Password")}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  onClick={() => setShowPassword((current) => !current)}
                  className="btn-icon -mr-1 size-8"
                >
                  {showPassword ? (
                    <EyeOff className="size-5" strokeWidth={1.8} />
                  ) : (
                    <Eye className="size-5" strokeWidth={1.8} />
                  )}
                </button>
              </div>
              {errors.Password && (
                <p id="password-error" className={errorMessageClass}>
                  {errors.Password.message}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="remember"
                className="flex cursor-pointer items-center gap-2.5 text-body-md font-medium text-fg-secondary"
              >
                <span className="relative grid size-5 place-items-center">
                  <input
                    id="remember"
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="peer sr-only"
                  />
                  <span className="size-5 rounded-sm border border-border-glass bg-surface-muted transition peer-checked:border-selected peer-checked:bg-selected peer-focus-visible:ring-2 peer-focus-visible:ring-focus" />
                  <Check
                    className="pointer-events-none absolute size-3.5 text-on-primary opacity-0 transition peer-checked:opacity-100"
                    strokeWidth={3}
                  />
                </span>
                Lembrar de mim
              </label>

              {/* <Link
                href="#"
                className="shrink-0 text-label-lg text-fg-link transition hover:text-fg-link-hover"
              >
                Esqueci a senha
              </Link> */}
            </div>

            <button
              type="submit"
              className="btn btn-brand mt-1 h-13 w-full text-body-lg font-bold"
              disabled={isSubmitting || isSuccess}
            >
              <LogIn className="size-5" strokeWidth={2.2} />
              {isSubmitting ? "Validando..." : isSuccess ? "Acessando..." : "Entrar"}
            </button>
          </form>

          <p className="mt-7 text-center text-body-md font-medium text-fg-muted">
            Ainda não tem uma conta?{" "}
            <Link
              href="Cadastro_De_Usuario"
              className="font-bold text-fg-link transition hover:text-fg-link-hover"
            >
              Criar conta
            </Link>
          </p>
        </div>

      </section>

      {isSuccess && (
        <aside className="fixed bottom-10 left-1/2 z-50 -translate-x-1/2 px-4 sm:left-auto sm:right-6 sm:translate-x-0 sm:px-0">
          <CardSuccess
            title="Login realizado com sucesso!"
            message="Redirecionando para o seu dashboard..."
            autoCloseDuration={3500}
            onClose={handleSuccessClose}
          />
        </aside>
      )}

      {errorMessage && (
        <aside className="fixed bottom-10 left-1/2 z-50 -translate-x-1/2 px-4 sm:left-auto sm:right-6 sm:translate-x-0 sm:px-0">
          <CardError
            title="Falha na autenticação"
            message={errorMessage}
            autoCloseDuration={4000}
            onClose={handleErrorClose}
          />
        </aside>
      )}
    </main>
  );
}
