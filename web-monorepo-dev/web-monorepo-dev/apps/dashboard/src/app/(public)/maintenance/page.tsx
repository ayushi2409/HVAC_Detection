import { LogoIcon as MainLogo, UiLink } from "@nclarity/ui";

export default function MaintenancePage() {
  return (
    <div className="w-full rounded-md bg-white p-12 shadow-sm">
      <div className="my-4 flex items-center justify-center">
        <MainLogo
          className="fill-brand h-14 w-52"
          transform="scale(2) translate(60, 0)"
        />
      </div>
      <p className="text-center text-lg">
        We&apos;re currently performing maintenance. Please check back later.
      </p>
      <p className="text-center text-lg">
        If you need immediate assistance, please contact{" "}
        <UiLink href="mailto:support@nclarity.com">support@nclarity.com</UiLink>
      </p>
    </div>
  );
}
