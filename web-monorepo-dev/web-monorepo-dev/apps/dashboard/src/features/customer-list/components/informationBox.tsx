import { makeHumanReadableString } from "@nclarity/shared";
import { Typography } from "@mui/material";
import { RuleAlertSeverity } from "@nclarityai/contracts";

import { CustomerWithBuildings } from "../../../core/services/customers.service";

type FooterProps = {
  customers: CustomerWithBuildings[];
};

const SEVERITY_LEVELS: Record<string, number> = {
  critical: 4,
  moderate: 3,
  general: 2,
  stable: 1,
};

export function InformationBox({ customers: dataCustomers }: FooterProps) {
  let summaryPerSeverity: Record<RuleAlertSeverity, number> = {
    stable: 0,
    general: 0,
    moderate: 0,
    critical: 0,
  };

  summaryPerSeverity = countSeverities(dataCustomers);

  return (
    <div className="rounded-lg bg-white p-4 shadow-md">
      <ul className="flex list-none flex-row justify-around">
        <li className="mr-6 inline-block">
          <Typography variant="subtitle1">Customer Status:</Typography>
        </li>
        {Object.entries(summaryPerSeverity).map(([severity, count]) => (
          <li
            key={`${severity}-${count}`}
            className={`status-${severity} mr-6 flex last-of-type:mr-0`}
          >
            <span
              className={`bg-status-${severity} mr-2 flex h-6 w-6 items-center justify-center rounded-full`}
            >
              {count}
            </span>
            {makeHumanReadableString(severity)}
          </li>
        ))}
      </ul>
    </div>
  );
}

function getHighestSeverity(
  customer: CustomerWithBuildings,
): RuleAlertSeverity {
  let maxSeverityValue = 0;
  let highestSeverity: RuleAlertSeverity = "stable";

  customer.customerBuildings.forEach((building) => {
    const severity = (building.condition?.toLowerCase() ||
      "stable") as RuleAlertSeverity;
    const severityValue = SEVERITY_LEVELS[severity] || 0;

    if (severityValue > maxSeverityValue) {
      maxSeverityValue = severityValue;
      highestSeverity = severity;
    }
  });

  return highestSeverity;
}

function countSeverities(
  customers: CustomerWithBuildings[],
): Record<RuleAlertSeverity, number> {
  const initialCounts = {
    stable: 0,
    general: 0,
    moderate: 0,
    critical: 0,
  };

  return customers.reduce(
    (acc, customer) => {
      const severity = getHighestSeverity(customer);

      (acc as Record<RuleAlertSeverity, number>)[severity] += 1;

      return acc;
    },
    { ...initialCounts },
  );
}
