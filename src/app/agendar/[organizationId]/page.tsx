
'use client';

import { useMemo, useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import {
  Calendar as CalendarIcon,
  Clock,
  FileText,
  Hourglass,
  Tag,
  Briefcase,
  User,
  Mail,
  Phone,
  Building,
  Loader2,
} from 'lucide-react';
import { format, formatISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useDoc, useMemoFirebase, initializeFirebase } from '@/firebase';
import { collection, addDoc, doc, where, query, getDocs, Firestore } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import type { Service, Employee, Organization } from '@/lib/types';
import { generateTimeSlots } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';


function PublicBookingForm({ firestore, organizationId }: { firestore: Firestore, organizationId: string}) {
  // Client Info State
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  
  // Appointment State
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [selectedServiceId, setSelectedServiceId] = useState<string | undefined>();
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | undefined>();
  const [selectedTime, setSelectedTime] = useState<string | undefined>();
  const [description, setDescription] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);

  // Data state
  const [services, setServices] = useState<Service[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  
  const { toast } = useToast();

  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); 
    setDate(today);
  }, []);

  // Fetch Organization Details
  const orgDocRef = useMemoFirebase(() => {
    return doc(firestore, `organizations/${organizationId}`);
  }, [organizationId]);
  const { data: organization, isLoading: isLoadingOrg } = useDoc<Organization>(orgDocRef);
  
  // Fetch services and employees directly
  useEffect(() => {
    async function fetchData() {
        if (!firestore || !organizationId) return;

        setIsLoadingData(true);
        try {
            const servicesRef = collection(firestore, `organizations/${organizationId}/services`);
            const employeesRef = collection(firestore, `organizations/${organizationId}/employees`);

            const [servicesSnapshot, employeesSnapshot] = await Promise.all([
                getDocs(servicesRef),
                getDocs(employeesRef)
            ]);

            const servicesData = servicesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service));
            const employeesData = employeesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Employee));

            setServices(servicesData);
            setEmployees(employeesData);

        } catch (error) {
            console.error("Failed to fetch public booking data:", error);
            toast({
                variant: 'destructive',
                title: 'Erro ao carregar dados',
                description: 'Não foi possível carregar os serviços e funcionários disponíveis.'
            });
        } finally {
            setIsLoadingData(false);
        }
    }
    fetchData();
  }, [firestore, organizationId, toast]);


  const selectedService = useMemo(() => {
    if (!selectedServiceId || !services) return undefined;
    return services.find(s => s.id === selectedServiceId);
  }, [selectedServiceId, services]);

  const timeSlots = useMemo(() => {
    if (!selectedService) return [];
    const duration = selectedService.durationMinutes as 30 | 60;
    return generateTimeSlots(duration);
  }, [selectedService]);

  const handleSchedule = async () => {
    if (!firestore || !date || !selectedServiceId || !selectedTime || !organizationId || !clientName || !clientEmail) {
      toast({
        variant: "destructive",
        title: "Campos Incompletos",
        description: "Por favor, preencha todos os campos obrigatórios para agendar.",
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const clientsRef = collection(firestore, `organizations/${organizationId}/clients`);
      const q = query(clientsRef, where("email", "==", clientEmail));
      const querySnapshot = await getDocs(q);

      let clientId;
      if (querySnapshot.empty) {
        const newClientDoc = await addDoc(clientsRef, {
          name: clientName,
          email: clientEmail,
          phone: clientPhone,
          organizationId: organizationId,
          avatar: `https://picsum.photos/seed/${Math.random()}/100/100`,
        });
        clientId = newClientDoc.id;
      } else {
        clientId = querySnapshot.docs[0].id;
      }
      
      const appointmentsCollection = collection(firestore, `organizations/${organizationId}/appointments`);
      await addDoc(appointmentsCollection, {
        date: formatISO(date, { representation: 'date' }),
        time: selectedTime,
        serviceId: selectedServiceId,
        clientId: clientId,
        employeeId: selectedEmployeeId || null,
        description,
        paymentStatus: "Pendente",
        paymentMethod: "Nenhum",
        organizationId: organizationId,
      });

      toast({
        title: "Agendamento Confirmado!",
        description: `Seu compromisso na ${organization?.name} foi marcado para ${format(date, "dd/MM/yyyy")} às ${selectedTime}.`,
      });

      // Reset form
      setClientName('');
      setClientEmail('');
      setClientPhone('');
      setSelectedServiceId(undefined);
      setSelectedEmployeeId(undefined);
      setSelectedTime(undefined);
      setDescription('');

    } catch(error) {
      console.error("Erro ao agendar:", error);
      toast({
        variant: "destructive",
        title: "Erro ao Agendar",
        description: "Não foi possível criar o agendamento. Por favor, tente novamente.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLoading = isLoadingOrg || isLoadingData;

  if (isLoading) {
    return (
      <div className="w-full max-w-lg space-y-6">
        <header className="mb-6 text-center">
            <Skeleton className="h-5 w-40 mx-auto mb-2" />
            <Skeleton className="h-9 w-3/4 mx-auto" />
        </header>
        <div className="space-y-6">
          <Skeleton className="h-48 w-full rounded-lg" />
          <Skeleton className="h-10 w-full rounded-md" />
          <Skeleton className="h-10 w-full rounded-md" />
        </div>
      </div>
    );
  }

  if (!organization) {
    return (
       <div className="min-h-screen bg-muted/30 flex flex-col items-center justify-center p-4 text-center">
            <h1 className="text-2xl font-bold">Organização não encontrada</h1>
            <p className="text-muted-foreground">O link de agendamento parece ser inválido.</p>
        </div>
    )
  }

  const isFormValid = date && selectedServiceId && selectedTime && clientName && clientEmail;

  return (
    <div className="w-full max-w-lg">
      <header className="mb-6 text-center">
        <p className="text-muted-foreground">Agendamento em</p>
        <h1 className="text-3xl font-bold tracking-tight text-primary flex items-center justify-center gap-2">
          <Building /> {organization?.name}
        </h1>
      </header>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">1. Seus Dados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="clientName" className="flex items-center gap-2 text-muted-foreground">
                <User size={16} /> Nome Completo
              </Label>
              <Input id="clientName" placeholder="Seu nome" value={clientName} onChange={(e) => setClientName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="clientEmail" className="flex items-center gap-2 text-muted-foreground">
                <Mail size={16} /> Email
              </Label>
              <Input id="clientEmail" type="email" placeholder="seu@email.com" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="clientPhone" className="flex items-center gap-2 text-muted-foreground">
                <Phone size={16} /> Telefone (Opcional)
              </Label>
              <Input id="clientPhone" type="tel" placeholder="(00) 90000-0000" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">2. Detalhes do Agendamento</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                    <Tag size={16} />
                    Tipo de Atendimento
                </Label>
                <Select onValueChange={setSelectedServiceId} value={selectedServiceId}>
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecione o serviço" />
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
                <Label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                    <Briefcase size={16} />
                    Profissional (Opcional)
                </Label>
                <Select onValueChange={setSelectedEmployeeId} value={selectedEmployeeId}>
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder="Qualquer profissional" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="none">Nenhum específico</SelectItem>
                        {employees && employees.map(employee => (
                            <SelectItem key={employee.id} value={employee.id}>{employee.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
             <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                <CalendarIcon size={16} />
                Selecione a Data
              </Label>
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
              <Label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                <Clock size={16} />
                Escolha o Horário
              </Label>
              <Select onValueChange={setSelectedTime} value={selectedTime} disabled={!selectedService}>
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
              <Label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                <FileText size={16} />
                Observação (Opcional)
              </Label>
              <Textarea 
                placeholder="Alguma informação adicional?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
        <Button onClick={handleSchedule} className="w-full py-6 text-lg" disabled={!isFormValid || isSubmitting}>
          {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Agendando...</> : 'Confirmar Agendamento'}
        </Button>
      </div>
    </div>
  );
}

export default function PublicAgendamentoPage() {
  const params = useParams();
  const organizationId = Array.isArray(params.organizationId) ? params.organizationId[0] : params.organizationId;

  // useMemo ensures that Firebase is initialized only once, avoiding re-renders and stabilizing the component.
  const firebaseServices = useMemo(() => {
    try {
      return initializeFirebase();
    } catch (e) {
      console.error("Firebase initialization failed on public booking page:", e);
      return null;
    }
  }, []);

  if (!firebaseServices) {
    return (
      <div className="min-h-screen bg-muted/30 flex flex-col items-center justify-center p-4 text-center">
        <h1 className="text-2xl font-bold">Erro de Configuração</h1>
        <p className="text-muted-foreground">Não foi possível conectar aos nossos serviços. Por favor, tente novamente mais tarde.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col items-center p-4">
      <PublicBookingForm firestore={firebaseServices.firestore} organizationId={organizationId} />
    </div>
  );
}
