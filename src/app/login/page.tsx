
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Waves } from "lucide-react";
import { LoginForm } from "./login-form";
import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex justify-center items-center gap-2 mb-8">
            <div className="p-3 bg-primary rounded-xl">
                <Waves className="text-primary-foreground h-8 w-8" />
            </div>
            <h1 className="text-4xl font-bold text-primary tracking-tighter">AgendaPro</h1>
        </div>
        <Card className="shadow-lg border-2 border-border/50">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">Bem-vindo(a) de volta!</CardTitle>
            <CardDescription>
              Faça login para acessar sua agenda.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm />
            <div className="mt-6 text-center text-sm text-muted-foreground">
              <p className="mb-2">
                Esqueceu sua senha?{" "}
                <a href="#" className="font-semibold text-primary hover:underline">
                  Recuperar
                </a>
              </p>
              <p>
                Não tem uma conta?{" "}
                <Link href="/signup" className="font-semibold text-primary hover:underline">
                  Cadastre-se
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
