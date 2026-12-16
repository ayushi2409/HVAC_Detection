import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "@storybook/test";

import { Button } from "./component";

const meta: Meta<typeof Button> = {
  title: "UI Components/Button",
  component: Button,
  parameters: {
    layout: "centered",
  },
  args: {
    onClick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Default: Story = {
  args: {
    children: "Click me",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    await expect(button).toBeInTheDocument();

    await expect(button).toHaveClass("bg-brand-500");
    await expect(button).toHaveClass("text-white");
    await expect(button).toHaveClass("rounded-md");
    await expect(button).toHaveClass("text-base");
  },
};

export const Outlined: Story = {
  args: {
    children: "Outlined Button",
    variant: "outlined",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    await expect(button).toHaveClass("bg-white");
    await expect(button).toHaveClass("data-[hover]:border-brand-500");
    await expect(button).toHaveClass("border");
  },
};

export const SmallSize: Story = {
  args: {
    children: "Small Button",
    size: "small",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    await expect(button).toHaveClass("text-sm");
    await expect(button).toHaveClass("px-[calc(theme(spacing[2])-1px)]");
    await expect(button).toHaveClass("py-[calc(theme(spacing[1.5])-1px)]");
  },
};

export const DangerColor: Story = {
  args: {
    children: "Danger Button",
    color: "danger",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    await expect(button).toHaveClass("border-red-500");
    await expect(button).toHaveClass("text-red-500");
    await expect(button).toHaveClass("data-[hover]:border-red-500");
  },
};

export const Disabled: Story = {
  args: {
    children: "Disabled Button",
    disabled: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    await expect(button).toBeDisabled();
    await expect(button).toHaveClass("data-[disabled]:cursor-not-allowed");
    await expect(button).toHaveClass("data-[disabled]:opacity-50");
  },
};

export const FullWidth: Story = {
  args: {
    children: "Full Width Button",
    isFullWidth: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    await expect(button).toHaveClass("w-full");
  },
};

export const ClickInteraction: Story = {
  args: {
    children: "Click Me",
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    await userEvent.click(button);

    await expect(args.onClick).toHaveBeenCalled();
  },
};

export const LoadingState: Story = {
  args: {
    children: "Loading...",
    isLoading: true,
    className: "opacity-75 cursor-not-allowed",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    await expect(button).toHaveClass("opacity-75");
    await expect(button).toHaveClass("cursor-not-allowed");
  },
};
