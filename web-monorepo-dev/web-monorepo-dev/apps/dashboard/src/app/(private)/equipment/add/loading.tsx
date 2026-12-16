export default function Page() {
  return (
    <div className="grid h-full place-items-center text-base">
      <div className="max-w-2xl rounded-md bg-white px-6 py-6 text-center shadow-md">
        <h1 className="text-primary text-brand text-xl">Add equipment</h1>
        <p className="my-12 text-lg">
          Before an equipment can be added, we need to know a few details.
        </p>
        <div className="grid animate-pulse gap-4">
          <div className="border-md h-14 rounded-md bg-gray-200" />
          <div className="my-8 flex flex-col items-center justify-center space-y-1">
            <div className="border-md h-4 w-80 rounded-md bg-gray-200" />
            <div className="border-md h-4 w-40 rounded-md bg-gray-200" />
            <div className="border-md mt-4 h-6 w-28 rounded-md bg-gray-200" />
          </div>
          <div className="flex justify-around">
            <div className="border-md h-10 w-24 rounded-md bg-gray-200" />
            <div className="border-md h-10 w-24 rounded-md bg-gray-200" />
          </div>
        </div>
      </div>
    </div>
  );
}
