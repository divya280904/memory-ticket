import { TemplateConfig } from "@/types/template";

export const CLASSIC_TEMPLATE: TemplateConfig = {
  id: "classic",
  name: "Classic Ticket",
  type: "classic",

  background: {
    type: "solid",
    color: "#FFFFFF",
  },

  layout: {
    photoPosition: "top",
    photoCount: 1,
  },

  typography: {
    titleSize: 22,
    titleWeight: "700",
    alignment: "center",
  },

  elements: {
    date: true,
    location: true,
    story: true,
    barcode: true,
    ticketNumber: true,
  },

  border: {
    enabled: true,
    style: "dashed",
    width: 1,
    color: "#222222",
    radius: 18,
  },
};

export const COLLAGE_TEMPLATE: TemplateConfig = {
  id: "collage",
  name: "Memory Collage",
  type: "collage",

  background: {
    type: "solid",
    color: "#FFFDF8",
  },

  layout: {
    photoPosition: "grid",
    photoCount: 4,
  },

  typography: {
    titleSize: 20,
    titleWeight: "700",
    alignment: "left",
  },

  elements: {
    date: true,
    location: true,
    story: true,
    barcode: false,
    ticketNumber: false,
  },

  border: {
    enabled: false,
    style: "solid",
    width: 0,
    color: "#000000",
    radius: 18,
  },
};

export const EVENT_TEMPLATE: TemplateConfig = {
  id: "event",
  name: "Event Ticket",
  type: "event",

  background: {
    type: "solid",
    color: "#000000",
  },

  layout: {
    photoPosition: "top",
    photoCount: 1,
  },

  typography: {
    titleSize: 24,
    titleWeight: "800",
    alignment: "left",
  },

  elements: {
    date: true,
    location: true,
    story: true,
    barcode: true,
    ticketNumber: true,
  },

  border: {
    enabled: false,
    style: "solid",
    width: 0,
    color: "#FFFFFF",
    radius: 16,
  },
};

export const BUILT_IN_TEMPLATES: TemplateConfig[] = [
  CLASSIC_TEMPLATE,
  COLLAGE_TEMPLATE,
  EVENT_TEMPLATE,
];