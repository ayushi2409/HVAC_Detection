import type { Meta, StoryObj } from "@storybook/react";

import { LinearProgress } from "./component";

const meta: Meta<typeof LinearProgress> = {
  title: "UI Components/Loader",
  component: LinearProgress,
  parameters: {
    layout: "centered",
  },
};

export default meta;
type Story = StoryObj<typeof LinearProgress>;

export const LinearProgressTest: Story = {
  render: () => (
    <div className="w-full">
      <LinearProgress />
    </div>
  ),
};
