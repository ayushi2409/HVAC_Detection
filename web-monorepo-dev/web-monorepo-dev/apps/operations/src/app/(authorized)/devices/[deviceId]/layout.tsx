import { Fragment, type ReactNode } from "react";

export default function DeviceLayout({
  children,
  modal,
}: {
  children: ReactNode;
  modal: ReactNode;
}) {
  return (
    <Fragment>
      {children}
      {modal}
    </Fragment>
  );
}
