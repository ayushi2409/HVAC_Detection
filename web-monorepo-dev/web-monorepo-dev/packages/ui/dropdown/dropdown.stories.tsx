import { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import { MultiSelectField } from "./components";

const meta: Meta<typeof MultiSelectField> = {
  title: "UI Components/MultiSelectField",
  component: MultiSelectField,
  argTypes: {
    label: { control: "text" },
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    isFullWidth: { control: "boolean" },
    invalid: { control: "boolean" },
  },
};

export default meta;

type Story = StoryObj<typeof MultiSelectField>;

const options = [
  { label: "Option 1", value: "option1" },
  { label: "Option 2", value: "option2" },
  { label: "Option 3", value: "option3" },
];

export const Default: Story = {
  render: (args) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [selected, setSelected] = useState<string[]>([]);

    return (
      <MultiSelectField
        {...args}
        value={selected}
        options={options}
        onValueChange={setSelected}
      />
    );
  },
  args: {
    label: "Select Options",
    placeholder: "Choose...",
  },
};

export const Disabled: Story = {
  ...Default,
  args: { ...Default.args, disabled: true },
};

export const WithInitialValue: Story = {
  render: (args) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [selected, setSelected] = useState<string[]>(["option2"]);

    return (
      <MultiSelectField
        {...args}
        value={selected}
        options={options}
        onValueChange={setSelected}
      />
    );
  },
  args: {
    label: "Preselected Value",
  },
};

export const FullWidth: Story = {
  ...Default,
  args: { ...Default.args, isFullWidth: true },
};

export const InvalidState: Story = {
  ...Default,
  args: { ...Default.args, invalid: true },
};
