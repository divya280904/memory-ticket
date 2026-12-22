import AsyncStorage from "@react-native-async-storage/async-storage";
import { Memory } from "../types/memory";

const TICKETS_KEY = "@memory_ticket_tickets";
const TEMPLATES_KEY = "@memory_ticket_custom_templates";

export const getTickets = async (): Promise<Memory[]> => {
  try {
    const data = await AsyncStorage.getItem(TICKETS_KEY);

    if (!data) {
      return [];
    }

    return JSON.parse(data) as Memory[];
  } catch (error) {
    console.error("Error getting tickets:", error);
    return [];
  }
};

export const saveTickets = async (tickets: Memory[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
  } catch (error) {
    console.error("Error saving tickets:", error);
    throw error;
  }
};

export const deleteTicket = async (ticketId: string): Promise<void> => {
  try {
    const tickets = await getTickets();

    const updatedTickets = tickets.filter((ticket) => ticket.id !== ticketId);

    await saveTickets(updatedTickets);
  } catch (error) {
    console.error("Error deleting ticket:", error);
    throw error;
  }
};

export const getCustomTemplates = async () => {
  try {
    const data = await AsyncStorage.getItem(TEMPLATES_KEY);

    if (!data) {
      return [];
    }

    return JSON.parse(data);
  } catch (error) {
    console.error("Error getting custom templates:", error);
    return [];
  }
};

export const saveCustomTemplates = async (templates: any[]) => {
  try {
    await AsyncStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates));
  } catch (error) {
    console.error("Error saving custom templates:", error);
    throw error;
  }
};
