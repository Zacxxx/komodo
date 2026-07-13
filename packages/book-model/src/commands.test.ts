import assert from "node:assert/strict";
import test from "node:test";
import { applyCommand, countWords, slugify } from "./commands";
import { books } from "./seed";

test("content commands replace one chapter without mutating the source", () => {
  const source = books[0];
  const updated = applyCommand(source, {
    type: "chapter.content.replace",
    chapterId: "opening",
    content: "# New\n\nTwo words.",
  });
  assert.notEqual(updated, source);
  assert.equal(updated.chapters[0].wordCount, 3);
  assert.match(updated.chapters[0].content, /Two words/);
  assert.doesNotMatch(source.chapters[0].content, /Two words/);
});

test("design token commands preserve all other tokens", () => {
  const updated = applyCommand(books[0], {
    type: "design.token.set",
    token: "bodySize",
    value: 12,
  });
  assert.equal(updated.design.bodySize, 12);
  assert.equal(updated.design.paper, books[0].design.paper);
});

test("utilities count unicode words and create portable slugs", () => {
  assert.equal(countWords("Écrire, c'est choisir."), 3);
  assert.equal(slugify("Écrire & Publier"), "ecrire-publier");
});
