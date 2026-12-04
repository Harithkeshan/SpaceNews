import {parseHTML} from 'linkedom';
import {Readability} from '@mozilla/readability';

// Turns a story's web page into plain reading blocks, like a browser's
// "reader mode". Nothing is stored: the text only lives while it is on screen.

export type StoryBlock = {
  kind: 'heading' | 'paragraph' | 'quote' | 'bullet';
  text: string;
};

export type FullStory = {
  title: string;
  byline: string | null;
  blocks: StoryBlock[];
  words: number;
};

// Pages with less article text than this are treated as "not an article"
// (a login wall, a bot check, a gallery...).
export const MIN_WORDS = 120;
// A safety limit for very long pages.
const MAX_BLOCKS = 200;

const tidy = (text: string): string => text.replace(/\s+/g, ' ').trim();

export const countWords = (text: string): number => {
  const clean = tidy(text);
  return clean ? clean.split(' ').length : 0;
};

// "About 3 min read" for the given number of words (about 200 words a minute).
export const readingMinutes = (words: number): number =>
  Math.max(1, Math.round(words / 200));

// Short leftover lines such as "Advertisement" or "Share this story".
const BOILERPLATE =
  /^(advertisement|sponsored|share( this)?( story| article)?|subscribe|sign up|read more|related( stories| articles)?|follow us|newsletter|photo credit|image credit)\b/i;

export const isBoilerplate = (text: string): boolean =>
  text.length < 60 && BOILERPLATE.test(text);

const SKIP_TAGS = new Set([
  'script',
  'style',
  'noscript',
  'iframe',
  'figure',
  'img',
  'picture',
  'video',
  'audio',
  'svg',
  'button',
  'form',
  'nav',
  'aside',
  'footer',
]);

type Node = {
  tagName: string;
  textContent: string | null;
  children: ArrayLike<Node>;
};

// Walks cleaned article HTML and keeps headings, paragraphs, quotes and list items.
export function htmlToBlocks(html: string): StoryBlock[] {
  const {document} = parseHTML(
    `<!DOCTYPE html><html><body>${html}</body></html>`,
  );
  const blocks: StoryBlock[] = [];

  const add = (kind: StoryBlock['kind'], raw: string | null) => {
    const text = tidy(raw ?? '');
    if (text && !isBoilerplate(text) && blocks.length < MAX_BLOCKS) {
      blocks.push({kind, text});
    }
  };

  const walk = (parent: Node) => {
    Array.from(parent.children).forEach(child => {
      const tag = child.tagName.toLowerCase();
      if (SKIP_TAGS.has(tag)) {
        return;
      }
      if (/^h[1-6]$/.test(tag)) {
        add('heading', child.textContent);
      } else if (tag === 'p' || tag === 'pre') {
        add('paragraph', child.textContent);
      } else if (tag === 'blockquote') {
        add('quote', child.textContent);
      } else if (tag === 'ul' || tag === 'ol') {
        Array.from(child.children).forEach(item => add('bullet', item.textContent));
      } else {
        walk(child);
      }
    });
  };

  walk(document.body as unknown as Node);
  return blocks;
}

// Bot-check pages ("One moment, please...") look like tiny articles.
function looksLikeBotPage(title: string, blocks: StoryBlock[]): boolean {
  const sample = `${title} ${blocks.slice(0, 2).map(b => b.text).join(' ')}`;
  return /verifying|verify you are|just a moment|one moment, please|captcha|are you a robot|enable javascript/i.test(
    sample,
  );
}

// Returns the readable story, or null when the page has no real article text.
export function extractStory(html: string): FullStory | null {
  const {document} = parseHTML(html);
  let article: ReturnType<Readability['parse']> = null;
  try {
    article = new Readability(document as unknown as Document).parse();
  } catch {
    return null;
  }
  if (!article?.content) {
    return null;
  }
  const blocks = htmlToBlocks(article.content);
  const words = blocks.reduce((total, b) => total + countWords(b.text), 0);
  const title = tidy(article.title ?? '');
  if (words < MIN_WORDS || looksLikeBotPage(title, blocks)) {
    return null;
  }
  return {
    title,
    byline: article.byline ? tidy(article.byline) : null,
    blocks,
    words,
  };
}

const normalise = (text: string): string =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Many stories start with the same sentences as the API summary, which the
// page already shows. Drop that first paragraph so it is not read twice. A
// heading or dateline may come first, so the first few blocks are checked.
export function dropLeadDuplicate(
  blocks: StoryBlock[],
  summary: string,
): StoryBlock[] {
  const lead = normalise(summary).slice(0, 80);
  if (lead.length < 20) {
    return blocks;
  }
  const index = blocks.slice(0, 3).findIndex(b => b.kind === 'paragraph');
  if (index === -1) {
    return blocks;
  }
  const start = normalise(blocks[index].text);
  const overlap = start.startsWith(lead) || lead.startsWith(start.slice(0, 80));
  return overlap ? blocks.filter((_, i) => i !== index) : blocks;
}
