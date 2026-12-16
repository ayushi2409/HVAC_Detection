import { RawDataModalRoute } from "@/app/(authorized)/devices/[deviceId]/_core/components/raw-data/raw-data-modal-route";

export default async function InterceptedRawDataPage(props: {
  params: Promise<{ deviceId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { deviceId } = await props.params;
  const searchParams = await props.searchParams;

  return (
    <RawDataModalRoute
      deviceId={deviceId}
      searchParams={searchParams}
      closeHref={null}
    />
  );
}
