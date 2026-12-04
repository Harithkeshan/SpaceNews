import {
  MIN_WORDS,
  countWords,
  dropLeadDuplicate,
  extractStory,
  htmlToBlocks,
  isBoilerplate,
  readingMinutes,
  type StoryBlock,
} from '../src/features/articles/fullText';

const SENTENCE =
  'The mission team confirmed that the spacecraft finished its manoeuvre and every instrument is healthy. ';
const paragraph = (n: number) => `<p>${SENTENCE.repeat(n)}</p>`;

// A made-up page shaped like a news site: menu, article, ad, footer, scripts.
const page = (article: string, head = '') => `<!DOCTYPE html>
<html><head><title>Example News</title>${head}
<script>window.tracking = true;</script><style>.x{color:red}</style></head>
<body>
  <header><nav><a href="/">Home</a> <a href="/news">News</a> Subscribe to our newsletter</nav></header>
  <main>
    <article>
      ${article}
    </article>
    <aside><h3>Related</h3><p>You may also like a story about something else entirely.</p></aside>
  </main>
  <footer><p>© 2026 Example News. All rights reserved.</p></footer>
</body></html>`;

const longArticle = `
  <h1>Probe completes Earth flyby</h1>
  ${paragraph(4)}
  <h2>What happens next</h2>
  ${paragraph(4)}
  <blockquote>We are delighted with the result, said the project manager.</blockquote>
  <ul><li>First instrument check passed</li><li>Second instrument check passed</li></ul>
  ${paragraph(4)}`;

describe('extractStory', () => {
  it('keeps the article text and leaves out the menu, ad block and footer', () => {
    const story = extractStory(page(longArticle));
    expect(story).not.toBeNull();
    const all = story!.blocks.map(b => b.text).join(' ');
    expect(all).toContain('The mission team confirmed');
    expect(all).not.toContain('Subscribe to our newsletter');
    expect(all).not.toContain('All rights reserved');
    expect(all).not.toContain('You may also like');
    expect(all).not.toContain('window.tracking');
  });

  it('keeps headings, quotes and list items as their own kinds of block', () => {
    const kinds = new Set(extractStory(page(longArticle))!.blocks.map(b => b.kind));
    expect(kinds.has('heading')).toBe(true);
    expect(kinds.has('paragraph')).toBe(true);
    expect(kinds.has('quote')).toBe(true);
    expect(kinds.has('bullet')).toBe(true);
  });

  it('counts the words of the story', () => {
    const story = extractStory(page(longArticle))!;
    expect(story.words).toBeGreaterThan(MIN_WORDS);
    expect(story.words).toBe(story.blocks.reduce((n, b) => n + countWords(b.text), 0));
  });

  it('reads the author from the page when it names one', () => {
    const story = extractStory(
      page(longArticle, '<meta name="author" content="Jane Doe">'),
    );
    expect(story?.byline).toBe('Jane Doe');
  });

  it('decodes HTML entities and tidies spaces and line breaks', () => {
    const body = `<h1>Title</h1>${paragraph(6)}<p>Rockets &amp; satellites\n\n   don&rsquo;t   wait. ${SENTENCE.repeat(4)}</p>`;
    const text = extractStory(page(body))!.blocks.map(b => b.text).join('|');
    expect(text).toContain('Rockets & satellites don’t wait.');
  });

  it('gives null for a page with too little article text', () => {
    expect(extractStory(page(`<h1>Short</h1>${paragraph(2)}`))).toBeNull();
  });

  it('gives null for a bot-check page instead of showing it as a story', () => {
    const botCheck = `<html><head><title>One moment, please...</title></head><body>
      <div><p>Please wait while your request is being verified...</p></div></body></html>`;
    expect(extractStory(botCheck)).toBeNull();
  });

  it('gives null for text that is not a page at all', () => {
    expect(extractStory('')).toBeNull();
    expect(extractStory('just some words')).toBeNull();
  });
});

