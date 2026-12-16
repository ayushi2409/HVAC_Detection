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
