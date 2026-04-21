declare module "@yuktishaalaa/yuktai" {
  import { ReactNode } from "react";

  export interface YuktAIWrapperProps {
    children: ReactNode;
    position?: "left" | "right";
  }

  export function YuktAIWrapper(props: YuktAIWrapperProps): JSX.Element;
  export default YuktAIWrapper;

  export interface A11yConfig {
    enabled: boolean;
    highContrast?: boolean;
    reduceMotion?: boolean;
    autoFix?: boolean;
    fontSizeMultiplier?: number;
  }

  export interface A11yReport {
    fixed: number;
    scanned: number;
    renderTime: number;
  }

  export const wcagPlugin: {
    applyFixes(config: A11yConfig): A11yReport;
    scan(): A11yReport;
    startObserver(config: A11yConfig): void;
    stopObserver(): void;
    announce(msg: string): void;
  };

  export const YuktAI: {
    wcagPlugin: typeof wcagPlugin;
    fix(config?: Partial<A11yConfig>): A11yReport;
    scan(): A11yReport;
  };
}