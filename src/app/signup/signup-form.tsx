
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword, updateProfile, signInAnonymously } from "firebase/auth";
import { addDoc, collection, doc, setDoc } from "firebase/firestore";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, Building, User as UserIcon, Package } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth, useFirebase, useMemoFirebase, useCollection, useUser } from "@/firebase";
import type { Plan } from "@/lib/types";

const FormSchema = z.object({
  name: z.string().min(2, { message: "O nome deve ter pelo menos 2 caracteres."}),
  organizationName: z.string().min(2, { message: "O nome da empresa deve ter pelo menos 2 caracteres." }),
  email: z.string().email({
    message: "Por favor, insira um email válido.",
  }),
  password: z.string().min(6, {
    message: "A senha deve ter pelo menos 6 caracteres.",
  }),
  planId: z.string({ required_error: "Por favor, selecione um plano."}),
});

interface SignupFormProps {
  isAdminCreation?: boolean;
}

export function SignupForm({ isAdminCreation = false }: SignupFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();
  const auth = useAuth();
  const { firestore } = useFirebase();
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    // If it's a public signup page and the user isn't logged in, sign them in anonymously
    if (!isAdminCreation && !user && !isUserLoading && auth) {
      signInAnonymously(auth).catch((error) => {
        console.error("Anonymous sign-in failed:", error);
        toast({
            variant: "destructive",
            title: "Erro de Conexão",
            description: "Não foi possível estabelecer uma sessão segura para carregar os planos.",
        });
      });
    }
  }, [isAdminCreation, user, isUserLoading, auth, toast]);


  const plansCollection = useMemoFirebase(() => {
    // Only fetch plans if firestore is ready and we have some form of auth (anonymous or real)
    if (!firestore || isUserLoading) return null;
    if(isAdminCreation && !user) return null; // Admin must be logged in
    if(!isAdminCreation && !user) return null; // Public page needs at least anon user

    return collection(firestore, 'plans');
  }, [firestore, isUserLoading, user, isAdminCreation]);

  const { data: plans, isLoading: isLoadingPlans } = useCollection<Plan>(plansCollection);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: "",
      organizationName: "",
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    if (!auth || !firestore) return;

    try {
      // 1. Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;

      // 2. Update user's profile with their name
      await updateProfile(user, { displayName: data.name });

      // 3. Create a new organization document in Firestore
      const orgsCollection = collection(firestore, "organizations");
      const orgDocRef = await addDoc(orgsCollection, {
        name: data.organizationName,
        ownerId: user.uid,
        planId: data.planId,
      });

      // 4. Create the user's profile document in Firestore
      const userDocRef = doc(firestore, "users", user.uid);
      await setDoc(userDocRef, {
        id: user.uid,
        name: data.name,
        email: data.email,
        organizationId: orgDocRef.id,
      });

      toast({
        title: "Conta Criada com Sucesso!",
        description: isAdminCreation ? `A conta para ${data.organizationName} foi criada.` : "Redirecionando para seu dashboard.",
      });
      
      if (isAdminCreation) {
        router.push("/admin/organizations");
      } else {
        router.push("/dashboard");
      }

    } catch (error: any) {
      let description = "Ocorreu um erro ao tentar criar a conta.";
      if (error.code === 'auth/email-already-in-use') {
        description = "Este email já está em uso. Tente outro.";
      }
      toast({
        variant: "destructive",
        title: "Falha no Cadastro",
        description: description,
      });
      console.error(error);
    }
  }

  const showLoading = isUserLoading || isLoadingPlans;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="organizationName"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2"><Building size={16}/> Nome da Empresa</FormLabel>
              <FormControl>
                <Input placeholder="Nome da sua empresa" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2"><UserIcon size={16}/> Seu Nome</FormLabel>
              <FormControl>
                <Input placeholder="Seu nome completo" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Seu Email de Acesso</FormLabel>
              <FormControl>
                <Input placeholder="seu@email.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Crie sua Senha</FormLabel>
              <FormControl>
                <div className="relative">
                  <Input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="Mínimo de 6 caracteres" 
                    {...field} 
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </Button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="planId"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2"><Package size={16}/> Plano</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value} disabled={showLoading || !plans}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={showLoading ? "Carregando planos..." : "Selecione um plano para a organização"} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {plans?.map(plan => (
                    <SelectItem key={plan.id} value={plan.id}>{plan.name} (R$ {plan.price}{plan.duration === 'Mensal' ? '/mês' : '/ano'})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full text-lg py-6" disabled={form.formState.isSubmitting || showLoading}>
          {form.formState.isSubmitting ? "Criando..." : (isAdminCreation ? "Criar Nova Organização" : "Criar Minha Conta")}
        </Button>
      </form>
    </Form>
  );
}
