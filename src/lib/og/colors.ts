import type { Tokens } from "../tokens";

export type CardColors = {
  bg: string;
  canvas: string;
  fg: string;
  mfg: string;
  brand: string;
  border: string;
  markUpper: string;
  markMiddle: string;
  markBase: string;
};

const tokenNames: Record<keyof CardColors, string> = {
  bg: "--chrome",
  canvas: "--canvas",
  fg: "--foreground",
  mfg: "--muted-foreground",
  brand: "--on-primary-container",
  border: "--border",
  markUpper: "--mark-upper",
  markMiddle: "--mark-middle",
  markBase: "--mark-base",
};

export function cardColors(theme: Tokens): CardColors {
  const colors = {} as CardColors;
  for (const key of Object.keys(tokenNames) as (keyof CardColors)[]) {
    const name = tokenNames[key];
    const value = theme[name];
    if (value === undefined)
      throw new Error(`tokens.css: ${name} missing for the social card`);
    colors[key] = value;
  }
  return colors;
}
