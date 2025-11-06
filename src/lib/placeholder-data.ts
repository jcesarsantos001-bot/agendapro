
import { subDays, formatISO, addDays } from "date-fns";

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

const today = new Date();
const yesterday = subDays(today, 1);
const tomorrow = addDays(today, 1);

export const mockAppointments: Appointment[] = [
  {
    id: "1",
    date: formatISO(today, { representation: 'date' }),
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
    date: formatISO(today, { representation: 'date' }),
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
    date: formatISO(yesterday, { representation: 'date' }),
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
    date: formatISO(tomorrow, { representation: 'date' }),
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
    date: formatISO(today, { representation: 'date' }),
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
  { month: "Jan", received: Math.floor(Math.random() * 5000) + 1000, pending: Math.floor(Math.random() * 2000) },
  { month: "Fev", received: Math.floor(Math.random() * 5000) + 1000, pending: Math.floor(Math.random() * 2000) },
  { month: "Mar", received: Math.floor(Math.random() * 5000) + 1000, pending: Math.floor(Math.random() * 2000) },
  { month: "Abr", received: Math.floor(Math.random() * 5000) + 1000, pending: Math.floor(Math.random() * 2000) },
  { month: "Mai", received: Math.floor(Math.random() * 5000) + 1000, pending: Math.floor(Math.random() * 2000) },
  { month: "Jun", received: 8500, pending: 1200 },
];

export const weeklyFinancials = [
  { day: "Dom", received: Math.floor(Math.random() * 500), pending: Math.floor(Math.random() * 200) },
  { day: "Seg", received: Math.floor(Math.random() * 500), pending: Math.floor(Math.random() * 200) },
  { day: "Ter", received: Math.floor(Math.random() * 500), pending: Math.floor(Math.random() * 200) },
  { day: "Qua", received: Math.floor(Math.random() * 500), pending: Math.floor(Math.random() * 200) },
  { day: "Qui", received: Math.floor(Math.random() * 500), pending: Math.floor(Math.random() * 200) },
  { day: "Sex", received: Math.floor(Math.random() * 500), pending: Math.floor(Math.random() * 200) },
  { day: "Sáb", received: Math.floor(Math.random() * 500), pending: Math.floor(Math.random() * 200) },
];

export const dailyFinancials = [
  { hour: "08:00", received: 0, pending: 0 },
  { hour: "09:00", received: 75, pending: 0 },
  { hour: "10:00", received: 50, pending: 50 },
  { hour: "11:00", received: 0, pending: 0 },
  { hour: "12:00", received: 0, pending: 0 },
  { hour: "13:00", received: 0, pending: 0 },
  { hour: "14:00", received: 120, pending: 30 },
  { hour: "15:00", received: 0, pending: 0 },
  { hour: "16:00", received: 200, pending: 0 },
  { hour: "17:00", received: 0, pending: 0 },
];


const now_iso = new Date();
export const mockTransactions: Transaction[] = [
    // Today's transactions
    { id: "t1", date: formatISO(now_iso), amount: 75, description: "Serviço X", status: 'received' },
    { id: "t2", date: formatISO(now_iso), amount: 50, description: "Serviço Y", status: 'received' },
    // Yesterday's transactions
    { id: "t3", date: formatISO(subDays(now_iso, 1)), amount: 120, description: "Serviço Z", status: 'received' },
    // This week's transactions
    { id: "t4", date: formatISO(subDays(now_iso, 3)), amount: 200, description: "Serviço A", status: 'received' },
    { id: "t5", date: formatISO(subDays(now_iso, 4)), amount: 30, description: "Serviço B", status: 'pending' },
    // Last week's transactions
    { id: "t6", date: formatISO(subDays(now_iso, 8)), amount: 150, description: "Serviço C", status: 'received' },
    // This month's transactions
    { id: "t7", date: formatISO(subDays(now_iso, 15)), amount: 500, description: "Serviço D", status: 'received' },
    { id: "t8", date: formatISO(subDays(now_iso, 20)), amount: 250, description: "Serviço E", status: 'pending' },
    // Last month's transactions
    { id: "t9", date: formatISO(subDays(now_iso, 40)), amount: 1000, description: "Serviço F", status: 'received' },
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

    
