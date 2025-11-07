

"use client";

import { useMemo, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { generateTimeSlots, Service, mockClients } from "@/lib/placeholder-data";
import { Calendar as CalendarIcon, Clock, FileText, Hourglass, Tag, Users, Plus } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import Link from "next/link";
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";

export default function AgendamentoPage() {
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [selectedServiceId, setSelectedServiceId] = useState<string | undefined>();
  const { toast } = useToast();
  const { firestore } = useFirebase();

  useEffect(() => {
    // Set the initial date only on the client to avoid hydration mismatch
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Start of day
    setDate(today);
  }, []);

  const servicesCollection = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'services');
  }, [firestore]);

  const { data: services, isLoading: isLoadingServices } = useCollection<Service>(servicesCollection);

  const selectedService = useMemo(() => {
    if (!selectedServiceId || !services) return undefined;
    return services.find(s => s.id === selectedServiceId);
  }, [selectedServiceId, services]);

  const timeSlots = useMemo(() => {
    if (!selectedService) return [];
    const duration = selectedService.durationMinutes as 30 | 60;
    return generateTimeSlots(duration);
  }, [selectedService]);


  const handleSchedule = () => {
    toast({
      title: "Agendamento Confirmado!",
      description: `Seu compromisso foi marcado para ${date ? format(date, "dd/MM/yyyy") : ''}.`,
      variant: "default",
    });
  };
  
  if (!date) {
    return (
      <div className="p-4 md:p-6 space-y-6">
        <header className="mb-6">
            <Skeleton className="h-9 w-3/4 mb-2" />
            <Skeleton className="h-5 w-1/2" />
        </header>
         <div className="space-y-6">
            <div className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-[320px] w-full rounded-lg" />
            </div>
            <div className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-10 w-full rounded-md" />
            </div>
            <div className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-10 w-full rounded-md" />
            </div>
         </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Novo Agendamento</h1>
        <p className="text-muted-foreground">
          Preencha os detalhes para marcar um novo compromisso.
        </p>
      </header>

      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
            <CalendarIcon size={16} />
            Selecione a Data
          </label>
          <div className="flex justify-center rounded-lg border">
            <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="p-0"
                locale={ptBR}
                disabled={(day) => day < new Date(new Date().setDate(new Date().getDate() - 1))}
            />
          </div>
        </div>
        
        <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                <Tag size={16} />
                Tipo de Atendimento
            </label>
            <Select onValueChange={setSelectedServiceId} value={selectedServiceId}>
                <SelectTrigger className="w-full">
                    <SelectValue placeholder={isLoadingServices ? "Carregando..." : "Selecione o serviço"} />
                </SelectTrigger>
                <SelectContent>
                    {services && services.map(service => (
                        <SelectItem key={service.id} value={service.id}>{service.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>

        {selectedService && (
            <div className="flex justify-between items-center text-sm text-muted-foreground bg-accent/50 p-3 rounded-lg">
                <div className="flex items-center gap-2">
                    <Hourglass size={14}/>
                    <span>Duração: <strong>{selectedService.durationMinutes} min</strong></span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="font-semibold text-primary">Valor: <strong>R$ {selectedService.price.toFixed(2)}</strong></span>
                </div>
            </div>
        )}

        <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                <Users size={16} />
                Selecione o Cliente
            </label>
            <div className="flex gap-2">
              <Select>
                  <SelectTrigger className="w-full">
                      <SelectValue placeholder="Selecione um cliente" />
                  </SelectTrigger>
                  <SelectContent>
                      {mockClients.map(client => (
                          <SelectItem key={client.id} value={client.id}>{client.name}</SelectItem>
                      ))}
                  </SelectContent>
              </Select>
              <Button asChild variant="outline" size="icon">
                <Link href="/clientes/novo">
                  <Plus />
                  <span className="sr-only">Novo Cliente</span>
                </Link>
              </Button>
            </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
            <Clock size={16} />
            Escolha o Horário
          </label>
          <Select disabled={!selectedService}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecione um horário" />
            </SelectTrigger>
            <SelectContent>
              {timeSlots.map((slot) => (
                <SelectItem key={slot} value={slot}>
                  {slot}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
            <FileText size={16} />
            Descrição (Opcional)
          </label>
          <Textarea placeholder="Adicione uma breve descrição sobre o agendamento..." />
        </div>

        <Button onClick={handleSchedule} className="w-full py-6 text-lg">
          Confirmar Agendamento
        </Button>
      </div>
    </div>
  );
}
