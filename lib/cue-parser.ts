export type Cue = {
  text: string;
  start: string;
  end: string;
  startSeconds: number;
  endSeconds: number;
};
const timestamp = "(?:[0-9]{2,}:)?[0-5][0-9]:[0-5][0-9][.,][0-9]{3}";
const timing = new RegExp(
  `^(${timestamp})\\s+-->\\s+(${timestamp})(?:\\s+.*)?$`,
);
function seconds(s: string) {
  return s
    .replace(",", ".")
    .split(":")
    .reduce((n, part) => n * 60 + Number(part), 0);
}
export function parseCues(source: string): Cue[] {
  const cues: Cue[] = [];
  const blocks = source
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .trim()
    .split(/\n[\t ]*\n/);
  for (const block of blocks) {
    const lines = block.trim().split("\n");
    if (/^(WEBVTT|NOTE|STYLE|REGION)(?:\s|$)/.test(lines[0])) continue;
    const i = timing.test(lines[0].trim()) ? 0 : 1;
    const match = lines[i]?.trim().match(timing);
    if (!match) throw new Error("invalid-timing");
    const [, start, end] = match;
    const text = lines
      .slice(i + 1)
      .join("\n")
      .trim();
    const startSeconds = seconds(start),
      endSeconds = seconds(end);
    if (!text || endSeconds <= startSeconds) throw new Error("invalid-cue");
    cues.push({ text, start, end, startSeconds, endSeconds });
  }
  if (!cues.length) throw new Error("missing-cues");
  return cues;
}
