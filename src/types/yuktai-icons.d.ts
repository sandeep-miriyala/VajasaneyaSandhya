

declare module '@yuktishaalaa/yuktai' {
  import type { FC } from 'react';

  interface YuktaiIconProps {
    size?: number;
    color?: string;
    strokeWidth?: number;
    label?: string;
  }

  export const ChevronLeftIcon: FC<YuktaiIconProps>;
  export const ChevronRightIcon: FC<YuktaiIconProps>;
}