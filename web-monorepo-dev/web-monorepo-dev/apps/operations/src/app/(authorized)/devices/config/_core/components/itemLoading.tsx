export function ItemLoadingSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="flex space-x-2">
        <div className="mb-2 h-4 w-24 rounded-md bg-gray-200" />
        <div className="mb-2 h-4 w-24 rounded-md bg-gray-200" />
        <div className="mb-2 h-4 w-24 rounded-md bg-gray-200" />
        <div className="mb-2 h-4 w-24 rounded-md bg-gray-200" />
      </div>
    </div>
  );
}
