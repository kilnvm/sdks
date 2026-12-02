export type KilnThemePreset = "dark" | "light" | "midnight" | "emerald" | "auto";

export interface KilnThemeOverrides {
  accent?: string;
  bg?: string;
  surface?: string;
  fg?: string;
  border?: string;
}

export interface KilnEmbedUrlOptions extends KilnThemeOverrides {
  project?: string;
  host?: string;
  theme?: KilnThemePreset;
  cmd?: string;
  autoboot?: boolean;
  path?: string;
  origin?: string;
  files?: Record<string, string>;
}

export interface KilnMountOptions extends KilnThemeOverrides {
  id?: string;
  project?: string;
  host?: string;
  theme?: KilnThemePreset;
  cmd?: string;
  fallbackCmd?: string;
  autoboot?: boolean;
  height?: number;
  files?: Record<string, string>;
}

export interface KilnVMEmbedGlobal {
  mountAll(): void;
  runCommand(cmd: string, target?: string): boolean;
  reconnect(target?: string): boolean;
  setTheme(theme: KilnThemePreset | string, overrides?: KilnThemeOverrides, target?: string): boolean;
  getSessionAuth(target?: string): { sessionId: string; wsToken: string; live: boolean };
  setFallbackCommand(cmd: string, target?: string): boolean;
}

export function buildKilnEmbedUrl(options?: KilnEmbedUrlOptions): string;
export function buildKilnMountAttributes(options?: KilnMountOptions): Record<string, string>;
export function loadKilnEmbedScript(options?: { host?: string }): Promise<KilnVMEmbedGlobal | null>;
export function mountKilnSandbox(
  target: Element | string,
  options?: KilnMountOptions
): Promise<KilnVMEmbedGlobal | null>;
export function runKilnCommand(cmd: string, target?: string): boolean;
export function reconnectKilnSandbox(target?: string): boolean;
export function setKilnTheme(
  theme: KilnThemePreset | string,
  overrides?: KilnThemeOverrides,
  target?: string
): boolean;
