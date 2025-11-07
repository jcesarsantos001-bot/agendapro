import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const pad = (num: number) => num.toString().padStart(2, '0');

export const generateTimeSlots = (duration: 30 | 60) => {
  const slots = [];
  // Morning slots 9am to 12pm
  for (let hour = 9; hour < 12; hour++) {
    for (let minutes = 0; minutes < 60; minutes += 30) {
      if (duration === 60 && minutes !== 0) continue;
      
      let endHour = hour;
      let endMinutes = minutes + duration;

      if (endMinutes >= 60) {
        endHour += Math.floor(endMinutes / 60);
        endMinutes = endMinutes % 60;
      }
      
      if(endHour < 12 || (endHour === 12 && endMinutes === 0)) {
         slots.push(`${pad(hour)}:${pad(minutes)}`);
      }
    }
  }

  // Afternoon slots 2pm to 5pm (14:00 to 17:00)
  for (let hour = 14; hour < 17; hour++) {
    for (let minutes = 0; minutes < 60; minutes += 30) {
       if (duration === 60 && minutes !== 0) continue;
      
      let endHour = hour;
      let endMinutes = minutes + duration;

      if (endMinutes >= 60) {
        endHour += Math.floor(endMinutes / 60);
        endMinutes = endMinutes % 60;
      }

      if(endHour < 17 || (endHour === 17 && endMinutes === 0)) {
         slots.push(`${pad(hour)}:${pad(minutes)}`);
      }
    }
  }
  return slots;
};
