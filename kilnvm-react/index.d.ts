import type { CSSProperties, MouseEventHandler, ReactElement, ReactNode } from "react";

export type KilnThemePreset = "dark" | "light" | "midnight" | "emerald" | "auto";

export interface KilnSandboxProps {
  project?: string;
  id?: string;
  host?: string;
  theme?: KilnThemePreset;
  accent?: string;
  bg?: string;
  surface?: string;
  fg?: string;
  border?: string;
  cmd?: string;
  fallbackCmd?: string;
  height?: number;
  autoboot?: boolean;
  files?: Record<string, string>;
  className?: string;
  style?: CSSProperties;
}

export interface KilnRunButtonProps {
  command: string;
  target?: string;
  type?: "button" | "submit" | "reset";
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  onClick?: MouseEventHandler<HTMLButtonElement>;
}

export function KilnSandbox(props: KilnSandboxProps): ReactElement;
export function KilnRunButton(props: KilnRunButtonProps): ReactElement;
