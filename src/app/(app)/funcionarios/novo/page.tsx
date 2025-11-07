
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, User, Briefcase, Percent } from 'lucide-react';
import Link from 'next/link';
import { useFirebase, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { collection, addDoc, serverTimestamp, doc } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';

export default function NovoFuncionarioPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { firestore, user } = useFirebase();

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [commission, setCommission] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const userProfileDoc = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, `users/${user.uid}`);
  }, [firestore, user]);

  const { data: userProfile } = useDoc<UserProfile>(userProfileDoc);

  const handleSave = async () => {
    if (!firestore || !user || isSaving || !userProfile) return;

    setIsSaving(true);

    if (!name.trim() || !role.trim()) {
        toast({
            variant: "destructive",
            title: 'Campos obrigatórios',
            description: 'Por favor, insira o nome e o cargo do funcionário.',
        });
        setIsSaving(false);
        return;
    }
    
    const commissionPercentage = commission ? Number(commission) : 0;
    if (commissionPercentage < 0 || commissionPercentage > 100) {
        toast({
            variant: "destructive",
            title: 'Comissão Inválida',
            description: 'A porcentagem de comissão deve ser entre 0 e 100.',
        });
        setIsSaving(false);
        return;
    }

    try {
        const employeesCollection = collection(firestore, `organizations/${userProfile.organizationId}/employees`);
        // Math.random() is now called only on the client during the click event
        await addDoc(employeesCollection, {
            name,
            role,
            commissionPercentage: commissionPercentage,
            organizationId: userProfile.organizationId,
            avatar: `https://picsum.photos/seed/${Math.random()}/100/100`, // Placeholder avatar
            createdAt: serverTimestamp()
        });

        toast({
          title: 'Funcionário Salvo!',
          description: `${name} foi adicionado(a) à sua equipe.`,
        });

        router.push('/funcionarios');
    } catch (error) {
        console.error("Erro ao salvar funcionário: ", error);
        toast({
            variant: "destructive",
            title: 'Erro ao Salvar',
            description: 'Não foi possível salvar o funcionário. Verifique as permissões do Firestore.',
        });
    } finally {
      setIsSaving(false);
    }
  };

  const isFormValid = name && role;

  return (
    <div className="p-4 md:p-6">
      <header className="mb-6 flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/funcionarios">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Novo Funcionário</h1>
          <p className="text-muted-foreground">
            Adicione as informações do membro da equipe.
          </p>
        </div>
      </header>

      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="name" className="flex items-center gap-2 text-muted-foreground">
            <User size={16} />
            Nome do Funcionário
          </Label>
          <Input
            id="name"
            placeholder="Nome completo"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="role" className="flex items-center gap-2 text-muted-foreground">
            <Briefcase size={16} />
            Cargo
          </Label>
          <Input
            id="role"
            placeholder="Ex: Cabeleireiro(a)"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="commission" className="flex items-center gap-2 text-muted-foreground">
            <Percent size={16} />
            Comissão por Serviço (%)
          </Label>
          <Input
            id="commission"
            type="number"
            placeholder="Ex: 50"
            value={commission}
            onChange={(e) => setCommission(e.target.value)}
          />
        </div>

        <Button onClick={handleSave} className="w-full py-6 text-lg" disabled={!isFormValid || isSaving}>
          {isSaving ? 'Salvando...' : 'Salvar Funcionário'}
        </Button>
      </div>
    </div>
  );
}
