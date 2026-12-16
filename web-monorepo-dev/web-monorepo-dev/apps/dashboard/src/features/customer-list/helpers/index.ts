export const formatPhoneNumber = (phoneNumber?: string) => {
  if (!phoneNumber) {
    return "";
  }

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
};

export const deleteFormatNumber = (phoneNumber: string) => {
  const numberOnly = phoneNumber.replace(/\D/g, "");

  return numberOnly;
};
