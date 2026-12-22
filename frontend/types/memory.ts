import type { CustomTemplate } from "../components/TicketTemplates";

export type Memory = {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  story: string;
  category: string;
  mood: string;
  image: string | null;
  photos: string[];
  template: "classic" | "collage" | "event" | "custom";
  color: string;
  customTemplate?: CustomTemplate | null;
  createdAt: string;
  isFavorite?: boolean;
};