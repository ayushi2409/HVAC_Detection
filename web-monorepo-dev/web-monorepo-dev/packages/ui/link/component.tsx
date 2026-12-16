import clsx from "clsx";
import React from "react";

/* <P = any, Tag extends keyof JSX.IntrinsicElements = keyof JSX.IntrinsicElements> =
        | { [K in Tag]: P extends JSX.IntrinsicElements[K] ? K : never }[Tag]
        | ComponentType<P> */

type UiLinkProps = React.PropsWithoutRef<
  React.PropsWithChildren<React.AnchorHTMLAttributes<HTMLAnchorElement>>
> & {
  component?: React.ElementType;
};

export const UiLink = React.forwardRef<HTMLAnchorElement, UiLinkProps>(
  (props, ref) => {
    const { component = "a", children, className, ...otherProps } = props;

    const Host = component;

    return (
      <Host
        ref={ref}
        className={clsx(
          className,
          "text-brand-600 hover:text-brand-900 font-semibold no-underline transition-all hover:underline",
        )}
        {...otherProps}
      >
        {children}
      </Host>
    );
  },
);

UiLink.displayName = "UiLink";
