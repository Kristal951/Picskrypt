"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Search,
  X,
  Compass,
  House,
  Clock,
  Tag,
  Hash,
  Trash2,
  LogOut,
  User as UserIcon,
} from "lucide-react";

import { Poppins } from "next/font/google";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useUserStore } from "@/store/userStore";
import { isPlaceholderUsername } from "@/lib/username";
import Avatar from "./Avatar";

const brand = Poppins({
  subsets: ["latin"],
  weight: "600",
  display: "swap",
});

interface NavbarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  scrolled: boolean;
  suggestions?: string[];
}

type Mode = "desktop" | "mobile";

const RECENTS_KEY = "picskrypt_recent_searches_v1";
const MAX_RECENTS = 8;

function normalize(s: string) {
  return s.trim().toLowerCase();
}

function uniqByNormalized(list: string[]) {
  const seen = new Set<string>();
  const out: string[] = [];

  for (const item of list) {
    const n = normalize(item);

    if (!n || seen.has(n)) continue;

    seen.add(n);
    out.push(item.trim());
  }

  return out;
}

function saveRecents(list: string[]) {
  try {
    localStorage.setItem(
      RECENTS_KEY,
      JSON.stringify(list.slice(0, MAX_RECENTS))
    );
  } catch { }
}

function highlightMatch(text: string, query: string) {
  const q = query.trim();

  if (!q) return <>{text}</>;

  const idx = text.toLowerCase().indexOf(q.toLowerCase());

  if (idx === -1) return <>{text}</>;

  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + q.length);
  const after = text.slice(idx + q.length);

  return (
    <>
      {before}
      <span className="font-semibold text-indigo-600">
        {match}
      </span>
      {after}
    </>
  );
}

const handleOf = (u?: string | null) =>
  u && !isPlaceholderUsername(u) ? `@${u}` : null;

