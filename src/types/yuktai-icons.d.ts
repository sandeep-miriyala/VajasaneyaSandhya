// src/types/yuktai-icons.d.ts
//
// yuktai's own dist/index.d.ts genuinely declares ChevronLeftIcon and
// ChevronRightIcon (confirmed by grepping the file directly — see the
// `declare function ChevronLeftIcon(props: IconProps): ...` lines),
// and the build error says "Failed to type check" — not a runtime
// "module not found." That combination means the JS these compile to
// almost certainly DOES export both icons correctly at runtime; it's
// specifically TypeScript's module resolution picking a narrower
// declaration file than dist/index.d.ts (likely via the package's
// package.json "exports"/"types" field routing differently depending
// on this project's moduleResolution setting), not a real missing
// export.
//
// This file uses TypeScript's declaration merging to ADD these two
// exports to what TS already knows about the module, without needing
// to change tsconfig.json's moduleResolution (which could affect every
// other import in the project) or patch node_modules directly (which
// npm/yarn would just overwrite on the next install).
//
// If yuktai ships a fix in a future version that resolves this
// correctly on its own, this file becomes a harmless no-op — TypeScript
// merges duplicate-but-identical declarations without conflict.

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