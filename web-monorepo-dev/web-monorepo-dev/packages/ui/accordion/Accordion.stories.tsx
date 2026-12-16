/* eslint-disable react/jsx-max-depth */
import { ChevronDownIcon } from "@heroicons/react/24/solid";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "@storybook/test";

import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../data-table/components";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./components";

const meta: Meta<typeof Accordion> = {
  title: "UI Components/Accordion",
  component: Accordion,
  parameters: {
    layout: "centered",
  },
};

export default meta;
type Story = StoryObj<typeof Accordion>;

export const ToggleAccordion: Story = {
  render: () => (
    <Accordion collapsible type="single">
      <AccordionItem value="item-1">
        <AccordionTrigger>Accordion Item 1</AccordionTrigger>
        <AccordionContent>
          <p>Content for item 1</p>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>Accordion Item 2</AccordionTrigger>
        <AccordionContent>
          <p>Content for item 2</p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const content1 = canvas.queryByText("Content for item 1");
    const content2 = canvas.queryByText("Content for item 2");

    expect(content1).toBeNull();
    expect(content2).toBeNull();

    const trigger1 = canvas.getByText("Accordion Item 1");

    await userEvent.click(trigger1);

    await expect(canvas.queryByText("Content for item 1")).toBeInTheDocument();
    await expect(canvas.queryByText("Content for item 2")).toBeNull();

    await userEvent.click(trigger1);

    await expect(canvas.queryByText("Content for item 1")).toBeNull();

    const trigger2 = canvas.getByText("Accordion Item 2");

    await userEvent.click(trigger2);

    await expect(canvas.queryByText("Content for item 2")).toBeInTheDocument();
  },
};

export const SingleAccordionToggle: Story = {
  render: () => (
    <Accordion collapsible type="single">
      <AccordionItem value="item-1">
        <AccordionTrigger>Accordion Item 1</AccordionTrigger>
        <AccordionContent>
          <p>Content for item 1</p>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>Accordion Item 2</AccordionTrigger>
        <AccordionContent>
          <p>Content for item 2</p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const trigger1 = canvas.getByText("Accordion Item 1");

    await userEvent.click(trigger1);

    await expect(canvas.queryByText("Content for item 1")).toBeInTheDocument();

    const trigger2 = canvas.getByText("Accordion Item 2");

    await userEvent.click(trigger2);

    await expect(canvas.queryByText("Content for item 2")).toBeInTheDocument();
    await expect(canvas.queryByText("Content for item 1")).toBeNull();
  },
};

//Example of using Accordion with asChild to create a table-style accordion.
export const AsChildTableStyle: Story = {
  render: () => (
    <div className="rounded-lg bg-white p-4 shadow-md">
      <Accordion type="single" className="w-[800px]">
        <AccordionItem value="item-1" className="rounded-lg border">
          <AccordionTrigger asChild>
            <div className="w-full">
              <Table className="w-full cursor-pointer transition-colors hover:bg-gray-50">
                <TableHeader>
                  <TableRow className="[&_td]:p-4">
                    <TableCell className="min-w-[200px]">
                      <div className="flex items-center gap-2">
                        <ChevronDownIcon className="h-4 w-4 text-blue-600 transition-transform data-[state=open]:rotate-180" />
                        <span className="font-semibold text-gray-900">
                          Building Information
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[150px]">
                      <div className="text-sm text-gray-600">
                        Last Maintenance
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[100px]">
                      <div className="text-sm text-gray-600">Status</div>
                    </TableCell>
                  </TableRow>
                </TableHeader>
              </Table>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-4 pb-4 pt-2">
            <Table className="w-full">
              <TableBody>
                <TableRow className="hover:bg-gray-50">
                  <TableCell className="p-3 text-sm font-medium text-gray-900">
                    HVAC System
                  </TableCell>
                  <TableCell className="p-3 text-sm text-gray-600">
                    Dec 07, 2024
                  </TableCell>
                  <TableCell className="p-3">
                    <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-800">
                      Operational
                    </span>
                  </TableCell>
                </TableRow>
                <TableRow className="hover:bg-gray-50">
                  <TableCell className="p-3 text-sm font-medium text-gray-900">
                    Elevator Bank
                  </TableCell>
                  <TableCell className="p-3 text-sm text-gray-600">
                    Nov 19, 2024
                  </TableCell>
                  <TableCell className="p-3">
                    <span className="rounded-full bg-yellow-100 px-2 py-1 text-xs text-yellow-800">
                      Maintenance Required
                    </span>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  ),
};
