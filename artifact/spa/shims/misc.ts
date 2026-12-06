/* next/font/local, server-only, next/headers, node fs/path: what the static screens need in a browser bundle. */
// @ts-ignore text import (esbuild loader)
import privacyMd from "@content/privacy-ar.md";
export default function localFont() { return { variable: "", className: "", style: {} }; }
export const readFileSync = () => privacyMd as string;
export const join = (...p: string[]) => p.join("/");
export const headers = async () => new Map<string, string>();
