import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "@storybook/test";
import React from "react";

import { Popover, PopoverContent, PopoverTrigger } from "./component";

const meta: Meta<typeof Popover> = {
  title: "UI Components/Popover",
  component: Popover,
  parameters: {
    layout: "centered",
  },
};

export default meta;
type Story = StoryObj<typeof Popover>;

export const Default: Story = {
  args: {
    children: (
      <React.Fragment>
        <PopoverTrigger>Open Popover</PopoverTrigger>
        <PopoverContent>Popover content</PopoverContent>
      </React.Fragment>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const triggerButton = canvas.getByRole("button", { name: "Open Popover" });

    await expect(canvas.queryByText("Popover content")).not.toBeInTheDocument();

    await userEvent.click(triggerButton);

    const popoverContent = within(document.body);

    await expect(
      popoverContent.findByText("Popover content"),
    ).resolves.toBeInTheDocument();
  },
};

export const WithCustomAlign: Story = {
  args: {
    children: (
      <React.Fragment>
        <PopoverTrigger>Open Popover</PopoverTrigger>
        <PopoverContent align="start">Popover content</PopoverContent>
      </React.Fragment>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const triggerButton = canvas.getByRole("button", { name: "Open Popover" });

    await expect(canvas.queryByText("Popover content")).not.toBeInTheDocument();

    await userEvent.click(triggerButton);

    const popoverContent = within(document.body);

    await expect(
      popoverContent.findByText("Popover content"),
    ).resolves.toBeInTheDocument();
  },
};

export const WithSideOffset: Story = {
  args: {
    children: (
      <React.Fragment>
        <PopoverTrigger>Open Popover</PopoverTrigger>
        <PopoverContent sideOffset={10}>
          Popover content with side offset
        </PopoverContent>
      </React.Fragment>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const triggerButton = canvas.getByRole("button", { name: "Open Popover" });

    await expect(
      canvas.queryByText("Popover content with side offset"),
    ).not.toBeInTheDocument();

    await userEvent.click(triggerButton);

    const popoverContent = within(document.body);

    await expect(
      popoverContent.findByText("Popover content with side offset"),
    ).resolves.toBeInTheDocument();
  },
};

export const ClosedState: Story = {
  args: {
    children: (
      <React.Fragment>
        <PopoverTrigger>Open Popover</PopoverTrigger>
        <PopoverContent>Popover content</PopoverContent>
      </React.Fragment>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const triggerButton = canvas.getByRole("button", { name: "Open Popover" });

    await expect(canvas.queryByText("Popover content")).not.toBeInTheDocument();

    await userEvent.click(triggerButton);

    const popoverContent = within(document.body);

    await expect(
      popoverContent.findByText("Popover content"),
    ).resolves.toBeInTheDocument();

    await userEvent.click(triggerButton);

    await expect(canvas.queryByText("Popover content")).not.toBeInTheDocument();
  },
};
