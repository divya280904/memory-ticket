export type TemplateType =
  | "classic"
  | "collage"
  | "event"
  | "custom"
  | "ai";

export type PhotoPosition =
  | "top"
  | "center"
  | "left"
  | "right"
  | "grid";

export type TemplateConfig = {
  id: string;
  name: string;
  type: TemplateType;

  background: {
    type: "solid" | "gradient";
    color?: string;
    colors?: string[];
  };

  layout: {
    photoPosition: PhotoPosition;
    photoCount: number;
  };

  typography: {
    titleSize: number;
    titleWeight: "400" | "500" | "600" | "700" | "800";
    alignment: "left" | "center" | "right";
  };

  elements: {
    date: boolean;
    location: boolean;
    story: boolean;
    barcode: boolean;
    ticketNumber: boolean;
  };

  border: {
    enabled: boolean;
    style: "solid" | "dashed";
    width: number;
    color: string;
    radius: number;
  };
};