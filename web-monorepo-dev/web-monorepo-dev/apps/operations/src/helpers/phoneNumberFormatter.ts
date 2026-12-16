export function formatPhoneNumber(phoneNumber: string) {
  const numberOnly = phoneNumber.replace(/\D/g, "");
  let formattedNumber = "";

  if (numberOnly.length > 0) {
    formattedNumber = `(${numberOnly.slice(0, 3)}`;
  }

  if (numberOnly.length > 3) {
    formattedNumber += `) ${numberOnly.slice(3, 6)}`;
  }

  if (numberOnly.length > 6) {
    formattedNumber += `-${numberOnly.slice(6, 10)}`;
  }

  return formattedNumber;
}

export function removePhoneNumberFormat(phoneNumber: string) {
  const numberOnly = phoneNumber.replace(/\D/g, "");

  return numberOnly.slice(0, 10);
}
