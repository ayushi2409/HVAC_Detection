import { AlertHistory } from "@nclarityai/contracts";
import { Fragment, useId } from "react";

import {
  findLabel,
  valueRenderer,
} from "@/app/(private)/active-insights/_core/helpers/telemetryLabels";

type SetOutput = AlertHistory["triggerValues"]["setsOutput"][0];

export function removeUnnecessaryValues(values: SetOutput["values"]) {
  const pathsToRemove = ["condition", "customValue", "transformer"];

  return Object.fromEntries(
    Object.entries(values).filter(([key]) => !pathsToRemove.includes(key)),
  );
}

export function InsightReviewSetRenderer(props: { set: SetOutput }) {
  const { set } = props;

  return (
    <Fragment>
      {Object.entries(set.values).map(([label, value], index) => {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        const id = useId();

        if (label === "telemetryTimestamp") {
          return null;
        }

        return (
          <div
            key={`set_render_output_${index}_id_${id}`}
            className="grid grid-cols-2 items-center gap-2 px-4 py-2"
          >
            <dd className="m-0 text-sm font-medium">{findLabel(label)}</dd>
            <dt key={index} className="m-0 text-sm font-normal">
              {valueRenderer(value)}
            </dt>
          </div>
        );
      })}
    </Fragment>
  );
}
