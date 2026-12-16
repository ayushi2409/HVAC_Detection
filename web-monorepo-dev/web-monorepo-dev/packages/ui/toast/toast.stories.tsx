import { Meta, StoryObj } from "@storybook/react";

import { Button } from "../button/component";
import { Toaster, toast } from "./toast";

const meta: Meta<typeof Toaster> = {
  title: "UI Components/Toaster",
  component: Toaster,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    position: {
      control: {
        accept: "string",
        type: "select",
        options: [
          "top-left",
          "top-right",
          "top-center",
          "bottom-left",
          "bottom-right",
          "bottom-center",
        ],
      },
    },
    richColors: {
      control: { type: "boolean" },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Toaster>;

export const Default: Story = {
  render: () => (
    <div>
      <Toaster richColors position="top-right" />
      <div className="flex flex-col gap-4 ">
        <Button
          type="button"
          variant="outlined"
          onClick={() => {
            toast("This is a toast message!");
          }}
        >
          Show Toast
        </Button>
        <Button
          type="button"
          variant="outlined"
          onClick={() => {
            toast.error("This is an error toast message!");
          }}
        >
          Show Error Toast
        </Button>
        <Button
          type="button"
          variant="outlined"
          onClick={() => {
            toast.success("This is a success toast message!");
          }}
        >
          Show Success Toast
        </Button>
        <Button
          type="button"
          variant="outlined"
          onClick={() => toast.loading("Loading...")}
        >
          Show Loading Toast
        </Button>
      </div>
    </div>
  ),
};
