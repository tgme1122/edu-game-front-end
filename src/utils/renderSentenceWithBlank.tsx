
/**
 * Sentence format: "If it rains, we ____ at home."
 * We render the ____ as a styled blank.
 */
export function renderSentenceWithBlank(sentence: string) {
  const marker = "____";
  const idx = sentence.indexOf(marker);

  // fallback: marker bo'lmasa oddiy chiqaramiz
  if (idx === -1) return <>{sentence}</>;

  const before = sentence.slice(0, idx);
  const after = sentence.slice(idx + marker.length);

  return (
    <>
      {before}
      <span className="gr-blank" aria-label="blank" />
      {after}
    </>
  );
}