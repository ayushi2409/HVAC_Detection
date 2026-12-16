import { HttpResponse, http } from "msw";

export const handlers = [
  http.get("https://api.stg.nclarity.com/v3/alerts", ({ request }) => {
    const url = new URL(request.url);
    const equipmentId = url.searchParams.get("equipmentId");

    if (equipmentId === "d9587316-32b8-42b4-8ccc-29099da36403") {
      return HttpResponse.json([
        {
          id: "1",
          alert: {
            id: "alert-1",
            name: "High Temperature",
            severity: "Critical",
            dispatcherAction: "truckDispatch",
          },
          lastTriggeredAt: Date.now(),
          status: "TRIGGERED",
          deviceId: "device-1",
        },
      ]);
    }

    return new HttpResponse(null, { status: 404 });
  }),
];
