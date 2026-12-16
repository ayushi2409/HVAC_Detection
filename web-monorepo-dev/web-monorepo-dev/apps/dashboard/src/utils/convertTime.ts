export const convert24to12 = (time24: string): string => {
  if (!time24) return "";

  const [hours, minutes] = time24.split(":");
  const hourNum = parseInt(hours, 10);
  const period = hourNum >= 12 ? "PM" : "AM";
  const hour12 = hourNum % 12 || 12;

  return `${hour12}:${minutes} ${period}`;
};

export const convert12to24 = (time12: string): string => {
  if (!time12) return "";

  const [time, period] = time12.split(" ");
  const [hours, minutes] = time.split(":");
  let hourNum = parseInt(hours, 10);

  if (period === "PM" && hourNum !== 12) {
    hourNum += 12;
  } else if (period === "AM" && hourNum === 12) {
    hourNum = 0;
  }

  return `${hourNum.toString().padStart(2, "0")}:${minutes}`;
};