const Navbar = ({
  searchQuery,
  setSearchQuery,
  scrolled,
  suggestions = [],
}: NavbarProps) => {
  const router = useRouter();
  const pathname = usePathname();

  const user = useUserStore((s) => s.user);
  const logout = useUserStore((s) => s.logout);

  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [recents, setRecents] = useState<string[]>([]);

  const desktopWrapRef = useRef<HTMLDivElement>(null);
  const mobileWrapRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  const isExplorePage =
    pathname === "/explore" ||
    pathname.startsWith("/explore/");

  const navigation = isExplorePage
    ? {
      href: "/home",
      label: "Home",
      Icon: House,
    }
    : {
      href: "/explore",
      label: "Explore",
      Icon: Compass,
    };

  const NavigationIcon = navigation.Icon;

  const containerClass = useMemo(() => {
    if (!scrolled && !mobileSearchOpen) {
      return "bg-transparent py-3 border-b border-transparent";
    }

    return `
            bg-white/85
            backdrop-blur-2xl
            py-2
            border-b border-slate-200/60
            shadow-[0_4px_24px_rgba(15,23,42,0.06)]
        `;
  }, [scrolled, mobileSearchOpen]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(RECENTS_KEY);

      if (!raw) return;

      const parsed = JSON.parse(raw);

      if (Array.isArray(parsed)) {
        setRecents(
          uniqByNormalized(
            parsed.filter((x) => typeof x === "string")
          ).slice(0, MAX_RECENTS)
        );
      }
    } catch { }
  }, []);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;

      if (
        desktopWrapRef.current?.contains(target) ||
        mobileWrapRef.current?.contains(target)
      ) {
        return;
      }

      setOpen(false);
      setActiveIndex(-1);
    };

    document.addEventListener("pointerdown", onDown);

    return () =>
      document.removeEventListener("pointerdown", onDown);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", onDown);

    return () =>
      document.removeEventListener("pointerdown", onDown);
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setActiveIndex(-1);
        setMobileSearchOpen(false);
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!mobileSearchOpen) return;

    const t = setTimeout(() => {
      mobileInputRef.current?.focus();
    }, 80);

    return () => clearTimeout(t);
  }, [mobileSearchOpen]);

  const clearSearch = () => {
    setSearchQuery("");
    setActiveIndex(-1);
  };

  const closeNavigationMenus = () => {
    setSearchQuery("");
    setMobileSearchOpen(false);
    setOpen(false);
    setMenuOpen(false);
    setActiveIndex(-1);
  };

  const commitRecent = (q: string) => {
    const cleaned = q.trim();

    if (!cleaned) return;

    const next = uniqByNormalized([
      cleaned,
      ...recents,
    ]).slice(0, MAX_RECENTS);

    setRecents(next);
    saveRecents(next);
  };

  const clearRecents = () => {
    setRecents([]);
    saveRecents([]);
  };

  const onSelectSuggestion = (value: string, mode: Mode) => {
    setSearchQuery(value);
    commitRecent(value);
    setOpen(false);
    setActiveIndex(-1);

    if (mode === "mobile") {
      mobileInputRef.current?.blur();
    }
  };

  const onLogout = async () => {
    setMenuOpen(false);
    await logout();
    router.replace("/");
    router.refresh();
  };

  const filteredSuggestions = useMemo(() => {
    const q = normalize(searchQuery);

    const baseSuggestions = uniqByNormalized(
      suggestions
    ).slice(0, 50);

    if (!q) {
      return uniqByNormalized([
        ...recents,
        ...baseSuggestions,
      ]).slice(0, 10);
    }

    const fromRecents = recents.filter((r) =>
      normalize(r).includes(q)
    );

    const fromSuggestions = baseSuggestions.filter((s) =>
      normalize(s).includes(q)
    );

    return uniqByNormalized([
      ...fromRecents,
      ...fromSuggestions,
    ]).slice(0, 10);
  }, [searchQuery, recents, suggestions]);

  const showDropdown =
    open && (filteredSuggestions.length > 0 || recents.length > 0);

  const handleKeyDown =
    (mode: Mode) => (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        if (
          showDropdown &&
          activeIndex >= 0 &&
          activeIndex < filteredSuggestions.length
        ) {
          e.preventDefault();

          onSelectSuggestion(
            filteredSuggestions[activeIndex],
            mode
          );

          return;
        }

        if (searchQuery.trim()) {
          commitRecent(searchQuery);
        }

        setOpen(false);
        setActiveIndex(-1);

        if (mode === "mobile") {
          e.currentTarget.blur();
        }

        return;
      }

      if (e.key === "ArrowDown" && !showDropdown) {
        e.preventDefault();
        setOpen(true);
        return;
      }

      if (!showDropdown) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();

        setActiveIndex((i) =>
          Math.min(i + 1, filteredSuggestions.length - 1)
        );
      }

      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      }
    };

  const renderDropdown = (mode: Mode) => {
    if (!showDropdown) return null;

    const isDesktop = mode === "desktop";

    return (
      <div
        className={`
                    ${isDesktop ? "absolute" : ""}
                    z-50 mt-2 w-full
                    overflow-hidden rounded-2xl
                    border border-slate-200/70
                    bg-white/95 backdrop-blur-xl
                    shadow-[0_18px_50px_-25px_rgba(15,23,42,0.45)]
                `}
      >
        <div className="flex items-center justify-between px-4 py-3">
          <div className="text-xs font-semibold text-slate-500">
            {searchQuery.trim()
              ? "Suggestions"
              : "Recent searches"}
          </div>

          {recents.length > 0 && !searchQuery.trim() && (
            <button
              type="button"
              onClick={clearRecents}
              className="
                                flex items-center gap-1
                                text-xs font-semibold text-slate-500
                                transition-colors hover:text-slate-700
                            "
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>

        <div className="h-px bg-slate-200/60" />

        <ul
          id={`search-suggestions-${mode}`}
          role="listbox"
          className="max-h-72 overflow-y-auto overscroll-contain py-1"
        >
          {filteredSuggestions.map((item, idx) => {
            const isActive = idx === activeIndex;

            const isRecent = recents.some(
              (r) => normalize(r) === normalize(item)
            );

            return (
              <li key={`${item}-${idx}`} role="presentation">
                <button
                  type="button"
                  id={`suggestion-${mode}-${idx}`}
                  role="option"
                  aria-selected={isActive}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() =>
                    onSelectSuggestion(item, mode)
                  }
                  className={`
                                        flex w-full items-center gap-3
                                        px-4 py-3 text-left text-sm
                                        transition-colors
                                        ${isActive
                      ? "bg-indigo-50 text-slate-900"
                      : "text-slate-800 hover:bg-slate-50"
                    }
                                    `}
                >
                  <span className="shrink-0">
                    {isRecent ? (
                      <Clock className="h-4 w-4 text-slate-400" />
                    ) : searchQuery.trim().startsWith("#") ? (
                      <Hash className="h-4 w-4 text-slate-400" />
                    ) : (
                      <Tag className="h-4 w-4 text-slate-400" />
                    )}
                  </span>

                  <span className="flex-1 truncate">
                    {highlightMatch(item, searchQuery)}
                  </span>

                  {isRecent && (
                    <span className="text-[11px] font-semibold text-slate-400">
                      Recent
                    </span>
                  )}
                </button>
              </li>
            );
          })}

          {filteredSuggestions.length === 0 && (
            <li className="px-4 py-3 text-sm text-slate-500">
              No suggestions found.
            </li>
          )}
        </ul>
      </div>
    );
  };

  const renderSearch = (mode: Mode) => {
    const isDesktop = mode === "desktop";

    const inputRef = isDesktop
      ? desktopInputRef
      : mobileInputRef;

    return (
      <div
        ref={isDesktop ? desktopWrapRef : mobileWrapRef}
        className="relative"
      >
        <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">
          <Search
            className={`
                            h-4 w-4 transition-all duration-300
                            ${searchQuery
                ? "scale-110 text-indigo-600"
                : "text-slate-400"
              }
                        `}
          />
        </div>

        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label="Search pictures"
          aria-expanded={showDropdown}
          aria-controls={
            showDropdown
              ? `search-suggestions-${mode}`
              : undefined
          }
          aria-autocomplete="list"
          aria-activedescendant={
            showDropdown && activeIndex >= 0
              ? `suggestion-${mode}-${activeIndex}`
              : undefined
          }
          enterKeyHint="search"
          autoComplete="off"
          autoCapitalize="none"
          placeholder="Search categories, tags, or IDs..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown(mode)}
          className="
                        w-full rounded-full
                        border border-slate-200/70
                        bg-slate-100/80
                        py-3 pl-11 pr-11
                        text-sm font-medium text-slate-800
                        placeholder:text-slate-400
                        outline-none transition-all duration-200
                        focus:border-indigo-400
                        focus:bg-white
                        focus:ring-4 focus:ring-indigo-500/10
                    "
        />

        {searchQuery && (
          <button
            type="button"
            onClick={() => {
              clearSearch();
              inputRef.current?.focus();
              setOpen(true);
            }}
            className="
                            absolute right-2 top-1/2
                            -translate-y-1/2
                            rounded-full p-2
                            transition-colors hover:bg-slate-200/80
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-indigo-500/30
                        "
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5 text-slate-600" />
          </button>
        )}

        {renderDropdown(mode)}
      </div>
    );
  };

  return (
    <nav
      className={`
                fixed inset-x-0 top-0 z-50
                transition-all duration-300
                ${containerClass}
            `}
    >
      <div className="mx-auto w-full px-4 md:px-8">
        <div className="flex items-center justify-between gap-4">

          <div className="flex shrink-0 items-center">
            <Link
              href="/home"
              onClick={closeNavigationMenus}
              aria-label="Picskrypt, go home"
              className="
                                flex items-center rounded-2xl
                                transition-transform active:scale-[0.98]
                                focus-visible:outline-none
                                focus-visible:ring-4
                                focus-visible:ring-indigo-500/20
                            "
            >
              <img
                src="/assets/mark.svg"
                alt=""
                width={188}
                height={196}
                className="h-9 w-auto md:h-10"
              />

              <span
                aria-hidden="true"
                className={`
                                    ${brand.className}
                                    block select-none
                                    text-[23.5px] font-semibold
                                    leading-none tracking-[-0.012em]
                                    text-stone-900 md:text-[26px]
                                `}
              >
                <span className="relative inline-block">
                  ı

                  <span
                    className="
                                            absolute left-[0.14em] top-[0.058em]
                                            h-[0.182em] w-[0.182em]
                                            -translate-x-1/2
                                            rounded-full bg-amber-400
                                        "
                  />
                </span>
                cskrypt
              </span>
            </Link>
          </div>

          <div className="hidden max-w-xl flex-1 sm:block">
            {renderSearch("desktop")}
          </div>

          <div className="flex shrink-0 items-center gap-2 md:gap-3">
            <Link
              href={navigation.href}
              onClick={closeNavigationMenus}
              aria-label={`Go to ${navigation.label}`}
              className="
                                group inline-flex items-center justify-center
                                gap-2 rounded-full
                                border border-slate-200/80
                                bg-white/80
                                px-3 py-2.5
                                text-sm font-semibold text-slate-700
                                shadow-sm backdrop-blur-sm
                                transition-all duration-200
                                hover:border-indigo-200
                                hover:bg-indigo-50
                                hover:text-indigo-600
                                hover:shadow-md
                                active:scale-95
                                focus-visible:outline-none
                                focus-visible:ring-4
                                focus-visible:ring-indigo-500/20
                                md:px-4
                            "
            >
              <NavigationIcon
                className="
                                    h-5 w-5
                                    transition-transform duration-200
                                    group-hover:scale-110
                                "
              />

              <span className="hidden md:inline">
                {navigation.label}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((v) => !v);
                setOpen(false);
                setActiveIndex(-1);
                setMenuOpen(false);
              }}
              className={`
                                rounded-full p-2.5
                                transition-all active:scale-[0.98]
                                sm:hidden
                                ${mobileSearchOpen
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-700 hover:bg-slate-200/70"
                }
                                focus-visible:outline-none
                                focus-visible:ring-4
                                focus-visible:ring-indigo-500/20
                            `}
              aria-label={
                mobileSearchOpen
                  ? "Close search"
                  : "Open search"
              }
              aria-expanded={mobileSearchOpen}
            >
              {mobileSearchOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Search className="h-5 w-5" />
              )}
            </button>

            {!mounted ? (
              <div
                aria-hidden
                className="
                                    h-10 w-10 animate-pulse
                                    rounded-full bg-slate-200/70
                                "
              />
            ) : user ? (
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setMenuOpen((v) => !v)
                  }
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  aria-label="Account menu"
                  className="
                                        block rounded-full
                                        transition-transform active:scale-[0.98]
                                        focus-visible:outline-none
                                        focus-visible:ring-4
                                        focus-visible:ring-indigo-500/25
                                    "
                >
                  <Avatar
                    src={user.avatar}
                    name={user.name}
                    username={user.username}
                    seed={user.id}
                    size={40}
                  />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="
                                            absolute right-0 mt-3 w-56
                                            overflow-hidden rounded-2xl
                                            border border-slate-200/70
                                            bg-white/95 backdrop-blur-xl
                                            shadow-[0_18px_50px_-25px_rgba(15,23,42,0.45)]
                                        "
                  >
                    <div className="px-4 py-3">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {user.name || "Your account"}
                      </p>

                      {handleOf(user.username) && (
                        <p className="truncate text-xs text-slate-500">
                          {handleOf(user.username)}
                        </p>
                      )}
                    </div>

                    <div className="h-px bg-slate-200/60" />

                    <div className="py-1">
                      <Link
                        href={`/profile/${user.username || user.id
                          }`}
                        role="menuitem"
                        onClick={() =>
                          setMenuOpen(false)
                        }
                        className="
                                                    flex items-center gap-3
                                                    px-4 py-2.5
                                                    text-sm text-slate-800
                                                    transition-colors
                                                    hover:bg-slate-50
                                                "
                      >
                        <UserIcon className="h-4 w-4 text-slate-400" />
                        Profile
                      </Link>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={onLogout}
                        className="
                                                    flex w-full items-center gap-3
                                                    px-4 py-2.5
                                                    text-left text-sm text-slate-800
                                                    transition-colors
                                                    hover:bg-slate-50
                                                "
                      >
                        <LogOut className="h-4 w-4 text-slate-400" />
                        Log out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/auth"
                className="
                                    rounded-full bg-slate-900
                                    px-4 py-2.5
                                    text-sm font-semibold text-white
                                    transition-all
                                    hover:bg-slate-700
                                    active:scale-[0.98]
                                    focus-visible:outline-none
                                    focus-visible:ring-4
                                    focus-visible:ring-indigo-500/20
                                "
              >
                Log in
              </Link>
            )}
          </div>
        </div>

        <div
          className={`
                        overflow-hidden transition-all duration-300 sm:hidden
                        ${mobileSearchOpen
              ? "visible mt-3 max-h-[80vh] opacity-100"
              : "invisible mt-0 max-h-0 opacity-0"
            }
                    `}
        >
          {renderSearch("mobile")}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;