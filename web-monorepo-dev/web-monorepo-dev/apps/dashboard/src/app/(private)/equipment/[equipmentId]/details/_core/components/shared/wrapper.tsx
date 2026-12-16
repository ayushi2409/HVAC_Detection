"use client";

import { useEffect } from "react";

import queryClient from "@/config/queryClient";

export function PageWrapper(props: { children: React.ReactNode }) {
  const { children } = props;

  useEffect(() => {
    const options = queryClient.getDefaultOptions();

    queryClient.setDefaultOptions({
      queries: {
        refetchOnWindowFocus: false,
      },
    });

    return () => {
      queryClient.setDefaultOptions(options);
    };
  }, []);

  return children;
}
