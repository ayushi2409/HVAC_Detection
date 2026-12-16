export function formatPosition(longitude: number, latitude: number) {
  const latitudeDirection = latitude >= 0 ? "N" : "S";
  const longitudeDirection = longitude >= 0 ? "E" : "W";

  const formattedLatitude = `${latitude}°${latitudeDirection}`;
  const formattedLongitude = `${longitude}°${longitudeDirection}`;

  return `${formattedLatitude} ${formattedLongitude}`;
}
