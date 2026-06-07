import { Routes, Route, Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import {
  Navbar, NavbarBrand, NavbarContent, NavbarItem, Link, Button,
  NavbarMenu, NavbarMenuItem, NavbarMenuToggle,
  Dropdown, DropdownTrigger, DropdownMenu, DropdownItem,
  Chip, Divider
} from "@heroui/react";
import { useEffect, useState } from "react";

import Home from "./pages/Home";
import "./App.css";
import Compare from "./pages/Compare";
import SearchResult from "./pages/SearchResult";
import CompareRoute from "./pages/CompareRoute";
import SearchResultRoute from "./pages/SearchResultRoute";
import { BetaBadge } from "./components/BetaBadge";

import ProviderVodafonePage from "./pages/providers/ProviderVodafone";
import ProviderCosmotePage from "./pages/providers/ProviderCosmote";
import ProviderHCNPage from "./pages/providers/ProviderHCN";
import ProviderDeiPage from "./pages/providers/ProviderDei";
import ProviderNovaPage from "./pages/providers/ProviderNova";
import AboutPage from "./pages/About";

/* ------------------------------ Providers data ------------------------------ */
type ProviderItem = {
  key: "cosmote" | "vodafone" | "nova" | "hcn" | "dei";
  label: string;
  to: string;
  logo: string;
  color: "primary" | "danger" | "warning" | "secondary" | "success";
};

const PROVIDERS: ProviderItem[] = [
  { key: "cosmote",  label: "Cosmote",   to: "/providers/cosmote",  logo: "/logos/cosmote.png",  color: "primary" },
  { key: "vodafone", label: "Vodafone",  to: "/providers/vodafone", logo: "/logos/vodafone.png", color: "danger" },
  { key: "nova",     label: "Nova",      to: "/providers/nova",     logo: "/logos/nova.svg",     color: "warning" },
  { key: "hcn",      label: "HCN",       to: "/providers/hcn",      logo: "/logos/hcn.png",      color: "secondary" },
  { key: "dei",      label: "ΔΕΗ Fiber", to: "/providers/dei",      logo: "/logos/dei.svg",      color: "success" },
];

export default function App() {
  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground">
      <SiteNavbar />
      <main className="container flex-1 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/compare" element={<CompareRoute />} />
          <Route path="/search/:id" element={<SearchResultRoute />} />

          {/* Providers */}
          <Route path="/providers/vodafone" element={<ProviderVodafonePage />} />
          <Route path="/providers/cosmote" element={<ProviderCosmotePage />} />
          <Route path="/providers/hcn" element={<ProviderHCNPage />} />
          <Route path="/providers/dei" element={<ProviderDeiPage />} />
          <Route path="/providers/nova" element={<ProviderNovaPage />} />

          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<div>Not Found</div>} />
        </Routes>
      </main>
      <footer className="py-8 text-center text-foreground-500">
        © {new Date().getFullYear()} vriskofiber.gr
      </footer>
    </div>
  );
}

function SiteNavbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [elevated, setElevated] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setElevated(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (to: string) => pathname === to;
  const isProvidersActive = pathname.startsWith("/providers/");

  const nav = [
    { to: "/", label: "Αρχική" },
    { to: "/compare", label: "Έλεγχος Διαθεσιμότητας" },
    // providers handled via dropdown
    { to: "/about", label: "Σχετικά" },
  ];

  return (
    <Navbar
      maxWidth="full"
      isBordered={elevated}
      onMenuOpenChange={setIsMenuOpen}
      className={`sticky top-0 z-50 bg-content1/70 backdrop-blur supports-[backdrop-filter]:bg-content1/60 ${
        elevated ? "border-b border-default-200 shadow-sm" : ""
      }`}
    >
      {/* Left: hamburger (mobile) */}
      <NavbarContent className="sm:hidden" justify="start">
        <NavbarMenuToggle aria-label={isMenuOpen ? "Close menu" : "Open menu"} />
      </NavbarContent>

      {/* Center: brand (mobile) */}
      <NavbarContent justify="center" className="sm:hidden">
        <NavbarBrand>
          <RouterLink to="/" className="font-semibold tracking-tight">
            vriskofiber<span className="text-primary">.gr</span>
          </RouterLink>
        </NavbarBrand>
      </NavbarContent>

      {/* Right: primary CTA (mobile) */}
      <NavbarContent justify="end" className="sm:hidden">
        <NavbarItem>
          <Button as={RouterLink} to="/compare" color="primary" size="sm" variant="solid">
            Start
          </Button>
        </NavbarItem>
      </NavbarContent>

      {/* Desktop: brand (left) */}
      <NavbarContent justify="start" className="hidden sm:flex">
        <NavbarBrand>
          <RouterLink to="/" className="font-semibold tracking-tight flex items-center gap-2 leading-none">
            <span>
              vriskofiber<span className="text-primary">.gr</span>
            </span>
            <BetaBadge />
          </RouterLink>
        </NavbarBrand>
      </NavbarContent>

      {/* Desktop: main nav (center) */}
      <NavbarContent justify="center" className="hidden md:flex">
        {nav
          .filter((item) => item.to !== "/about")
          .map((item) => (
            <NavbarItem key={item.to}>
              <Link
                as={RouterLink}
                to={item.to}
                color={isActive(item.to) ? "primary" : "foreground"}
                aria-current={isActive(item.to) ? "page" : undefined}
                className={`transition-colors ${isActive(item.to) ? "font-medium" : ""}`}
              >
                {item.label}
              </Link>
            </NavbarItem>
          ))}

        {/* Providers dropdown (desktop) */}
        <NavbarItem>
          <Dropdown placement="bottom" offset={8}>
            <DropdownTrigger>
              <button
                type="button"
                className={`bg-transparent border-0 p-0 text-base leading-none transition-colors hover:text-primary
                  ${isProvidersActive ? "text-primary font-medium" : "text-foreground"}`}
              >
                Πάροχοι <span className="ml-1">▾</span>
              </button>
            </DropdownTrigger>

            <DropdownMenu
              aria-label="Πάροχοι Internet"
              className="min-w-[260px]"
              itemClasses={{ base: "gap-2" }}
              onAction={(key) => {
                const p = PROVIDERS.find((x) => x.key === key);
                if (p) navigate(p.to);
              }}
            >
              {PROVIDERS.map((p) => (
                <DropdownItem
                  key={p.key}
                  startContent={
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-content2">
                      <img src={p.logo} alt={p.label} className="h-4 w-4 object-contain" />
                    </span>
                  }
                  endContent={
                    <Chip size="sm" color={p.color} variant="flat" className="ml-2 capitalize">
                      {p.label.split(" ")[0]}
                    </Chip>
                  }
                  className={`${pathname === p.to ? "text-primary font-medium" : ""}`}
                  textValue={p.label}
                >
                  {p.label}
                </DropdownItem>
              ))}
            </DropdownMenu>
          </Dropdown>
        </NavbarItem>

        {/* About link for balance */}
        <NavbarItem>
          <Link
            as={RouterLink}
            to="/about"
            color={isActive("/about") ? "primary" : "foreground"}
            aria-current={isActive("/about") ? "page" : undefined}
            className={`transition-colors ${isActive("/about") ? "font-medium" : ""}`}
          >
            Σχετικά
          </Link>
        </NavbarItem>
      </NavbarContent>

      {/* Desktop: right CTA */}
      <NavbarContent justify="end" className="hidden sm:flex">
        <NavbarItem className="hidden sm:flex">
          <Link as={RouterLink} to="/about" color="foreground">
            How it works
          </Link>
        </NavbarItem>
        <NavbarItem>
          <Button as={RouterLink} to="/compare" color="primary" variant="flat">
            Start comparing
          </Button>
        </NavbarItem>
      </NavbarContent>

      {/* Mobile slide-out menu */}
      <NavbarMenu>
        <div className="mt-2">
          {/* Primary nav (no dropdown here) */}
          {[
            { to: "/", label: "Αρχική" },
            { to: "/compare", label: "Έλεγχος Διαθεσιμότητας" },
            { to: "/about", label: "Σχετικά" },
          ].map((item) => (
            <NavbarMenuItem key={item.to}>
              <Link
                as={RouterLink}
                to={item.to}
                color="foreground"
                size="lg"
                className={`block w-full rounded-xl px-2 py-3 ${
                  pathname === item.to ? "text-primary font-medium" : ""
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {item.label}
              </Link>
            </NavbarMenuItem>
          ))}
        </div>

        {/* Providers section (mobile) */}
        <div className="mt-4 px-2">
          <div className="px-2 pb-2 text-tiny uppercase tracking-wide text-foreground-500">
            Πάροχοι
          </div>
          <div className="rounded-2xl border border-default-200 bg-content1 p-2">
            {PROVIDERS.map((p, idx) => (
              <div key={p.key}>
                <Link
                  as={RouterLink}
                  to={p.to}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 ${
                    pathname === p.to ? "bg-content2 text-primary" : "hover:bg-content2"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-content2">
                    <img src={p.logo} alt={p.label} className="h-4 w-4 object-contain" />
                  </span>
                  <span className="flex-1">{p.label}</span>
                  <Chip size="sm" color={p.color} variant="flat" className="capitalize">
                    {p.label.split(" ")[0]}
                  </Chip>
                </Link>
                {idx < PROVIDERS.length - 1 && <Divider className="my-1 opacity-50" />}
              </div>
            ))}
          </div>
        </div>

        {/* Mobile CTA */}
        <div className="mt-3 p-2">
          <Button
            as={RouterLink}
            to="/compare"
            color="primary"
            className="w-full"
            onPress={() => setIsMenuOpen(false)}
          >
            Start comparing
          </Button>
        </div>
      </NavbarMenu>
    </Navbar>
  );
}