import {AuthLoginForm} from "./Components/AuthLoginForm";

export function LoginView() {
  return (
    <div className="min-h-screen bg-background text-fg-primary">
      <div className="relative isolate grid min-h-screen overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-backdrop" />
        <AuthLoginForm />
      </div>
    </div>
  );
}

export const AuthLoginPage = LoginView;
