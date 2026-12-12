import React, { useEffect, useState, type AnchorHTMLAttributes } from 'react';

function getCurrentLocation() {
  return {
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
  };
}

export function navigate(to: string, replace = false): void {
  const url = new URL(to, window.location.origin);
  const target = `${url.pathname}${url.search}${url.hash}`;
  if (replace) {
    window.history.replaceState({}, '', target);
  } else {
    window.history.pushState({}, '', target);
  }
  window.dispatchEvent(new Event('adnan:navigate'));
  if (!url.hash) {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

export function useRouter() {
  const [loc, setLoc] = useState(getCurrentLocation);

  useEffect(() => {
    const sync = () => setLoc(getCurrentLocation());
    window.addEventListener('popstate', sync);
    window.addEventListener('adnan:navigate', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('adnan:navigate', sync);
    };
  }, []);

  const searchParams = new URLSearchParams(loc.search);
  return {
    pathname: loc.pathname,
    search: loc.search,
    searchParams,
    navigate,
  };
}

export function matchParamRoute(pathname: string, prefix: string): string | null {
  const cleanPrefix = prefix.endsWith('/') ? prefix : `${prefix}/`;
  if (!pathname.startsWith(cleanPrefix)) return null;
  const rest = pathname.slice(cleanPrefix.length);
  if (!rest || rest.includes('/')) return null;
  return decodeURIComponent(rest);
}

interface AppLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
}

export function AppLink({ to, onClick, children, ...rest }: AppLinkProps) {
  return (
    <a
      href={to}
      onClick={(e) => {
        if (onClick) onClick(e);
        if (
          e.defaultPrevented ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey ||
          rest.target === '_blank'
        ) {
          return;
        }
        if (to.startsWith('/') && !to.startsWith('//')) {
          e.preventDefault();
          navigate(to);
        }
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
