
'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Building } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function OrganizationDetailsPage() {
  const params = useParams();
  const { orgId } = params;

  return (
    <div className="p-4 md:p-6">
        <header className="mb-6 flex items-center gap-4">
            <Button asChild variant="ghost" size="icon">
            <Link href="/admin/organizations">
                <ArrowLeft className="h-5 w-5" />
            </Link>
            </Button>
            <div>
            <h1 className="text-3xl font-bold tracking-tight">Detalhes da Organização</h1>
            <p className="text-muted-foreground">
                Informações sobre a organização selecionada.
            </p>
            </div>
        </header>

        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Building />
                    ID da Organização
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-lg font-mono bg-muted p-2 rounded-md">{orgId}</p>
                <p className="text-sm text-muted-foreground mt-2">
                    Esta é a página de detalhes. Em breve, você poderá ver mais informações aqui, como a lista de usuários, agendamentos e finanças desta organização.
                </p>
            </CardContent>
        </Card>
    </div>
  );
}
