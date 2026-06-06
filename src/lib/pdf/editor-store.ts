"use client";

import { create } from "zustand";
import type { EditorTool, PdfAnnotation, PdfPageMeta } from "./types";

type Snapshot = {
  annotations: PdfAnnotation[];
  pages: PdfPageMeta[];
};

type EditorState = Snapshot & {
  file: File | null;
  fileBuffer: ArrayBuffer | null;
  selectedTool: EditorTool;
  selectedAnnotationId: string | null;
  zoom: number;
  history: Snapshot[];
  future: Snapshot[];
  setFile: (file: File, buffer: ArrayBuffer, pageCount: number) => void;
  setTool: (tool: EditorTool) => void;
  setZoom: (zoom: number) => void;
  addAnnotation: (annotation: PdfAnnotation) => void;
  updateAnnotation: (id: string, patch: Partial<PdfAnnotation>) => void;
  removeAnnotation: (id: string) => void;
  rotatePage: (pageId: string) => void;
  deletePage: (pageId: string) => void;
  movePage: (pageId: string, direction: -1 | 1) => void;
  setSelectedAnnotation: (id: string | null) => void;
  undo: () => void;
  redo: () => void;
  reset: () => void;
};

const snapshot = (state: Pick<EditorState, "annotations" | "pages">): Snapshot => ({
  annotations: state.annotations,
  pages: state.pages
});

const withHistory = (state: EditorState) => ({
  history: [...state.history.slice(-30), snapshot(state)],
  future: []
});

export const useEditorStore = create<EditorState>((set) => ({
  file: null,
  fileBuffer: null,
  selectedTool: "select",
  selectedAnnotationId: null,
  zoom: 1,
  annotations: [],
  pages: [],
  history: [],
  future: [],
  setFile: (file, buffer, pageCount) =>
    set({
      file,
      fileBuffer: buffer,
      selectedTool: "select",
      selectedAnnotationId: null,
      zoom: 1,
      annotations: [],
      pages: Array.from({ length: pageCount }, (_, index) => ({
        id: crypto.randomUUID(),
        originalIndex: index,
        rotation: 0,
        deleted: false
      })),
      history: [],
      future: []
    }),
  setTool: (tool) => set({ selectedTool: tool }),
  setZoom: (zoom) => set({ zoom: Math.min(2.5, Math.max(0.5, zoom)) }),
  addAnnotation: (annotation) =>
    set((state) => ({
      ...withHistory(state),
      annotations: [...state.annotations, annotation],
      selectedAnnotationId: annotation.id
    })),
  updateAnnotation: (id, patch) =>
    set((state) => ({
      ...withHistory(state),
      annotations: state.annotations.map((annotation) =>
        annotation.id === id ? ({ ...annotation, ...patch } as PdfAnnotation) : annotation
      )
    })),
  removeAnnotation: (id) =>
    set((state) => ({
      ...withHistory(state),
      annotations: state.annotations.filter((annotation) => annotation.id !== id),
      selectedAnnotationId: null
    })),
  rotatePage: (pageId) =>
    set((state) => ({
      ...withHistory(state),
      pages: state.pages.map((page) =>
        page.id === pageId ? { ...page, rotation: (page.rotation + 90) % 360 } : page
      )
    })),
  deletePage: (pageId) =>
    set((state) => ({
      ...withHistory(state),
      pages: state.pages.map((page) => (page.id === pageId ? { ...page, deleted: true } : page))
    })),
  movePage: (pageId, direction) =>
    set((state) => {
      const pages = [...state.pages];
      const index = pages.findIndex((page) => page.id === pageId);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= pages.length) return {};
      [pages[index], pages[target]] = [pages[target], pages[index]];
      return { ...withHistory(state), pages };
    }),
  setSelectedAnnotation: (id) => set({ selectedAnnotationId: id }),
  undo: () =>
    set((state) => {
      const previous = state.history.at(-1);
      if (!previous) return {};
      return {
        annotations: previous.annotations,
        pages: previous.pages,
        history: state.history.slice(0, -1),
        future: [snapshot(state), ...state.future]
      };
    }),
  redo: () =>
    set((state) => {
      const next = state.future[0];
      if (!next) return {};
      return {
        annotations: next.annotations,
        pages: next.pages,
        history: [...state.history, snapshot(state)],
        future: state.future.slice(1)
      };
    }),
  reset: () =>
    set({
      file: null,
      fileBuffer: null,
      selectedTool: "select",
      selectedAnnotationId: null,
      zoom: 1,
      annotations: [],
      pages: [],
      history: [],
      future: []
    })
}));
