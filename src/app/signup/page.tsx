
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ClipboardCheck } from "lucide-react";
import { SignupForm } from "./signup-form";
import Link from "next/link";

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex justify-center items-center gap-2 mb-8">
            <div className="p-3 bg-primary rounded-xl">
                <ClipboardCheck className="text-primary-foreground h-8 w-8" />
            </div>
            <h1 className="text-4xl font-bold text-primary tracking-tighter">AgendaPro</h1>
        </div>
        <Card className="shadow-lg border-2 border-border/50">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">Crie sua Conta</CardTitle>
            <CardDescription>
              Preencha os campos para começar a gerenciar seu negócio.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SignupForm />
            <div className="mt-6 text-center text-sm text-muted-foreground">
                Já tem uma conta?{" "}
                <Link href="/login" className="font-semibold text-primary hover:underline">
                  Faça Login
                </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
