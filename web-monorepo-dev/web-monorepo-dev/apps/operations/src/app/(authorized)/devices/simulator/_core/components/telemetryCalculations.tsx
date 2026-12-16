import ReactJsonView from "react-json-view";

import { useTelemetryCalculations } from "../hooks/useTelemetryCalculations";

export function TelemetryCalculations() {
  const { calculationsMutation } = useTelemetryCalculations();

  return (
    <div className="my-4">
      <h3 className="text-brand my-0">Calculated Values</h3>
      <div className="flex flex-wrap">
        <div className="w-full">
          <h4 className="leading-none">Insights Engine Calculations</h4>
          <ReactJsonView
            src={calculationsMutation.data?.insights ?? []}
            collapsed={2}
            enableClipboard={false}
            displayDataTypes={false}
            displayObjectSize={false}
            collapseStringsAfterLength={false}
            name={false}
          />
        </div>
      </div>
    </div>
  );
}
