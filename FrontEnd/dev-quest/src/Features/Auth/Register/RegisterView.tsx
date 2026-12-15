import {AuthFormRegisterSide} from "@/Features/Auth/Register/Components/AuthFormRegisterSide"
import {AuthRegisterForm} from "@/Features/Auth/Register/Components/AuthRegisterForm"
export function RegisterView(){
    return(
        <div className="min-h-screen bg-background text-fg-primary">
              <div className="relative isolate grid min-h-screen overflow-hidden lg:grid-cols-[minmax(0,1.08fr)_minmax(26rem,0.92fr)]">
                <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-backdrop" />
                <AuthFormRegisterSide/>
                <AuthRegisterForm/>
              </div>
            </div>
    )
}

export const AuthCadastroPage = RegisterView;