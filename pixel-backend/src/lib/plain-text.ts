// Models like to answer with markdown (**bold**, # headings, | tables |). The chat window shows
// plain text, so convert markdown into clean plain text on the server.
export function stripMarkdown(input: string): string {
  let t = input.replace(/\r\n/g, "\n");

  // code fences and inline code
  t = t.replace(/```[a-z]*\n?/gi, "").replace(/`([^`]*)`/g, "$1");
  // table rows: drop the separator line, turn "| a | b |" into "a · b"
  t = t.replace(/^[ \t]*\|?[ \t:|-]*-[ \t:|-]*\|?[ \t]*$/gm, "");
  t = t
    .split("\n")
    .map((line) => {
      if (!/^\s*\|.*\|\s*$/.test(line)) return line;
      return line.split("|").map((c) => c.trim()).filter(Boolean).join(" · ");
    })
    .join("\n");
  // headings
  t = t.replace(/^ {0,3}#{1,6}[ \t]+/gm, "");
  // bold / italic markers
  t = t.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/__([^_]+)__/g, "$1");
  t = t.replace(/(?<![*\w])\*(?!\s)([^*\n]+?)\*(?![*\w])/g, "$1");
  // "* item" bullets -> "- item"
  t = t.replace(/^(\s*)\*\s+/gm, "$1- ");
  // links [text](url) -> text (url)
  t = t.replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, "$1 ($2)");
  // tidy blank lines
  t = t.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n");
  return t.trim();
}
