import UserAccountDetails from "./_core/components/UserAccountDetails";

export default function Page() {
  return (
    <div className="text-center">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
        OVERVIEW
      </p>
      <h2 className="mt-2 text-3xl font-bold text-gray-900">Edit Profile</h2>
      <UserAccountDetails />
    </div>
  );
}
