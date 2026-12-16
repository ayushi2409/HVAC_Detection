export function shouldRenderValue(value: number | undefined) {
  if (value === undefined || value === null) return false;

  return true;
}

/*
Unit	                        Round to	    Example
----------------------------------------------------------
Airflow (CFM)	                Ones	            425
Temperature (°F, °C,°FWB, °CWB)	Ones            	72
Energy (kBtuh)	                Ones	            125
Power (kWatt)	                Hundredths      	12.13
Efficiency (EER, SEER)	        Tenths Place    	9.8
Efficiency (kW/Ton, COP)	    Hundredths      	1.75
Superheat	                    Ones            	25
Subcool	                        Ones            	25
Liquid Pressure (psig)	        Ones            	125
Suction Pressure (psig)     	Ones            	125
Relative Humidity (%)	        Ones            	67
BTU % (%)	                    Ones             	55
Voltage (v)                 	Ones            	125
Current (amps)	                Hundredths      	35.75
*/

const unitsOfHundredths = ["kwatt", "kw/ton", "cop", "amps"];
const unitsOfTenths = ["eer", "seer"];

export function signifyDigit(digit: number, unit = "") {
  if (typeof digit !== "number" && typeof Number(digit) !== "number") {
    return digit;
  }

  let significant = 0;

  const lowercasedUnit = unit.toLowerCase();

  // significancy based on units
  if (unitsOfTenths.includes(lowercasedUnit)) {
    significant = 1;
  } else if (unitsOfHundredths.includes(lowercasedUnit)) {
    significant = 2;
  }

  // fixed-point notation for the specific significant
  const signifiedString = Number(digit).toFixed(significant);

  // comma specified precision
  const signifiedDigit = Number(signifiedString).toLocaleString("en-US", {
    maximumFractionDigits: significant,
  });

  return signifiedDigit;
}

// Custom trapezium shape function for the pressure range
interface ShapeParams {
  path: {
    clear: () => void;
    moveTo: (x: number, y: number) => void;
    lineTo: (x: number, y: number) => void;
    arc: (
      x: number,
      y: number,
      radius: number,
      startAngle: number,
      endAngle: number,
    ) => void;
    closePath: () => void;
  };
  x: number;
  y: number;
  size: number;
}

export function createTrapeziumRangeShape({
  path,
  x: xx,
  y: yy,
  size,
}: ShapeParams) {
  // Create a trapezium that visually represents the pressure range
  const width = size; // Make it wider to represent a range
  const x = xx;
  const y = yy;
  const height = size * 1; // Make it taller
  const topWidth = width * 0.5; // wider top
  const bottomWidth = width * 0.4; // narrow bottom

  // Rotation angle in radians (90 degrees total)
  const rotationAngle = Math.PI / 2; // 90 degrees
  const cos = Math.cos(rotationAngle);
  const sin = Math.sin(rotationAngle);

  // Helper function to rotate a point around the center
  const rotatePoint = (px: number, py: number) => {
    const relativeX = px - x;
    const relativeY = py - y;

    return {
      x: x + (relativeX * cos - relativeY * sin),
      y: y + size / 6 + (relativeX * sin + relativeY * cos),
    };
  };

  path.clear();

  // Define trapezium points before rotation
  const topLeft = rotatePoint(x - topWidth / 2, y - height / 2);
  const topRight = rotatePoint(x + topWidth / 2, y - height / 2);
  const bottomRight = rotatePoint(x + bottomWidth / 2, y + height / 2);
  const bottomLeft = rotatePoint(x - bottomWidth / 2, y + height / 2);

  // Draw rotated trapezium shape
  path.moveTo(topLeft.x, topLeft.y);
  path.lineTo(topRight.x, topRight.y);
  path.lineTo(bottomRight.x, bottomRight.y);
  path.lineTo(bottomLeft.x, bottomLeft.y);
  path.closePath();
}
