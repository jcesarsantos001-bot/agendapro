
'use client';

import { SignupForm } from '@/app/signup/signup-form';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';


export default function NewOrganizationPage() {

  return (
    <div className="p-4 md:p-6">
        <header className="mb-6 flex items-center gap-4">
            <Button asChild variant="ghost" size="icon">
            <Link href="/admin/organizations">
                <ArrowLeft className="h-5 w-5" />
            </Link>
            </Button>
            <div>
            <h1 className="text-3xl font-bold tracking-tight">Nova Organização</h1>
            <p className="text-muted-foreground">
                Crie um novo acesso para uma empresa, seu usuário principal e associe a um plano.
            </p>
            </div>
        </header>

       <SignupForm isAdminCreation={true} />

    </div>
  );
}
