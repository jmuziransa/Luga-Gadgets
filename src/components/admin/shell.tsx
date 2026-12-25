"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  Bell,
  ExternalLink,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Mail,
  Menu,
  Search,
  Settings,
  ShoppingBag,
  Store,
  X,
  type LucideIcon,
} from "lucide-react";
import { logout } from "@/app/admin/actions";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Found = { id: string; name: string };

const menu: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/store", label: "Store", icon: Store },
  { href: "/admin/enquiries", label: "Enquiries", icon: Mail },
  { href: "/admin/leads", label: "Leads", icon: ShoppingBag },
  { href: "/admin/stats", label: "Stats", icon: ExternalLink },
];

const titles: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/enquiries": "Contact Enquiries",
  "/admin/leads": "Leads",
  "/admin/stats": "Stats",
  "/admin/activity": "Website Activity",
  "/admin/store": "Store",
  "/admin/settings": "Account Settings",
};

const help = "https://wa.me/256779238211?text=" +
  encodeURIComponent("Hello Luga Gadgets! I need help with the admin dashboard.");

export default function DashboardShell({
  children,
  newEnquiries,
  products,
}: {
  children: ReactNode;
  products: Found[];
  newEnquiries: number;
}) {
  const pathname = usePathname();
  const title =
    titles[pathname] ??
    (pathname.startsWith("/admin/store/category/")
      ? "Category Products"
      : pathname.startsWith("/admin/store/product/")
        ? "Product Editor"
        : "Dashboard");
  const [mobileNav, setMobileNav] = useState(false);
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e3e7f5] via-[#eef1f9] to-[#f7f9fc] p-3 sm:p-5 lg:p-7">
      <div className="mx-auto flex max-w-[1440px] gap-4 lg:gap-5">
        {/* Sidebar (desktop) */}
        <Sidebar products={products} newEnquiries={newEnquiries} className="hidden lg:flex" />

        {/* Mobile navigation drawer */}
        <AnimatePresence>
          {mobileNav && (
            <>
              <motion.div
                className="fixed inset-0 z-40 bg-ink/30 lg:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileNav(false)}
              />
              <motion.div
                className="fixed inset-y-0 left-0 z-50 lg:hidden"
                initial={{ x: -300 }}
                animate={{ x: 0 }}
                exit={{ x: -300 }}
                transition={{ type: "tween", duration: 0.25, ease: "easeOut" }}
                onClick={(e) => (e.target as HTMLElement).closest("a") && setMobileNav(false)}
              >
                <Sidebar products={products} newEnquiries={newEnquiries} className="flex" />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <div className="min-w-0 flex-1">
          {/* Topbar */}
          <div className="flex items-center gap-3 px-1 py-2 sm:px-2">
            <Button
              variant="outline"
              size="icon"
              className="rounded-xl lg:hidden"
              aria-label="Open menu"
              onClick={() => setMobileNav(true)}
            >
              <Menu className="size-4" />
            </Button>
            <h1 className="truncate text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
              {title}
            </h1>
            <div className="ml-auto flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="relative rounded-xl"
                aria-label="New enquiries"
                asChild
              >
                <Link href="/admin/activity">
                  <Bell className="size-4" />
                  {newEnquiries > 0 && (
                    <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-bad text-[9px] font-bold text-white">
                      {newEnquiries > 9 ? "9+" : newEnquiries}
                    </span>
                  )}
                </Link>
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="rounded-xl"
                aria-label="Account settings"
                asChild
              >
                <Link href="/admin/settings">
                  <Settings className="size-4" />
                </Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button aria-label="Account menu" className="cursor-pointer">
                    <Avatar>
                      <AvatarFallback>LG</AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href="/">
                      <ExternalLink /> View site
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/admin/store">
                      <Store /> Store management
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-bad focus:bg-bad/10 focus:text-bad"
                    onClick={() => logout()}
                  >
                    <LogOut /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Page content with a soft transition between sections */}
          <main className="admin-main pb-6">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            >
              {children}
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
}

function Sidebar({
  className,
  newEnquiries,
  products,
}: {
  products: Found[];
  className?: string;
  newEnquiries: number;
}) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const items = menu.filter((m) => m.label.toLowerCase().includes(q));
  const settingsItems = [
    { href: "/admin/activity", label: "Activity", icon: Activity },
    { href: "/admin/settings", label: "Account", icon: Settings },
  ].filter((m) => m.label.toLowerCase().includes(q));
  return (
    <aside
      className={cn(
        "w-[232px] shrink-0 flex-col rounded-2xl border border-line bg-white p-4 shadow-[0_1px_3px_rgba(16,26,46,0.05)]",
        className,
      )}
    >
      <Link href="/admin" className="mb-5 flex items-center gap-3 px-1">
        <span className="flex size-10 items-center justify-center rounded-xl bg-brand text-[17px] font-extrabold text-white">
          L
        </span>
        <span>
          <span className="block text-[15px] font-extrabold leading-tight text-ink">
            Luga Gadgets
          </span>
          <span className="block text-[11px] font-semibold text-muted">
            Admin dashboard
          </span>
        </span>
      </Link>

      <div className="relative mb-5">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search here…"
          className="h-9 rounded-xl bg-canvas pl-9 text-[13px] font-medium"
        />
      </div>

      <nav className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto">
        {q &&
          products
            .filter((p) => p.name.toLowerCase().includes(q))
            .slice(0, 8)
            .map((p) => (
              <SidebarLink key={p.id} href={`/admin/store/product/${encodeURIComponent(p.id)}`} label={p.name} active={false}>
                <Search className="size-4" />
              </SidebarLink>
            ))}
        <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-widest text-muted">
          Menu
        </p>
        {items.map(({ href, label, icon: Icon }) => (
          <SidebarLink
            key={href}
            href={href}
            label={label}
            active={href === "/admin" ? pathname === href : pathname.startsWith(href)}
            badge={href === "/admin/enquiries" && newEnquiries > 0 ? newEnquiries : undefined}
          >
            <Icon className="size-4" />
          </SidebarLink>
        ))}
        <p className="px-2 pb-1 pt-4 text-[10px] font-bold uppercase tracking-widest text-muted">
          Insights
        </p>
        {settingsItems.map(({ href, label, icon: Icon }) => (
          <SidebarLink
            key={href}
            href={href}
            label={label}
            active={pathname.startsWith(href)}
          >
            <Icon className="size-4" />
          </SidebarLink>
        ))}
        <p className="px-2 pb-1 pt-4 text-[10px] font-bold uppercase tracking-widest text-muted">
          Support
        </p>
        <a
          href={help}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold text-muted transition-colors hover:bg-canvas hover:text-ink"
        >
          <LifeBuoy className="size-4" /> Help &amp; Support
        </a>
      </nav>

      <Link
        href="/"
        className="mt-4 flex items-center gap-2 rounded-xl bg-canvas px-3 py-2.5 text-[12px] font-bold text-muted transition-colors hover:text-brand"
      >
        <ExternalLink className="size-3.5" /> View storefront
      </Link>
    </aside>
  );
}

function SidebarLink({
  href,
  label,
  active,
  badge,
  children,
}: {
  href: string;
  label: string;
  active: boolean;
  badge?: number;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold transition-colors",
        active
          ? "bg-brand/10 text-brand"
          : "text-muted hover:bg-canvas hover:text-ink",
      )}
    >
      {children}
      <span className="flex-1">{label}</span>
      {badge !== undefined && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-bad px-1.5 text-[10px] font-bold text-white">
          {badge > 9 ? "9+" : badge}
        </span>
      )}
    </Link>
  );
}
