import dynamic from "next/dynamic";

import { LoadingGauge } from "./loading-gauge";
import type { GaugeProps } from "./solid-gauge";

const SolidGaugeComponent = dynamic(
  () => import("./solid-gauge").then((mod) => mod.SolidGauge),
  {
    ssr: false,
    loading: LoadingGauge,
  },
);

export { SolidGaugeComponent, type GaugeProps };
