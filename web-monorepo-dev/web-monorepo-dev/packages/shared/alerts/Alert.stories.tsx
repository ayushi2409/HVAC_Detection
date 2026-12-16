import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HttpResponse, http } from "msw";

import { ListAlertsByDevice } from "./component";

const queryClient = new QueryClient();

/**
 * Setup Instructions for Storybook with Alert Data Fetching
 *
 * Before running Storybook, ensure that you update the `prefixURL` of the service to fetch the correct data.
 * This is necessary to properly visualize the component with active insights.
 *
 * Configuration Steps:
 *
 * 1. Update the `prefixURL`
 *    - Set the `prefixURL` to:
 *      ```ts
 *      prefixURL: "https://api.dev.nclarity.com/v3/alerts"
 *      ```
 *    - The "dev" segment in the URL can be replaced depending on the environment you are working in (e.g., "staging", "production").
 *
 * 2. Ensure an Equipment ID with Active Insights(Optional)
 *    - Use an `equipmentId` that has active insights to properly visualize the component.
 *    - Without an appropriate `equipmentId`, the component may not display correctly.
 *
 * Following these steps will ensure that Storybook can fetch the correct data and render the component as expected.
 */

const meta: Meta<typeof ListAlertsByDevice> = {
  title: "UI/AlertDispatcherAction",
  component: ListAlertsByDevice,
  parameters: {
    layout: "centered",
    msw: {
      handlers: [
        http.get("https://api.dev.nclarity.com/v3/alerts", () => {
          return HttpResponse.json({
            status: "OK",
            data: [
              {
                result: "_result",
                table: 0,
                _start: "2025-01-20T19:21:04.46Z",
                _stop: "2025-01-20T19:41:06.043Z",
                _time: "2025-01-20T19:31:04.46Z",
                _measurement: "alert",
                deviceId: "AO77722",
                ruleId: "6723b2ee2ad797a6ffea10d6",
                equipmentId: "6082c0df-365d-4eeb-8105-2ed335ecaa39",
                id: "j6udaci6md92vlqhs591l5mf",
                isRelapse: false,
                status: "reviewed",
                telemetryId: "kuelfgcudewri9ihoxtlzs9a",
                telemetryTimestamp: 1737401459590,
                alert: {
                  id: "6723b2ee2ad797a6ffea10db",
                  name: "Alert Ganttchart",
                  severity: "Moderate",
                  dispatcherAction: "ServiceManagerReview",
                  recommendations:
                    "fjbbdkjfjhfa jhfask. ffsd. hfsfhsdk ffh. fdskhfsk.  hfksdjfkdhfdkf. ñd ",
                },
                triggeredAt: 1737401464460,
                elapsedTime: 8,
                lastTriggeredAt: 1737401465990,
              },
              {
                result: "_result",
                table: 1,
                _start: "2025-01-20T19:21:04.46Z",
                _stop: "2025-01-20T19:41:06.043Z",
                _time: "2025-01-20T19:31:04.527Z",
                _measurement: "alert",
                deviceId: "AO77722",
                ruleId: "6723b33882f0efd5943e1ec8",
                equipmentId: "6082c0df-365d-4eeb-8105-2ed335ecaa39",
                id: "hij1ix9ma2tqy37bws7hsn5a",
                isRelapse: false,
                status: "reviewed",
                telemetryId: "kuelfgcudewri9ihoxtlzs9a",
                telemetryTimestamp: 1737401459590,
                alert: {
                  id: "6723b33882f0efd5943e1ecd",
                  name: "Alert Ganttchart 2",
                  severity: "Critical",
                  dispatcherAction: "ScheduleWithNextPM",
                  recommendations:
                    "wesdfasdsfadsf f sadf dfs ds sdf asdf df afa fsadf sadf sad fsdf",
                },
                triggeredAt: 1737401464527,
                elapsedTime: 8,
                lastTriggeredAt: 1737401466043,
              },
            ],
          });
        }),
      ],
    },
  },
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ListAlertsByDevice>;

export const Default: Story = {
  args: {
    equipmentId: "5ff8617d-f87d-43a7-997b-4e10f3ea3fe1",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await canvas.findByRole("button", { name: /ScheduleWithNextPM/i });

    const button = canvas.getByRole("button", { name: /ScheduleWithNextPM/i });

    await expect(button).toBeInTheDocument();
    await expect(button).toHaveTextContent("ScheduleWithNextPM");
  },
};
