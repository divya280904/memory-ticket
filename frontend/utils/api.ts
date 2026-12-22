import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth } from "./firebase";
import {
  GenerateAITemplateRequest,
  AITemplate,
  EnhanceMemoryRequest,
  EnhanceMemoryResponse,
  SuggestTitleRequest,
  SuggestTitleResponse,
} from "../types/ai";

const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  "http://192.168.1.12:5000/api";

const TOKEN_KEY = "@memory_ticket_token";

const request = async (
  endpoint: string,
  options: RequestInit = {},
  isRetry = false,
): Promise<any> => {
  let token = await AsyncStorage.getItem(TOKEN_KEY);

  console.log(
    "API Request:",
    `${API_URL}${endpoint}`,
    "Token exists:",
    !!token,
  );

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  // Add Firebase token
  if (token) {
    (headers as Record<string, string>).Authorization =
      `Bearer ${token}`;
  }

  let response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      headers,
    },
  );

  if (response.status === 401 && !isRetry) {
    console.log("Token expired, attempting refresh...");
    const user = auth.currentUser;
    if (user) {
      try {
        const newToken = await user.getIdToken(true);
        await AsyncStorage.setItem(TOKEN_KEY, newToken);
        console.log("Token refreshed successfully.");
        // Retry with new token
        (headers as Record<string, string>).Authorization = `Bearer ${newToken}`;
        response = await fetch(`${API_URL}${endpoint}`, {
          ...options,
          headers,
        });
      } catch (error) {
        console.error("Token refresh failed:", error);
      }
    }
  }

  // Don't blindly call response.json()
  const contentType = response.headers.get("content-type");

  let data: any;

  if (contentType?.includes("application/json")) {
    data = await response.json();
  } else {
    const text = await response.text();

    console.error(
      "Non-JSON API response:",
      response.status,
      text,
    );

    throw new Error(
      `Server returned ${response.status}: ${text.slice(0, 100)}`,
    );
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Your session has expired. Please login again.");
    }
    throw new Error(
      data?.message || "Something went wrong",
    );
  }

  return data;
};

/* =====================================================
   TICKETS
===================================================== */

export const getTicketsFromServer = async () => {
  const data = await request("/tickets");
  return data.tickets;
};

export const getTicketFromServer = async (id: string) => {
  const data = await request(`/tickets/${id}`);
  return data.ticket;
};

export const createTicketOnServer = async (ticket: any) => {
  const data = await request("/tickets", {
    method: "POST",
    body: JSON.stringify(ticket),
  });

  return data.ticket;
};

export const updateTicketOnServer = async (
  id: string,
  ticket: any,
) => {
  const data = await request(`/tickets/${id}`, {
    method: "PUT",
    body: JSON.stringify(ticket),
  });

  return data.ticket;
};

export const deleteTicketFromServer = async (
  id: string,
) => {
  return request(`/tickets/${id}`, {
    method: "DELETE",
  });
};

export const toggleFavoriteTicket = async (id: string) => {
  const data = await request(`/tickets/${id}/favorite`, {
    method: "PATCH",
  });
  return data.ticket;
};

/* =====================================================
   AI FEATURES
===================================================== */

export const generateAITemplate = async (
  data: GenerateAITemplateRequest,
): Promise<AITemplate> => {
  const response = await request("/ai/generate-template", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return response.template;
};

export const saveAITemplate = async (
  template: AITemplate,
): Promise<AITemplate> => {
  const response = await request("/ai/templates", {
    method: "POST",
    body: JSON.stringify(template),
  });
  return response.template;
};

export const getAITemplates = async (): Promise<AITemplate[]> => {
  const response = await request("/ai/templates");
  return response.templates;
};

export const getAITemplate = async (id: string): Promise<AITemplate> => {
  const response = await request(`/ai/templates/${id}`);
  return response.template;
};

export const deleteAITemplate = async (id: string): Promise<void> => {
  await request(`/ai/templates/${id}`, {
    method: "DELETE",
  });
};

export const enhanceMemory = async (
  data: EnhanceMemoryRequest,
): Promise<EnhanceMemoryResponse> => {
  const response = await request("/ai/enhance-memory", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return response;
};

export const suggestTitles = async (
  data: SuggestTitleRequest,
): Promise<SuggestTitleResponse> => {
  const response = await request("/ai/suggest-title", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return response;
};

/* =====================================================
   AUTH
===================================================== */

export const api = {
  register: async (data: {
    name: string;
    email: string;
    password: string;
  }) => {
    const response = await fetch(
      `${API_URL}/auth/register`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(data),
      },
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Registration failed",
      );
    }

    return result;
  },

  login: async (data: {
    email: string;
    password: string;
  }) => {
    const response = await fetch(
      `${API_URL}/auth/login`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(data),
      },
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Login failed",
      );
    }

    return result;
  },
};