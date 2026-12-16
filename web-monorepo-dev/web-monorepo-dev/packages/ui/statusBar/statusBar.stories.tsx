import { Meta } from "@storybook/react";

import { StatusBar } from "./components";

const meta: Meta<typeof StatusBar> = {
  title: "Components/StatusBar",
  component: StatusBar,
  argTypes: {},
};

export default meta;

export function Default() {
  return (
    <StatusBar
      data={[
        { severity: "Stable", count: 1 },
        { severity: "General", count: 1 },
        { severity: "Moderate", count: 1 },
        { severity: "Critical", count: 1 },
        { severity: "Reviewed", count: 1 },
      ]}
    />
  );
}

export function Reviewed() {
  return (
    <StatusBar
      data={[
        { severity: "Critical", count: 1 },
        { severity: "Reviewed", count: 1 },
      ]}
    />
  );
}

export function Stable() {
  return (
    <StatusBar
      data={[
        { severity: "Reviewed", count: 1 },
        { severity: "Stable", count: 1 },
      ]}
    />
  );
}

export function Moderate() {
  return (
    <StatusBar
      data={[
        { severity: "Reviewed", count: 10 },
        { severity: "Stable", count: 5 },
        { severity: "Moderate", count: 8 },
      ]}
    />
  );
}

export function Critical() {
  return (
    <StatusBar
      data={[
        { severity: "Critical", count: 10 },
        { severity: "Reviewed", count: 5 },
      ]}
    />
  );
}

export function General() {
  return <StatusBar data={[{ severity: "General", count: 1 }]} />;
}
