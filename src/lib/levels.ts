export const LEVEL_TITLES: Record<number, string> = {
  1: "జ్ఞాన అన్వేషి",
  2: "సంస్కార సాధకుడు",
  3: "వేద మార్గి",
  4: "ఉపాసకుడు",
  5: "యాజ్ఞవల్క్య శిష్యుడు",
};

export function getLevel(score: number, total: number) {
  const percent = (score / total) * 100;
  if (percent < 40) return 1;
  if (percent < 55) return 2;
  if (percent < 70) return 3;
  if (percent < 85) return 4;
  return 5;
}
