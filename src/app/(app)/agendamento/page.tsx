

"use client";

import { useMemo, useState } from "react";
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
import { generateTimeSlots, mockServices, Service, mockClients } from "@/lib/placeholder-data";
import { Calendar as CalendarIcon, Clock, FileText, Hourglass, Tag, Users, Plus } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import Link from "next/link";

export default function AgendamentoPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedService, setSelectedService] = useState<Service | undefined>(mockServices[0]);
  const { toast } = useToast();

  const timeSlots = useMemo(() => {
    if (!selectedService) return [];
    const duration = selectedService.duration as 30 | 60;
    return generateTimeSlots(duration);
  }, [selectedService]);

  const handleServiceChange = (serviceId: string) => {
    const service = mockServices.find(s => s.id === serviceId);
    setSelectedService(service);
  };

  const handleSchedule = () => {
    toast({
      title: "Agendamento Confirmado!",
      description: `Seu compromisso foi marcado para ${date ? format(date, "dd/MM/yyyy") : ''}.`,
      variant: "default",
    });
  };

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
              disabled={(date) => date < new Date(new Date().setDate(new Date().getDate() - 1))}
            />
          </div>
        </div>
        
        <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                <Tag size={16} />
                Tipo de Atendimento
            </label>
            <Select onValueChange={handleServiceChange} defaultValue={selectedService?.id}>
                <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione o serviço" />
                </SelectTrigger>
                <SelectContent>
                    {mockServices.map(service => (
                        <SelectItem key={service.id} value={service.id}>{service.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>

        {selectedService && (
            <div className="flex justify-between items-center text-sm text-muted-foreground bg-accent/50 p-3 rounded-lg">
                <div className="flex items-center gap-2">
                    <Hourglass size={14}/>
                    <span>Duração: <strong>{selectedService.duration} min</strong></span>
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
