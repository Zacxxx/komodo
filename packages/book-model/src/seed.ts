import type { ActivityItem, BookProject } from "./types";

const opening = `# The Atlas of Small Things

There is a scale at which the world becomes intimate again. Not the scale of nations, markets, or weather systems, but that of a cup cooling beside an open window, a handwritten direction, the polished edge of a stair.

> Attention is a form of cartography. What we notice becomes a place we can return to.

This book is an atlas of those places. It is arranged neither by latitude nor by chronology, but by the kinds of attention they ask from us.

## A note on looking

To look closely is not to withdraw from the world. It is to meet the world before it has been compressed into a category. The method is simple: stop, name what is actually present, and resist the urge to explain it too quickly.

The entries that follow begin with ordinary objects. Each one opens into material history, memory, and use. Together they propose that the small is not the opposite of the significant. It is where significance becomes legible.
`;

const lightChapter = `# Borrowed Light

Morning light enters the room without ownership. It touches the table, the spine of a book, and the dust suspended above the floor. For eleven minutes the wall becomes pale violet. Then the angle changes and the color is gone.

## Windows as instruments

A window measures more than weather. Its proportions edit the sky. Its glass records fingerprints, rain, and the gradual settling of the city. Deep reveals make a hard sun soft. Thin frames turn the exterior into a picture.

::: figure
src: /images/window-study.jpg
caption: Light study, 08:42, early spring.
layout: wide
:::

The architect calls this daylighting. The painter calls it value. The person reading at the table simply moves their chair.

## The violet interval

Color is relational. The lavender on the wall exists because warm paper, dark timber, and a cool sky meet for a moment. Change any one of them and the violet disappears.

This is why a room can never be described by a color chart alone. Its palette is an event.
`;

const objectsChapter = `# Objects That Remember

Some objects improve when they cease to look new. A brass handle receives the shape of thousands of hands. A wooden desk darkens where wrists rest. The change is not damage. It is accumulated use made visible.

## Patina and proof

Industrial production aims for identical beginnings. Time gives each object a different continuation. Scratches form a record without dates. Repairs add punctuation.

> A durable object does not resist time. It learns how to show it.

We preserve the things that can carry evidence of us without becoming exhausted by it: cloth, timber, leather, paper, certain metals. Their surfaces are slow archives.
`;

export const books: BookProject[] = [
  {
    id: "atlas-small-things",
    slug: "the-atlas-of-small-things",
    title: "The Atlas of Small Things",
    subtitle: "Notes on attention, objects, and place",
    author: "Mara Venn",
    description: "An illustrated essay collection about the overlooked textures of daily life.",
    status: "draft",
    updatedAt: "12 minutes ago",
    cover: { tone: "lavender", motif: "orbit" },
    chapters: [
      {
        id: "opening",
        title: "Opening note",
        kind: "frontmatter",
        master: "frontmatter",
        content: opening,
        wordCount: 156,
      },
      {
        id: "borrowed-light",
        title: "Borrowed Light",
        kind: "chapter",
        master: "chapter-opener",
        content: lightChapter,
        wordCount: 185,
      },
      {
        id: "objects-remember",
        title: "Objects That Remember",
        kind: "chapter",
        master: "chapter-opener",
        content: objectsChapter,
        wordCount: 112,
      },
      {
        id: "walking-lines",
        title: "Walking Lines",
        kind: "chapter",
        master: "body",
        content: "# Walking Lines\n\nA path is an argument made by repetition.\n",
        wordCount: 9,
      },
      {
        id: "quiet-machines",
        title: "Quiet Machines",
        kind: "chapter",
        master: "body",
        content: "# Quiet Machines\n\nThe tools closest to us almost disappear in use.\n",
        wordCount: 10,
      },
    ],
    design: {
      accent: "#8067a8",
      paper: "#f7f1e7",
      ink: "#28252d",
      displayFont: "serif",
      bodySize: 11,
      lineHeight: 1.62,
      pageMargin: 56,
      paragraphGap: 14,
      titleScale: 3.4,
    },
    stats: { words: 18432, pages: 86, issues: 3 },
  },
  {
    id: "systems-for-humans",
    slug: "systems-for-humans",
    title: "Systems for Humans",
    subtitle: "Designing organizations people can understand",
    author: "Elias North",
    description: "A practical field guide to legible operations and humane systems.",
    status: "review",
    updatedAt: "Yesterday",
    cover: { tone: "ink", motif: "grid" },
    chapters: [],
    design: {
      accent: "#9c8bc1",
      paper: "#f4eddf",
      ink: "#24212a",
      displayFont: "sans",
      bodySize: 10.5,
      lineHeight: 1.55,
      pageMargin: 52,
      paragraphGap: 12,
      titleScale: 3.1,
    },
    stats: { words: 42180, pages: 164, issues: 8 },
  },
  {
    id: "field-notes",
    slug: "field-notes-from-elsewhere",
    title: "Field Notes from Elsewhere",
    subtitle: "A visual travel notebook",
    author: "Nora Ito",
    description: "Photographs, fragments, maps, and observations from places in transit.",
    status: "published",
    updatedAt: "8 July",
    cover: { tone: "sage", motif: "type" },
    chapters: [],
    design: {
      accent: "#6f7c68",
      paper: "#f3efe5",
      ink: "#262922",
      displayFont: "serif",
      bodySize: 11,
      lineHeight: 1.58,
      pageMargin: 48,
      paragraphGap: 13,
      titleScale: 3.6,
    },
    stats: { words: 12404, pages: 112, issues: 0 },
  },
];

export const activity: ActivityItem[] = [
  {
    id: "a1",
    actor: "You",
    action: "Updated typography",
    detail: "Body leading 1.58 to 1.62",
    at: "12 min",
    tone: "lavender",
  },
  {
    id: "a2",
    actor: "Komodo",
    action: "Completed preflight",
    detail: "3 production notes found",
    at: "18 min",
    tone: "green",
  },
  {
    id: "a3",
    actor: "You",
    action: "Reordered chapters",
    detail: "Moved Quiet Machines to part II",
    at: "1 hr",
    tone: "neutral",
  },
];
