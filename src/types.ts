export interface Spot {
  time: string;
  name: string;
  description: string;
}

export interface DayPlan {
  day: number;
  title: string;
  spots: Spot[];
}

export interface Itinerary {
  id: string;
  userId: string; // Ref to creator user
  destination: string;
  startDate: string;
  endDate: string;
  days: number;
  budget: "小資" | "標準" | "奢華";
  companion: string;
  styles: string[];
  notes?: string;
  plan: DayPlan[]; // Generated day-by-day spots
  createdAt: string;
}

// Simulated User persistence
export interface User {
  id: string;
  email: string;
  username: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
