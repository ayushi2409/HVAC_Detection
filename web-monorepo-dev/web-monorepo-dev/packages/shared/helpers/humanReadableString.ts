const keywordsToMutate: Record<string, string> = {
  scheduleWithNextPM: "Schedule with next PM",
  equipmentInfoValue: "Equipment Info",
  SumOf: "plus",
  SubtractOf: "minus",
  MultiplyOf: "multiply by",
  DivideOf: "divided by",
  equalTo: "is equal to",
  notEqualTo: "is not equal to",
  isBetween: "is between",
  isNotBetween: "is not between",
  isGreaterThan: "is greater than",
  isLessThan: "is less than",
  isGreaterThanOrEqualTo: "is greater or equal to",
  isLessThanOrEqualTo: "is less or equal to",
  Each: "in each of the last",
  Last: "in the last",
  StandardTXV: "Standard TXV",
  EXV: "EXV",
  SEER68: "6-8 SEER",
  SEER1012: "10-12 SEER",
  SEER1316: "13-16 SEER",
  SEER1822: "18-22 SEER",
} as const;

export function makeHumanReadableString(label: string | boolean) {
  if (typeof label === "boolean") {
    return label ? "Yes" : "No";
  }

  if (keywordsToMutate[label]) {
    return keywordsToMutate[label];
  }

  const words = label.split(/(?=[A-Z])/);

  const capitalizedWords = words.map((word) => {
    return word.charAt(0).toUpperCase() + word.slice(1);
  });

  return capitalizedWords.join(" ");
}
