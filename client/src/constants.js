export const CATEGORIES = [
  { value: "Rights", label: "Women's Rights" },
  { value: "Scheme", label: "Government Schemes" },
  { value: "Helpline", label: "Helplines" },
  { value: "Organization", label: "Support Organizations" },
];

export const categoryLabel = (value) =>
  CATEGORIES.find((c) => c.value === value)?.label || value;