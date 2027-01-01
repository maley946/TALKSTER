"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function BottomNav() {
  const path = usePathname();
  const items = [
    { label: "Home", href: "/" },
    { label: "Discover", href: "/follow" },
    { label: "Videos", href: "/watch" },
    { label: "Post", href: "/post" },
    { label: "About", href: "/profile" },
  ];
  return (
    <nav style={{ position: "fixed", left: 0, right: 0, bottom: 0, background: "#fff", borderTop: "1px solid #eee", display: "flex", justifyContent: "space-around", padding: "14px 0 22px", zIndex: 999 }}>
      {items.map((item) => (
        <Link key={item.label} href={item.href}
          style={{ textDecoration: "none", fontWeight: 700, fontSize: 14, color: path === item.href ? "#f97316" : "#666" }}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
