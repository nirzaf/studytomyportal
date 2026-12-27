import type { DetailedHTMLProps, HTMLAttributes } from 'react';

type MathElement = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>;

/** React renders MathML, but its types do not list the elements yet. */
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      math: MathElement & { display?: 'block' | 'inline' };
      mrow: MathElement;
      mfrac: MathElement;
      mtext: MathElement;
    }
  }
}
