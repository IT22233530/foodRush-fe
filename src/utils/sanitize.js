import DOMPurify from "dompurify";

export const sanitizeInput = (value) => {
  if (typeof value === "string") {
    return DOMPurify.sanitize(value, { USE_PROFILES: { html: false } }); 
  }
  return value;
};
