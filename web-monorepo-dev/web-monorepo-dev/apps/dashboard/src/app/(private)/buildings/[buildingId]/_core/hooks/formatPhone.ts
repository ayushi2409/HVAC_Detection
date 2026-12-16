export const formatPhone = (phone?: string) => {
  if (!phone) {
    return "";
  }

  const phoneToFormat = phone;
  const areaCode = phoneToFormat.slice(0, 3);
  const middlePart = phoneToFormat.slice(3, 6);
  const lastPart = phoneToFormat.slice(6);

  return `(${areaCode}) ${middlePart}-${lastPart}`;
};
