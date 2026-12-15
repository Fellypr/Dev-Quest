"use client";

import { useState } from "react";

import Link from "next/link";
import { Check, Eye, EyeOff, Lock, LogIn, Mail, User } from "lucide-react";
import { useRegister } from "@/Features/Auth/Hooks/useRegister";
import { CardError } from "@/Features/Auth/Components/CardError";
import { CardSuccess } from "@/Features/Auth/Components/CardSuccess";


export function AuthRegisterForm() {

  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, errors, isSubmitting, errorMessage, handleErrorClose, handleSuccessClose ,isSuccess} = useRegister()
  const errorMessageClass = "field-error";



  return (
    <main className="flex min-h-screen w-full items-center justify-center px-5 py-8 sm:px-8 lg:px-10 xl:px-14">
      <section className="glass-panel relative w-full max-w-90 overflow-hidden px-6 py-7 md:max-w-130 sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute -right-28 -top-24 h-72 w-72 rounded-full bg-secondary-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-tertiary-600/20 blur-3xl" />

        <div className="relative z-10">
          <h2 className="text-h2 text-fg-primary sm:text-h1">
            Criar sua conta
          </h2>

          <p className="mt-3 text-body-md text-fg-secondary sm:text-body-lg">
            Comece sua jornada de aprendizado agora mesmo.
          </p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <div className="flex w-full flex-col gap-4 md:flex-row">
              <div className="flex min-w-0 flex-1 basis-1/2 flex-col">
                <label
                  htmlFor="email"
                  className="field-label"
                >
                  E-mail
                </label>
                <div className="group field" data-invalid={!!errors.Email}>
                  <Mail className="size-5 shrink-0" strokeWidth={1.8} />

                  <input
                    id="email"
                    type="email"
                    aria-invalid={!!errors.Email}
                    aria-describedby={errors.Email ? "email-error" : undefined}
                    placeholder="seu@email.com"
                    className="field-input"
                    {...register("Email")}
                  />
                </div>
                {errors.Email && (
                  <p id="email-error" className={errorMessageClass}>
                    {errors.Email.message}
                  </p>
                )}
              </div>

              <div className="flex min-w-0 flex-1 basis-1/2 flex-col">
                <label
                  htmlFor="email-confirmation"
                  className="field-label"
                >
                  Nome de Usuario
                </label>
                <div className="group field" data-invalid={!!errors.FirtName}>
                  <User className="size-5 shrink-0" strokeWidth={1.8} />
                  <input
                    id="email-confirmation"
                    aria-invalid={!!errors.FirtName}
                    aria-describedby={
                      errors.FirtName ? "username-error" : undefined
                    }
                    placeholder="Usuario123"
                    className="field-input"
                    {...register("FirtName")}
                  />
                </div>
                {errors.FirtName && (
                  <p id="username-error" className={errorMessageClass}>
                    {errors.FirtName.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="field-label"
              >
                Senha
              </label>
              <div className="group field" data-invalid={!!errors.Password}>
                <Lock className="size-5 shrink-0" strokeWidth={1.8} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  aria-invalid={!!errors.Password}
                  aria-describedby={
                    errors.Password ? "password-error" : undefined
                  }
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
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isSuccess}
              className="btn btn-brand mt-1 h-13 w-full text-body-lg font-bold"
            >
              <LogIn className="size-5" strokeWidth={2.2} />
              {isSubmitting ? "Cadastrando..." : isSuccess ? "Acessando..." : "Cadastrar"}
            </button>
          </form>

          <p className="mt-7 text-center text-body-md font-medium text-fg-muted">
            Já tem uma conta?{" "}
            <Link
              href="/Login"
              className="font-bold text-fg-link transition hover:text-fg-link-hover"
            >
              Login
            </Link>
          </p>
        </div>
      </section>
      {isSuccess && (
        <aside className="fixed bottom-10 left-1/2 z-50 -translate-x-1/2 px-4 sm:left-auto sm:right-6 sm:translate-x-0 sm:px-0">
          <CardSuccess
            title="Cadastro realizado com sucesso!"
            message="Redirecionando para a pagina ao dashboard..."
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
