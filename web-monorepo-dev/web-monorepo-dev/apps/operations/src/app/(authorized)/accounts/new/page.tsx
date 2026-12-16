import { AddAccountForm } from "@/app/(authorized)/accounts/new/_core/components/form";

export default function AddAccountPage() {
  return (
    <div className="flex flex-1 flex-col">
      <section className="flex-shrink-0">
        <h2 className="m-0 text-4xl font-bold text-black/80">
          Add a new corporate
        </h2>
        <p className="my-4">
          A corporate is a customer organization. The contact you name here
          becomes its first administrator.
        </p>
        <p className="my-4">
          They receive an email inviting them to set their own password. No
          temporary password is created or sent.
        </p>
      </section>
      <section className="flex w-full max-w-3xl flex-1 flex-col">
        <AddAccountForm />
      </section>
    </div>
  );
}
