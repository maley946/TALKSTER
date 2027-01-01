
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  {
    label: "Home",
    href: "/",
    icon: "home",
  },
  {
    label: "Discover",
    href: "/follow",
    icon: "search",
  },
  {
    label: "Videos",
    href: "/watch",
    icon: "video",
  },
  {
    label: "Create",
    href: "/post",
    icon: "plus",
  },
  {
    label: "Profile",
    href: "/profile",
    icon: "user",
  },
];

function NavIcon({ type, active }: { type: string; active: boolean }) {
  const common = {
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg {...common}>
      {type === "home" && (
        <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z" />
      )}

      {type === "search" && (
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="m16 16 5 5" />
        </>
      )}

      {type === "video" && (
        <>
          <rect x="3" y="5" width="18" height="14" rx="3" />
          <path d="m10 9 5 3-5 3z" />
        </>
      )}

      {type === "plus" && (
        <>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <path d="M12 8v8M8 12h8" />
        </>
      )}

      {type === "user" && (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </>
      )}
    </svg>
  );
}

export default function BottomNav() {
  const path = usePathname();

  return (
    <nav
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        height: 68,
        background: "#ffffff",
        borderTop: "1px solid #eeeeee",
        display: "flex",
        justifyContent: "space-around",
        alignItems: "center",
        paddingBottom: "env(safe-area-inset-bottom)",
        zIndex: 999,
      }}
    >
      {items.map((item) => {
        const active = path === item.href;

        return (
          <Link
            key={item.label}
            href={item.href}
            aria-label={item.label}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              minWidth: 48,
              color: active ? "#2563eb" : "#777777",
              textDecoration: "none",
              fontSize: 10,
              fontWeight: active ? 700 : 500,
            }}
          >
            <NavIcon type={item.icon} active={active} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
