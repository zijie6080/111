/**
 * Tiny, dependency-free markdown → HTML for chat messages.
 * Escapes HTML first (XSS-safe), then applies a small, safe subset:
 * **bold**, *italic*, `code`, --- rules, > quotes, - / 1. lists, paragraphs.
 */
export function renderMarkdown(input: string): string {
  const esc = input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const lines = esc.split(/\r?\n/);
  const out: string[] = [];
  let listType: "ul" | "ol" | null = null;

  const closeList = () => {
    if (listType) {
      out.push(`</${listType}>`);
      listType = null;
    }
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line.trim() === "") {
      closeList();
      continue;
    }
    const ol = line.match(/^\s*\d+\.\s+(.*)$/);
    const ul = line.match(/^\s*[-*]\s+(.*)$/);
    if (ol) {
      if (listType !== "ol") {
        closeList();
        out.push('<ol class="ml-5 list-decimal space-y-1">');
        listType = "ol";
      }
      out.push(`<li>${inline(ol[1])}</li>`);
    } else if (ul) {
      if (listType !== "ul") {
        closeList();
        out.push('<ul class="ml-5 list-disc space-y-1">');
        listType = "ul";
      }
      out.push(`<li>${inline(ul[1])}</li>`);
    } else if (/^\s*&gt;\s?/.test(line)) {
      closeList();
      out.push(`<blockquote class="border-l-2 pl-3 italic opacity-90">${inline(line.replace(/^\s*&gt;\s?/, ""))}</blockquote>`);
    } else {
      closeList();
      out.push(`<p>${inline(line)}</p>`);
    }
  }
  closeList();
  return out.join("");
}

function inline(s: string): string {
  return s
    .replace(/`([^`]+)`/g, '<code class="rounded bg-black/10 px-1 py-0.5 text-[.9em]">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
}
