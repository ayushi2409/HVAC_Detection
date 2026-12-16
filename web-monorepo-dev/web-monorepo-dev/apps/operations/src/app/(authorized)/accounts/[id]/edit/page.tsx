import { UserRole } from "@nclarityai/contracts";
import { notFound } from "next/navigation";

import { EditAccountForm } from "@/app/(authorized)/accounts/[id]/edit/_core/components/form";
import SsrAccountsService from "@/app/(authorized)/accounts/_core/service.ssr";
import { AccountFormAttributes } from "@/app/(authorized)/accounts/_core/validations/accountSchema";

type EditAccountPageProps = {
  params: { id: string };
};

export default async function EditAccountPage(props: EditAccountPageProps) {
  const { id } = props.params;
  const account = await SsrAccountsService.getAccount(id).catch(() => null);

  if (!account) {
    notFound();
  }

  const users = account.users ?? [];
  const contact =
    users.find((user) => user.id === account.mainUserId) ??
    users.find((user) => user.role === UserRole.SuperAdmin) ??
    null;

  const initialValues: AccountFormAttributes = {
    companyName: account.companyName ?? "",
    city: account.city ?? "",
    address1: account.address1 ?? "",
    address2: account.address2 ?? "",
    state: account.state ?? "",
    zip: account.zipcode ?? "",
    contactName: contact?.displayName ?? "",
    contactEmail: contact?.email ?? "",
    contactMobilePhone: account.contactPhone ?? "",
    mainUserId: contact ? String(contact.id) : "",
  };

  return (
    <div className="flex flex-1 flex-col">
      <section className="flex-shrink-0">
        <h2 className="m-0 text-4xl font-bold text-black/80">
          {account.companyName ?? `Corporate ${account.id}`}
        </h2>
        <p className="my-4">
          Change the corporate&apos;s details. Contact details belong to the
          administrator&apos;s own user record and are changed from the Users
          page.
        </p>
      </section>
      <section className="flex w-full max-w-3xl flex-1 flex-col">
        <EditAccountForm accountId={account.id} initialValues={initialValues} />
      </section>
    </div>
  );
}
