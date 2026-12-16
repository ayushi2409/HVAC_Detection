import { SVGProps } from "react";

type WifiIconProps = SVGProps<SVGSVGElement> & {
  signalStrength: number;
};

export function WifiIcon({ signalStrength, ...props }: WifiIconProps) {
  const signalRanges = [
    {
      min: -Infinity,
      max: -80,
      colors: ["#D3D3D3", "#D3D3D3", "#D3D3D3", "#D3D3D3"],
    },
    {
      min: -80,
      max: -70,
      colors: ["#C02E1D", "#D3D3D3", "#D3D3D3", "#D3D3D3"],
    },
    {
      min: -70,
      max: -65,
      colors: ["#F16C20", "#F16C20", "#D3D3D3", "#D3D3D3"],
    },
    {
      min: -65,
      max: -50,
      colors: ["#EBC844", "#EBC844", "#EBC844", "#D3D3D3"],
    },
    {
      min: -50,
      max: Infinity,
      colors: ["#4CAF50", "#4CAF50", "#4CAF50", "#4CAF50"],
    },
  ];

  const defaultColors = ["#D3D3D3", "#D3D3D3", "#D3D3D3", "#D3D3D3"];
  const colors =
    signalRanges.find(
      (range) => signalStrength >= range.min && signalStrength < range.max,
    )?.colors || defaultColors;

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" {...props}>
      {/* 3 */}
      <path
        d="M2 12c5-5 15-5 20 0"
        strokeWidth="3"
        fill="none"
        stroke={colors[3]}
      />
      {/* 2 */}
      <path
        d="M5 15c3.5-3.5 10.5-3.5 14 0"
        strokeWidth="3"
        fill="none"
        stroke={colors[2]}
      />
      {/* 1 */}
      <path
        d="M8 18c2-2 6-2 8 0"
        strokeWidth="3"
        fill="none"
        stroke={colors[1]}
      />
      {/* 0 */}
      <circle cx="12" cy="22" r="2" fill={colors[0]} />
    </svg>
  );
}
