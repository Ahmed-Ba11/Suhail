"use client";
import { useRouter } from "next/navigation";
import { IconButton } from "@/components/ui";
import { goBack } from "@/lib/client/nav";

/** «رجوع» on reading pages: back where you came from, or settings when opened directly */
export function BackLink({ fallback = "/settings" }: { fallback?: string }) {
  const router = useRouter();
  return <IconButton label="رجوع" icon="back" onClick={() => goBack(router, fallback)} />;
}
