export type EditorTool =
  | "select"
  | "text"
  | "draw"
  | "shape"
  | "signature"
  | "highlight"
  | "underline"
  | "comment"
  | "image";

export type AnnotationBase = {
  id: string;
  pageIndex: number;
  x: number;
  y: number;
};

export type TextAnnotation = AnnotationBase & {
  type: "text" | "comment" | "signature";
  text: string;
  fontSize: number;
  color: string;
};

export type ShapeAnnotation = AnnotationBase & {
  type: "shape" | "highlight" | "underline";
  width: number;
  height: number;
  color: string;
  opacity?: number;
};

export type DrawAnnotation = AnnotationBase & {
  type: "draw";
  points: Array<{ x: number; y: number }>;
  color: string;
  strokeWidth: number;
};

export type ImageAnnotation = AnnotationBase & {
  type: "image";
  dataUrl: string;
  width: number;
  height: number;
};

export type PdfAnnotation =
  | TextAnnotation
  | ShapeAnnotation
  | DrawAnnotation
  | ImageAnnotation;

export type PdfPageMeta = {
  id: string;
  originalIndex: number;
  rotation: number;
  deleted: boolean;
};
