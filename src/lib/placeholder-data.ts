
import { subDays, formatISO, addDays, parseISO as parseISOString } from "date-fns";

export type Appointment = {
  id: string;
  date: string; // ISO Date string
  time: string;
  title: string;
  client: string;
  clientId: string;
  avatar: string;
  service: string;
  duration: string;
  paymentStatus: "Pago" | "Pendente";
  paymentMethod: "Nenhum" | "Pix" | "Dinheiro" | "Cartão";
};

export type Service = {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
};

export type Client = {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
};

export type Transaction = {
    id: string;
    date: string; // ISO 8601 format
    amount: number;
    description: string;
    status: 'received' | 'pending';
};

const baseDate = "2024-07-28";
const today = formatISO(parseISOString(baseDate), { representation: 'date' });
const yesterday = formatISO(subDays(parseISOString(baseDate), 1), { representation: 'date' });
const tomorrow = formatISO(addDays(parseISOString(baseDate), 1), { representation: 'date' });

export const mockAppointments: Appointment[] = [
  {
    id: "1",
    date: today,
    time: "09:00",
    title: "Reunião de Alinhamento",
    client: "Ana Costa",
    clientId: "1",
    avatar: "https://picsum.photos/seed/101/100/100",
    service: "Consulta Inicial",
    duration: "60 min",
    paymentStatus: "Pago",
    paymentMethod: "Pix",
  },
  {
    id: "2",
    date: today,
    time: "10:30",
    title: "Sessão de Terapia",
    client: "Carlos Souza",
    clientId: "2",
    avatar: "https://picsum.photos/seed/102/100/100",
    service: "Terapia de Casal",
    duration: "60 min",
    paymentStatus: "Pendente",
    paymentMethod: "Nenhum",
  },
  {
    id: "3",
    date: yesterday,
    time: "14:00",
    title: "Consulta de Rotina",
    client: "Beatriz Lima",
    clientId: "3",
    avatar: "https://picsum.photos/seed/103/100/100",
    service: "Acompanhamento",
    duration: "30 min",
    paymentStatus: "Pago",
    paymentMethod: "Cartão",
  },
  {
    id: "4",
    date: tomorrow,
    time: "16:00",
    title: "Primeira Consulta",
    client: "Daniel Alves",
    clientId: "4",
    avatar: "https://picsum.photos/seed/104/100/100",
    service: "Consulta Inicial",
    duration: "60 min",
    paymentStatus: "Pendente",
    paymentMethod: "Nenhum",
  },
    {
    id: "5",
    date: today,
    time: "15:00",
    title: "Retorno",
    client: "Fernanda Dias",
    clientId: "5",
    avatar: "https://picsum.photos/seed/105/100/100",
    service: "Acompanhamento",
    duration: "30 min",
    paymentStatus: "Pendente",
    paymentMethod: "Nenhum",
  },
];

export const mockClients: Client[] = [
  {
    id: "1",
    name: "Ana Costa",
    email: "ana.costa@example.com",
    phone: "(11) 98765-4321",
    avatar: "https://picsum.photos/seed/101/100/100",
  },
  {
    id: "2",
    name: "Carlos Souza",
    email: "carlos.souza@example.com",
    phone: "(21) 91234-5678",
    avatar: "https://picsum.photos/seed/102/100/100",
  },
    {
    id: "3",
    name: "Beatriz Lima",
    email: "beatriz.lima@example.com",
    phone: "(31) 95555-4444",
    avatar: "https://picsum.photos/seed/103/100/100",
  },
    {
    id: "4",
    name: "Daniel Alves",
    email: "daniel.alves@example.com",
    phone: "(41) 93333-2222",
    avatar: "https://picsum.photos/seed/104/100/100",
  },
  {
    id: "5",
    name: "Fernanda Dias",
    email: "fernanda.dias@example.com",
    phone: "(51) 98888-7777",
    avatar: "https://picsum.photos/seed/105/100/100",
  },
];

export const mockCommunityPosts = [
  {
    id: "post1",
    author: "Dr. Mendes",
    avatarUrl: "https://picsum.photos/seed/doc1/100/100",
    date: "2 dias atrás",
    content: "Lembrete amigável: a saúde mental é tão importante quanto a saúde física. Não hesitem em marcar uma conversa se precisarem. #bemestar",
  },
  {
    id: "post2",
    author: "Clínica Vida Plena",
    avatarUrl: "https://picsum.photos/seed/clinic/100/100",
    date: "1 semana atrás",
    content: "Novos horários disponíveis para a próxima semana! Agende sua consulta de bem-estar e comece a semana com o pé direito.",
  },
];

