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
import { generateTimeSlots } from "@/lib/placeholder-data";
import { Calendar as CalendarIcon, Clock, FileText, Hourglass } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function AgendamentoPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [duration, setDuration] = useState(30);
  const { toast } = useToast();

  const timeSlots = useMemo(() => generateTimeSlots(duration), [duration]);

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
                <Hourglass size={16} />
                Duração do Atendimento
            </label>
            <Select onValueChange={(value) => setDuration(parseInt(value))} defaultValue={duration.toString()}>
                <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione a duração" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="30">30 minutos</SelectItem>
                    <SelectItem value="60">1 hora</SelectItem>
                </SelectContent>
            </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
            <Clock size={16} />
            Escolha o Horário
          </label>
          <Select>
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
