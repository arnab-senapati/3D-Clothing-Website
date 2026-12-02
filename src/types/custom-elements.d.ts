import type { HTMLAttributes } from 'react';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'runway-section': HTMLAttributes<HTMLElement> & Record<string, unknown>;
    }
  }
}