export const financialStats = {
  revenue: "R$ 8,500.00",
  pending: "R$ 1,200.00",
  goal: "R$ 10,000.00",
  progress: 85,
};

export const monthlyFinancials = [
  { month: "Jan", received: 0, pending: 0 },
  { month: "Fev", received: 0, pending: 0 },
  { month: "Mar", received: 0, pending: 0 },
  { month: "Abr", received: 0, pending: 0 },
  { month: "Mai", received: 0, pending: 0 },
  { month: "Jun", received: 0, pending: 0 },
];

export const weeklyFinancials = [
  { day: "Dom", received: 0, pending: 0 },
  { day: "Seg", received: 0, pending: 0 },
  { day: "Ter", received: 0, pending: 0 },
  { day: "Qua", received: 0, pending: 0 },
  { day: "Qui", received: 0, pending: 0 },
  { day: "Sex", received: 0, pending: 0 },
  { day: "Sáb", received: 0, pending: 0 },
];

export const dailyFinancials = [
  { hour: "08:00", received: 0, pending: 0 },
  { hour: "09:00", received: 0, pending: 0 },
  { hour: "10:00", received: 0, pending: 0 },
  { hour: "11:00", received: 0, pending: 0 },
  { hour: "12:00", received: 0, pending: 0 },
  { hour: "13:00", received: 0, pending: 0 },
  { hour: "14:00", received: 0, pending: 0 },
  { hour: "15:00", received: 0, pending: 0 },
  { hour: "16:00", received: 0, pending: 0 },
  { hour: "17:00", received: 0, pending: 0 },
];


const staticDate = parseISOString(baseDate);
export const mockTransactions: Transaction[] = [
    // Today's transactions
    { id: "t1", date: formatISO(staticDate), amount: 75, description: "Serviço X", status: 'received' },
    { id: "t2", date: formatISO(staticDate), amount: 50, description: "Serviço Y", status: 'received' },
    // Yesterday's transactions
    { id: "t3", date: formatISO(subDays(staticDate, 1)), amount: 120, description: "Serviço Z", status: 'received' },
    // This week's transactions
    { id: "t4", date: formatISO(subDays(staticDate, 3)), amount: 200, description: "Serviço A", status: 'received' },
    { id: "t5", date: formatISO(subDays(staticDate, 4)), amount: 30, description: "Serviço B", status: 'pending' },
    // Last week's transactions
    { id: "t6", date: formatISO(subDays(staticDate, 8)), amount: 150, description: "Serviço C", status: 'received' },
    // This month's transactions
    { id: "t7", date: formatISO(subDays(staticDate, 15)), amount: 500, description: "Serviço D", status: 'received' },
    { id: "t8", date: formatISO(subDays(staticDate, 20)), amount: 250, description: "Serviço E", status: 'pending' },
    // Last month's transactions
    { id: "t9", date: formatISO(subDays(staticDate, 40)), amount: 1000, description: "Serviço F", status: 'received' },
];

const pad = (num: number) => num.toString().padStart(2, '0');

export const generateTimeSlots = (duration: 30 | 60) => {
  const slots = [];
  // Morning slots 9am to 12pm
  for (let hour = 9; hour < 12; hour++) {
    for (let minutes = 0; minutes < 60; minutes += 30) {
      if (duration === 60 && minutes !== 0) continue;
      
      const startHour = hour;
      const startMinutes = minutes;
      
      let endHour = startHour;
      let endMinutes = startMinutes + duration;

      if (endMinutes >= 60) {
        endHour += Math.floor(endMinutes / 60);
        endMinutes = endMinutes % 60;
      }
      
      if(endHour < 12 || (endHour === 12 && endMinutes === 0)) {
         slots.push(`${pad(startHour)}:${pad(startMinutes)}`);
      }
    }
  }

  // Afternoon slots 2pm to 5pm (14:00 to 17:00)
  for (let hour = 14; hour < 17; hour++) {
    for (let minutes = 0; minutes < 60; minutes += 30) {
       if (duration === 60 && minutes !== 0) continue;

      const startHour = hour;
      const startMinutes = minutes;
      
      let endHour = startHour;
      let endMinutes = startMinutes + duration;

      if (endMinutes >= 60) {
        endHour += Math.floor(endMinutes / 60);
        endMinutes = endMinutes % 60;
      }

      if(endHour < 17 || (endHour === 17 && endMinutes === 0)) {
         slots.push(`${pad(startHour)}:${pad(startMinutes)}`);
      }
    }
  }
  return slots;
};

// For backwards compatibility
export const timeSlots = generateTimeSlots(30);

    