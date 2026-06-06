export const MAX_UPLOAD_BYTES = 100 * 1024 * 1024;

export const TO_PDF_FORMATS = [
  "docx",
  "doc",
  "pptx",
  "ppt",
  "xlsx",
  "xls",
  "txt",
  "rtf",
  "odt",
  "ods",
  "odp",
  "jpg",
  "png",
  "webp"
] as const;

export const FROM_PDF_FORMATS = ["docx", "txt", "jpg", "png"] as const;

export type ToPdfFormat = (typeof TO_PDF_FORMATS)[number];
export type FromPdfFormat = (typeof FROM_PDF_FORMATS)[number];
