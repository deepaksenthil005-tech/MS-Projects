"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function PathnameObserver({
  onChange,
}: {
  onChange: (pathname: string) => void;
}) {
  const pathname = usePathname();

  useEffect(() => {
    onChange(pathname);
  }, [pathname, onChange]);

  return null;
}
