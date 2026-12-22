export type TicketTemplate =
  | "classic"
  | "collage"
  | "event"
  | "custom";

export type CustomTemplate = {
  id?: string;
  name?: string;
  backgroundColor?: string;
  textColor?: string;
  accentColor?: string;
  layout?: string;
  [key: string]: any;
};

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
  template: TicketTemplate;
  color: string;
  customTemplate?: CustomTemplate | null;
  createdAt: string;
  isFavorite?: boolean;
};