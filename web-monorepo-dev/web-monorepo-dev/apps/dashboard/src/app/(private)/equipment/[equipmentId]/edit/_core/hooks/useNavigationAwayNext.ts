"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";

// export const useNavigationAway = () => {
//   const { formState } = useFormContext();
//   const formIsDirty =
//     Object.keys(formState.dirtyFields).length > 0 &&
//     !formState.isSubmitSuccessful;
//   const [isModalOpen, setIsModalOpen] = useState(false);
// const [targetUrl, setTargetUrl] = useState<string | null>(null);
//   const router = useRouter();
//   const pathname = usePathname();

//   useEffect(() => {
//     const handleBeforeUnload = (event: BeforeUnloadEvent) => {
//       if (formIsDirty) {
//         event.preventDefault();
//         event.returnValue = "";
//       }
//     };

//     window.addEventListener("beforeunload", handleBeforeUnload);

//     const handleRouteChangeStart = (url: string) => {
//       if (path !== url && formIsDirty) {
//         setIsModalOpen(true);
//         setTargetUrl(url);
//         router.events.emit("routeChangeError");
//         throw `Route change to ${url} cancelled.`;
//       }
//     };

//     router.events.on("routeChangeStart", handleRouteChangeStart);

//     return () => {
//       window.removeEventListener("beforeunload", handleBeforeUnload);
//       router.events.off("routeChangeStart", handleRouteChangeStart);
//     };
//   }, [formIsDirty, router.events, router.asPath]);

//   const confirmNavigation = () => {
// if (targetUrl) {
//   router.push(targetUrl);
// }
// setIsModalOpen(false);
//   };

//   const cancelNavigation = () => {
//     setIsModalOpen(false);
//   };

//   return { isModalOpen, confirmNavigation, cancelNavigation };
// };

export const useNavigationAway = () => {
  const { formState } = useFormContext();

  const formIsDirty =
    Object.keys(formState.dirtyFields).length > 0 &&
    !formState.isSubmitSuccessful;
  const [isModalOpen, setIsModalOpen] = useState(false);

  const pathname = usePathname();

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (formIsDirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [formIsDirty, pathname]);

  const confirmNavigation = () => {
    setIsModalOpen(false);
  };

  const cancelNavigation = () => {
    setIsModalOpen(false);
  };

  return { isModalOpen, confirmNavigation, cancelNavigation };
};
