import { BroadcastMessageForm } from "../_core/components/form";

export default function AddBroadcastMessagePage() {
  return (
    <div className="flex flex-col justify-between">
      <h1 className="m-0 text-5xl font-bold text-black/80">
        Broadcast Messages
      </h1>
      <p>
        Add a broadcast message. Messages are informational banners displayed to
        users.
      </p>
      <BroadcastMessageForm />
    </div>
  );
}
