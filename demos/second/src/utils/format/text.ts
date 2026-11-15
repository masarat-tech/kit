import type { FormatBaseOptions } from './shared';

export interface TruncateOptions {
  /** Between the start and the end. Default `...`. */
  separator?: string;
}

/** Keeps the start and the end of an id or address: `0x12...abcd`. */
export function truncate(
  text: string | null | undefined,
  startLength: number = 4,
  endLength: number = 4,
  options: TruncateOptions = {}
): string {
  if (!text) return '';
  if (text.length <= startLength + endLength) return text;

  const { separator = '...' } = options;
  const end = endLength > 0 ? text.slice(-endLength) : '';
  return `${text.slice(0, startLength)}${separator}${end}`;
}

export interface EllipsizeOptions {
  /** Default `…`. */
  ellipsis?: string;
  /** Cut at the last space instead of in the middle of a word. */
  wordBoundary?: boolean;
}

/** Keeps the start of a long text and ends it with an ellipsis. */
export function ellipsize(
  text: string | null | undefined,
  maxLength: number,
  options: EllipsizeOptions = {}
): string {
  if (!text) return '';
  if (text.length <= maxLength) return text;

  const { ellipsis = '…', wordBoundary = false } = options;
  let cut = text.slice(0, Math.max(0, maxLength - ellipsis.length));
  if (wordBoundary && cut.includes(' ')) cut = cut.slice(0, cut.lastIndexOf(' '));
  return `${cut.trimEnd()}${ellipsis}`;
}

const titleCase = (words: string) =>
  words
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

/** `detailedView` becomes `Detailed View`. */
export function formatPascalCase(text: string | null | undefined, options: FormatBaseOptions = {}) {
  if (!text) return options.fallback ?? '';
  return titleCase(text.replace(/([a-z])([A-Z])/g, '$1 $2'));
}

/** `HELD_BY_ADMIN`, `heldByAdmin` or `held-by-admin` becomes `Held By Admin`. */
export function formatStatus(text: string | null | undefined, options: FormatBaseOptions = {}) {
  if (!text) return options.fallback ?? '';
  const spaced = text.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ');
  return titleCase(spaced.toLowerCase());
}
