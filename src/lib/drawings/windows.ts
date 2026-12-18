import type { ShotWindow } from "../shot-window"

export const windows = {
  hero: { phone: { x: 248, y: 330, w: 672, h: 570 } },
  answer: {
    phone: { x: 430, y: 190, w: 700, h: 590, fade: ["r"] },
    wide: { x: 424, y: 190, w: 840, h: 575, zoom: 0.9, fade: ["t"] },
  },
  investigation: {
    phone: { x: 918, y: 0, w: 522, h: 600, fade: ["b"] },
    wide: { x: 918, y: 0, w: 522, h: 600, zoom: 1.15, fade: ["b"] },
  },
  observation: {
    phone: { x: 918, y: 0, w: 522, h: 620, fade: ["b"] },
    wide: { x: 918, y: 0, w: 522, h: 620, zoom: 1.15, fade: ["b"] },
  },
  dashboard: {
    phone: { x: 60, y: 0, w: 700, h: 640, fade: ["r", "b"] },
    wide: { x: 703, y: 0, w: 737, h: 640, zoom: 1, fade: ["b"] },
  },
  logs: {
    phone: { x: 248, y: 0, w: 700, h: 640, fade: ["r", "b"] },
    wide: { x: 249, y: 0, w: 800, h: 640, zoom: 0.92, fade: ["r", "b"] },
  },
  agentRuns: {
    phone: { x: 248, y: 330, w: 680, h: 530, fade: ["r"] },
    wide: { x: 249, y: 300, w: 668, h: 560, zoom: 1.05, fade: ["t"] },
  },
  studioList: { phone: { x: 248, y: 0, w: 680, h: 440, fade: ["r"] } },
  modelPicker: {
    phone: { x: 800, y: 150, w: 640, h: 490, fade: ["l"] },
    wide: { x: 424, y: 120, w: 840, h: 505, zoom: 0.9, fade: ["t"] },
  },
  newAgent: {
    phone: { x: 248, y: 0, w: 680, h: 760, fade: ["r"] },
    wide: { x: 249, y: 0, w: 670, h: 745, zoom: 1 },
  },
  observerPage: {
    phone: { x: 248, y: 0, w: 680, h: 620, fade: ["r", "b"] },
    wide: { x: 249, y: 0, w: 800, h: 640, zoom: 0.92, fade: ["r", "b"] },
  },
  connect: {
    phone: { x: 918, y: 0, w: 522, h: 420, fade: ["b"] },
    wide: { x: 918, y: 0, w: 522, h: 300, zoom: 1.15 },
  },
  setup: {
    phone: { x: 248, y: 0, w: 700, h: 520, fade: ["r", "b"] },
    wide: { x: 249, y: 0, w: 800, h: 470, zoom: 0.92, fade: ["r"] },
  },
} satisfies Record<string, ShotWindow>

export const drawingHeights = {
  hero: 900,
  answer: 780,
  investigation: 900,
  observation: 760,
  dashboard: 820,
  logs: 860,
  agentRuns: 860,
  studioList: 760,
  modelPicker: 640,
  newAgent: 760,
  observerPage: 680,
  connect: 760,
  setup: 680,
} satisfies Record<keyof typeof windows, number>
