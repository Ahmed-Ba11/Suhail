import { forwardRef, type AnchorHTMLAttributes, type MouseEvent } from "react";
import { useRouter } from "./navigation";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string; replace?: boolean; prefetch?: boolean; scroll?: boolean };

/* next/link → a real anchor whose click moves the hash router; the user's own onClick (preventDefault) wins. */
const Link = forwardRef<HTMLAnchorElement, Props>(function Link({ href, replace, prefetch: _p, scroll: _s, onClick, ...rest }, ref) {
  const router = useRouter();
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (/^(https?:|tel:|mailto:)/.test(href)) return;
    e.preventDefault();
    if (replace) router.replace(href); else router.push(href);
  };
  const real = /^(https?:|tel:|mailto:)/.test(href) ? href : "#" + href;
  return <a ref={ref} href={real} onClick={go} {...rest} />;
});
export default Link;
