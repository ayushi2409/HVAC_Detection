import {
  Transition,
  TransitionChildProps,
  TransitionRootProps,
} from "@headlessui/react";
import { Fragment } from "react";

type TransitionProps = {
  transitionRootProps?: TransitionRootProps;
  transitionChildProps?: TransitionChildProps<typeof Fragment>;
  open?: boolean;
  children: React.ReactNode;
};

export function Appear(props: TransitionProps) {
  const { transitionRootProps, transitionChildProps, children, open } = props;

  return (
    // @ts-expect-error - `as` is not yet in the types
    <Transition.Root appear show={open} as={Fragment} {...transitionRootProps}>
      <Transition.Child
        as={Fragment}
        enter="transition duration-100 ease-out"
        enterFrom="transform scale-95 opacity-0"
        enterTo="transform scale-100 opacity-100"
        leave="transition duration-150 ease-in"
        leaveFrom="transform scale-100 opacity-100"
        leaveTo="transform scale-90 opacity-0"
        // @ts-expect-error - `as` is not yet in the types
        {...transitionChildProps}
      >
        {children}
      </Transition.Child>
    </Transition.Root>
  );
}

export function SlideTopDown(props: TransitionProps) {
  const { transitionRootProps, transitionChildProps, children, open } = props;

  return (
    <Transition.Root
      appear
      show={open}
      as={Fragment}
      // @ts-expect-error - `as` is not yet in the types
      {...transitionRootProps}
    >
      <Transition.Child
        as={Fragment}
        enter="transition duration-250 ease-out"
        enterFrom="transform -translate-y-full"
        enterTo="transform translate-y-0"
        leave="transition duration-100 ease-in"
        leaveFrom="transform translate-y-0"
        leaveTo="transform -translate-y-full"
        // @ts-expect-error - `as` is not yet in the types
        {...transitionChildProps}
      >
        {children}
      </Transition.Child>
    </Transition.Root>
  );
}
