import { DeviceDetails } from "@/app/(authorized)/devices/[deviceId]/_core/components/DeviceDetails";

export default async function DeviceDetailsPage(props: {
  params: Promise<{ deviceId: string }>;
}) {
  const { deviceId } = await props.params;

  return <DeviceDetails deviceId={deviceId} />;
}
