type AITemplate = {
  name: string;
  description: string;
  layout: "classic" | "collage" | "event";
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  elements: {
    showPhoto: boolean;
    showStory: boolean;
    showLocation: boolean;
    showDate: boolean;
    showBarcode: boolean;
  };
};

const isHexColor = (value: unknown): value is string => {
  return (
    typeof value === "string" &&
    /^#[0-9A-Fa-f]{6}$/.test(value)
  );
};

export const validateAITemplate = (
  template: any,
): template is AITemplate => {
  if (!template || typeof template !== "object") {
    return false;
  }

  if (
    typeof template.name !== "string" ||
    !template.name.trim()
  ) {
    return false;
  }

  if (
    typeof template.description !== "string"
  ) {
    return false;
  }

  if (
    !["classic", "collage", "event"].includes(
      template.layout,
    )
  ) {
    return false;
  }

  if (!isHexColor(template.backgroundColor)) {
    return false;
  }

  if (!isHexColor(template.textColor)) {
    return false;
  }

  if (!isHexColor(template.accentColor)) {
    return false;
  }

  const elements = template.elements;

  if (
    !elements ||
    typeof elements !== "object"
  ) {
    return false;
  }

  const requiredElements = [
    "showPhoto",
    "showStory",
    "showLocation",
    "showDate",
    "showBarcode",
  ];

  for (const key of requiredElements) {
    if (typeof elements[key] !== "boolean") {
      return false;
    }
  }

  return true;
};