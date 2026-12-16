export default function LoadingBuildingDetailPage() {
  return (
    <div className="grid animate-pulse grid-cols-7 gap-4">
      <div className="col-span-7 flex justify-between">
        <div className="h-12 w-2/6 rounded-md bg-gray-200" />
        <div className="h-12 w-1/6 rounded-md bg-gray-200" />
      </div>
      <div className="col-span-2 mt-4 grid gap-4">
        <section className="h-96 rounded-lg bg-gray-200 p-4 shadow-md" />
        <section className="h-80 rounded-lg bg-gray-200 p-4 shadow-md" />
      </div>
      <section className="col-span-5 mt-4 w-full rounded-lg bg-gray-200 p-4 shadow-md" />
    </div>
  );
}
