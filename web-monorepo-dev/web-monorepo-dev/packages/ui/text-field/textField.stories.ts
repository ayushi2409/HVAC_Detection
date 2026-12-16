import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "@storybook/test";

import { TextField } from "./component";

const meta: Meta<typeof TextField> = {
  title: "UI Components/Input",
  component: TextField,
  parameters: {
    layout: "centered",
  },
  args: {
    onChange: fn(),
    onBlur: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof TextField>;

export const Empty: Story = {
  args: {
    label: "Text Field",
    fieldSize: "medium",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox");

    await expect(input).toHaveValue("");
  },
};

export const WithPlaceholder: Story = {
  args: {
    label: "Email",
    placeholder: "user@example.com",
    type: "email",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox");

    await expect(input).toHaveAttribute("placeholder", "user@example.com");
  },
};

export const PasswordField: Story = {
  args: {
    label: "Password",
    type: "password",
    fieldSize: "medium",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("Password");
    const toggleButton = canvas.getByTestId("toggle-password-visibility");

    await expect(input).toHaveAttribute("type", "password");

    await userEvent.click(toggleButton);

    await expect(input).toHaveAttribute("type", "text");

    await userEvent.click(toggleButton);

    await expect(input).toHaveAttribute("type", "password");
  },
};

export const WithErrorState: Story = {
  args: {
    label: "Username",
    helperText: "Invalid username format",
    invalid: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const errorText = canvas.getByText("Invalid username format");

    await expect(errorText).toHaveClass("text-red-500");
  },
};

export const DisabledState: Story = {
  args: {
    label: "Disabled Field",
    value: "Pre-filled text",
    disabled: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("Disabled Field");

    await expect(input).toBeDisabled();
    await expect(input).toHaveValue("Pre-filled text");
  },
};

export const typeEvent: Story = {
  args: {
    onChange: fn((event) => {
      console.log(event.target.value);
    }),
  },

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox");

    await userEvent.type(input, "Hello");
    await expect(input).toHaveValue("Hello");
  },
};
