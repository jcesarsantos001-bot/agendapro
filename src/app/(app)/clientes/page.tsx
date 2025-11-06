
'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { mockClients } from '@/lib/placeholder-data';
import { Mail, Phone, Plus, Search, User } from 'lucide-react';
import Link from 'next/link';

export default function ClientesPage() {
  return (
    <div className="p-4 md:p-6">
      <header className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Seus Clientes</h1>
            <p className="text-muted-foreground">Gerencie seus contatos.</p>
          </div>
          <Button asChild size="icon" className="rounded-full h-12 w-12">
            <Link href="/clientes/novo">
              <Plus className="h-6 w-6" />
              <span className="sr-only">Novo Cliente</span>
            </Link>
          </Button>
        </div>
        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input placeholder="Buscar cliente..." className="pl-10" />
        </div>
      </header>

      <section>
        <div className="space-y-4">
          {mockClients.map((client) => (
            <Card key={client.id} className="shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex items-start gap-4">
                <Avatar className="h-12 w-12 border-2 border-primary/20">
                  <AvatarImage src={client.avatar} alt={client.name} data-ai-hint="person portrait" />
                  <AvatarFallback>
                    <User size={24} />
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="font-semibold text-base">{client.name}</h3>
                  <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                    <Mail size={14} />
                    <span>{client.email}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                    <Phone size={14} />
                    <span>{client.phone}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
