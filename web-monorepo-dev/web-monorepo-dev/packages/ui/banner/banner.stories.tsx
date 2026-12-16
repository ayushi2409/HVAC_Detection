import { Meta, StoryObj } from "@storybook/react";

import { Banner } from "./components";

const meta: Meta<typeof Banner> = {
  title: "UI Components/Banner",
  component: Banner,
};

export default meta;

type Story = StoryObj<typeof Banner>;

export const Default: Story = {
  args: {
    children: "This is a default message",
  },
  render: () => {
    return <Banner />;
  },
};

export const Error: Story = {
  args: {
    variant: "error",
    children: "This is an error message",
  },
  render: (args) => {
    return <Banner {...args} />;
  },
};

export const Success: Story = {
  args: {
    variant: "success",
    children: "This is a success message",
  },
  render: (args) => {
    return <Banner {...args} />;
  },
};

export const Warning: Story = {
  args: {
    variant: "warning",
    children: "This is a warning message",
  },
  render: (args) => {
    return <Banner {...args} />;
  },
};
