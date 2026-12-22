import type { CustomTemplate } from "../components/TicketTemplates";

export interface AITemplateElements {
  showPhoto?: boolean;
  showStory?: boolean;
  showLocation?: boolean;
  showDate?: boolean;
  showBarcode?: boolean;
}

export interface AITemplate {
  id?: string;
  name: string;
  description?: string;
  layout: "classic" | "collage" | "event" | "custom";
  backgroundColor: string;
  textColor?: string;
  accentColor: string;
  elements: AITemplateElements;
  createdAt?: string;
}

export interface GenerateAITemplateRequest {
  title: string;
  category: string;
  mood: string;
  location: string;
  story: string;
  photoCount: number;
  style: string;
}

export interface EnhanceMemoryRequest {
  story: string;
  mood: string;
  style: string;
}

export interface EnhanceMemoryResponse {
  success: boolean;
  original: string;
  enhanced: string;
}

export interface SuggestTitleRequest {
  story: string;
  location: string;
  category: string;
  mood: string;
}

export interface SuggestTitleResponse {
  success: boolean;
  titles: string[];
}
