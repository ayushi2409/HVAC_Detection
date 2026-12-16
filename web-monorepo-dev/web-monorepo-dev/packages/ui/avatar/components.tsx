"use client";

import * as AvatarPrimitive from "@radix-ui/react-avatar";
import clsx from "clsx";
import * as React from "react";
import { twMerge } from "tailwind-merge";

const Avatar = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Root
    ref={ref}
    className={twMerge(
      clsx(
        "relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full bg-gray-100",
        className,
      ),
    )}
    {...props}
  />
));

Avatar.displayName = AvatarPrimitive.Root.displayName;

const AvatarImage = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Image
    ref={ref}
    className={twMerge(clsx("aspect-square h-full w-full", className))}
    {...props}
  />
));

AvatarImage.displayName = AvatarPrimitive.Image.displayName;

const getInitials = (name: string) => {
  return name
    .split(" ")
    .filter((n) => n.length > 0)
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();
};

const stringToColor = (str: string, lightness: number = 80) => {
  let hash = 0;

  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h = ((hash % 360) + 360) % 360;

  return `hsl(${h}, 70%, ${lightness}%)`;
};

const AvatarFallback = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Fallback>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback> & {
    name?: string;
  }
>(({ className, name, children, style, ...props }, ref) => {
  const initials = name ? getInitials(name) : null;
  const backgroundColor = name ? stringToColor(name, 90) : undefined;
  const color = name ? stringToColor(name, 40) : undefined;

  return (
    <AvatarPrimitive.Fallback
      ref={ref}
      style={{ backgroundColor, color, ...style }}
      className={twMerge(
        clsx(
          "bg-muted flex h-full w-full items-center justify-center rounded-full p-1 text-2xl font-bold",
          className,
        ),
      )}
      {...props}
    >
      {initials || children}
    </AvatarPrimitive.Fallback>
  );
});

AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName;

export { Avatar, AvatarFallback, AvatarImage };
