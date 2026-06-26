export type ContentSection = {
  title: string;
  body: string;
};

export function buildContentSections(
  record: Record<string, string>,
  prefix: string,
  count: number,
): ContentSection[] {
  return Array.from({ length: count }, (_, index) => {
    const n = index + 1;
    return {
      title: record[`${prefix}${n}Title`] ?? "",
      body: record[`${prefix}${n}Body`] ?? "",
    };
  }).filter((section) => section.title && section.body);
}
