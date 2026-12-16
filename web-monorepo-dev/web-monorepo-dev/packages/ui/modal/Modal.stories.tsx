import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, waitFor, within } from "@storybook/test";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
} from "./components";

const meta: Meta<typeof Dialog> = {
  title: "UI Components/Dialog",
  component: Dialog,
  parameters: {
    layout: "centered",
  },
};

export default meta;
type Story = StoryObj<typeof Dialog>;

export const OpenAndCloseDialog: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger>Open Dialog</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <h3>Test Dialog</h3>
        </DialogHeader>
        <DialogDescription>
          <p>Dialog content goes here.</p>
        </DialogDescription>
        <DialogFooter>
          <DialogClose>Close</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const dialogContent = canvas.queryByTestId("dialog-content");

    await waitFor(() => expect(dialogContent).not.toBeInTheDocument());

    const openDialogButton = await canvas.findByText("Open Dialog");

    await userEvent.click(openDialogButton);

    await waitFor(() =>
      expect(canvas.queryByTestId("dialog-content")).toBeInTheDocument(),
    );

    const overlay = canvas.getByTestId("dialog-overlay");

    expect(overlay).toBeInTheDocument();

    await userEvent.click(overlay);

    await waitFor(() =>
      expect(canvas.queryByTestId("dialog-content")).not.toBeInTheDocument(),
    );
  },
};

export const CloseDialogByButton: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger>Open Dialog</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <h3>Test Dialog</h3>
        </DialogHeader>
        <DialogDescription>
          <p>Dialog content goes here.</p>
        </DialogDescription>
        <DialogFooter>
          <DialogClose>Close</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await waitFor(() => {
      expect(canvas.queryByText("Test Dialog")).toBeNull();
    });

    const openDialogButton = canvas.getByText("Open Dialog");

    await userEvent.click(openDialogButton);

    await waitFor(() =>
      expect(canvas.queryByText("Test Dialog")).toBeInTheDocument(),
    );

    const closeButton = canvas.getByText("Close");

    await userEvent.click(closeButton);

    await waitFor(() => expect(canvas.queryByText("Test Dialog")).toBeNull());
  },
};

export const CheckOverlayPresence: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger>Open Dialog</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <h3>Test Dialog</h3>
        </DialogHeader>
        <DialogDescription>
          <p>Dialog content goes here.</p>
        </DialogDescription>
        <DialogFooter>
          <DialogClose>Close</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const openDialogButton = canvas.getByText("Open Dialog");

    await userEvent.click(openDialogButton);

    const overlay = document.querySelector('[data-state="open"]');

    await expect(overlay).toBeInTheDocument();
  },
};
