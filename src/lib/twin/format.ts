export type Segment =
  | { type: "text"; text: string }
  | { type: "bold"; text: string }
  | { type: "link"; text: string; href: string };

const BOLD_PATTERN = /\*\*(.+?)\*\*/g;
const LINK_PATTERN = /(https?:\/\/[^\s<>()]+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;
const TRAILING_PUNCTUATION = /[.,;:!?]+$/;

function splitLinks(text: string): Segment[] {
  const segments: Segment[] = [];
  text.split(LINK_PATTERN).forEach((part, index) => {
    if (index % 2 === 0) {
      if (part) segments.push({ type: "text", text: part });
      return;
    }
    const trailing = part.match(TRAILING_PUNCTUATION)?.[0] ?? "";
    const link = trailing ? part.slice(0, -trailing.length) : part;
    const href = link.startsWith("http") ? link : `mailto:${link}`;
    segments.push({ type: "link", text: link, href });
    if (trailing) segments.push({ type: "text", text: trailing });
  });
  return segments;
}

export function formatAnswer(text: string): Segment[] {
  return text.split(BOLD_PATTERN).flatMap((part, index): Segment[] => {
    if (index % 2 === 1) return [{ type: "bold", text: part }];
    return splitLinks(part);
  });
}
