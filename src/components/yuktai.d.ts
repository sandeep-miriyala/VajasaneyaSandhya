declare module "@yuktishaalaa/yuktai" {
  import { ReactNode } from "react";

 interface YuktAIWrapperProps {
    position?: "left" | "right";
    children: ReactNode;
    config?: Partial<A11yConfig>;
    showRag?: boolean;
    showAgent?: boolean;
}

  export function YuktAIWrapper(props: YuktAIWrapperProps): JSX.Element;
  export default YuktAIWrapper;

  export interface A11yConfig {
    enabled: boolean;
    highContrast?: boolean;
    reduceMotion?: boolean;
    autoFix?: boolean;
    fontSizeMultiplier?: number;
    showPreferencePanel?: boolean;
    showAuditBadge?: boolean;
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