describe('htmlToBlocks', () => {
  it('skips images, figures and scripts but keeps the text around them', () => {
    const blocks = htmlToBlocks(
      '<div><p>Before</p><figure><img src="a.jpg"><figcaption>A caption</figcaption></figure>' +
        '<script>alert(1)</script><p>After</p></div>',
    );
    expect(blocks.map(b => b.text)).toEqual(['Before', 'After']);
  });

  it('finds paragraphs inside nested sections', () => {
    const blocks = htmlToBlocks('<section><div><div><p>Deep paragraph</p></div></div></section>');
    expect(blocks).toEqual([{kind: 'paragraph', text: 'Deep paragraph'}]);
  });

  it('turns each list item into a bullet', () => {
    const blocks = htmlToBlocks('<ol><li>One</li><li>Two</li></ol>');
    expect(blocks).toEqual([
      {kind: 'bullet', text: 'One'},
      {kind: 'bullet', text: 'Two'},
    ]);
  });

  it('drops empty paragraphs and short leftover lines like "Advertisement"', () => {
    const blocks = htmlToBlocks('<p>  </p><p>Advertisement</p><p>Real text here.</p>');
    expect(blocks.map(b => b.text)).toEqual(['Real text here.']);
  });
});

describe('isBoilerplate', () => {
  it('flags short ad and sharing lines only', () => {
    expect(isBoilerplate('Advertisement')).toBe(true);
    expect(isBoilerplate('Share this story')).toBe(true);
    expect(isBoilerplate('Subscribe')).toBe(true);
    expect(isBoilerplate('Share prices of space companies rose sharply after the launch announcement today.')).toBe(false);
    expect(isBoilerplate('The rocket lifted off')).toBe(false);
  });
});

describe('dropLeadDuplicate', () => {
  const blocks: StoryBlock[] = [
    {kind: 'paragraph', text: 'A low-pressure system intensified over record-warm coastal waters and delivered extreme rainfall.'},
    {kind: 'paragraph', text: 'Forecasters expect more rain tomorrow.'},
  ];

  it('removes the first paragraph when it repeats the summary', () => {
    const summary = 'A low-pressure system intensified over record-warm coastal waters and delivered extreme rainfall to coastal regions.';
    expect(dropLeadDuplicate(blocks, summary)).toEqual([blocks[1]]);
  });

  it('keeps everything when the first paragraph is different', () => {
    expect(dropLeadDuplicate(blocks, 'A completely different summary about a rocket launch.')).toEqual(blocks);
  });

  it('keeps everything when the summary is empty or very short', () => {
    expect(dropLeadDuplicate(blocks, '')).toEqual(blocks);
    expect(dropLeadDuplicate(blocks, 'Short')).toEqual(blocks);
  });

  it('finds the repeated paragraph even when a heading comes first', () => {
    const summary = 'A low-pressure system intensified over record-warm coastal waters and delivered extreme rainfall to coastal regions.';
    const withHeading: StoryBlock[] = [
      {kind: 'heading', text: 'Storm soaks the coast'},
      blocks[0],
      blocks[1],
    ];
    expect(dropLeadDuplicate(withHeading, summary)).toEqual([withHeading[0], blocks[1]]);
  });

  it('only removes one paragraph and only near the start', () => {
    const far: StoryBlock[] = [
      {kind: 'heading', text: 'One'},
      {kind: 'heading', text: 'Two'},
      {kind: 'heading', text: 'Three'},
      blocks[0],
    ];
    expect(dropLeadDuplicate(far, blocks[0].text)).toEqual(far);
  });

  it('keeps a first block that is a heading', () => {
    const withHeading: StoryBlock[] = [{kind: 'heading', text: blocks[0].text}, blocks[1]];
    expect(dropLeadDuplicate(withHeading, blocks[0].text)).toEqual(withHeading);
  });
});

describe('reading time and word count', () => {
  it('counts words ignoring extra spaces', () => {
    expect(countWords('  one   two\nthree ')).toBe(3);
    expect(countWords('')).toBe(0);
  });

  it('rounds to whole minutes at about 200 words a minute, never below 1', () => {
    expect(readingMinutes(50)).toBe(1);
    expect(readingMinutes(450)).toBe(2);
    expect(readingMinutes(1000)).toBe(5);
  });
});
