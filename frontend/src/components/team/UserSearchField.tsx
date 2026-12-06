"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { usersApi } from "@/lib/users";
import type { UserSearchResult } from "@/types/auth";

const DEBOUNCE_MS = 250;
const MIN_QUERY_LEN = 2;

interface UserSearchFieldProps {
  selected: UserSearchResult | null;
  onSelect: (user: UserSearchResult | null) => void;
  selfUser?: UserSearchResult | null;
}

function labelFor(user: UserSearchResult): string {
  return user.name?.trim() || user.email;
}

export function UserSearchField({
  selected,
  onSelect,
  selfUser,
}: UserSearchFieldProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<UserSearchResult[]>([]);
  const [highlight, setHighlight] = useState(0);

  const query = editing ? draft : selected ? labelFor(selected) : "";
  const searchText = editing ? draft.trim() : "";
  const canSearch = searchText.length >= MIN_QUERY_LEN;
  const visibleResults = canSearch ? results : [];

  useEffect(() => {
    if (!canSearch) {
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError(null);
      void usersApi
        .search(searchText)
        .then((rows) => {
          if (cancelled) return;
          setResults(rows);
          setHighlight(0);
          setOpen(true);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          setResults([]);
          setError(err instanceof Error ? err.message : "Search failed");
          setOpen(true);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, DEBOUNCE_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [canSearch, searchText]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const pick = (user: UserSearchResult) => {
    onSelect(user);
    setEditing(false);
    setDraft("");
    setOpen(false);
    setResults([]);
    setError(null);
  };

  const clearSelection = () => {
    onSelect(null);
    setEditing(false);
    setDraft("");
    setResults([]);
    setError(null);
    setOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!open || (visibleResults.length === 0 && !error)) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlight((index) =>
        visibleResults.length === 0
          ? 0
          : (index + 1) % visibleResults.length,
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlight((index) =>
        visibleResults.length === 0
          ? 0
          : (index - 1 + visibleResults.length) % visibleResults.length,
      );
    } else if (event.key === "Enter" && visibleResults[highlight]) {
      event.preventDefault();
      pick(visibleResults[highlight]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  const showEmpty =
    open &&
    !loading &&
    !error &&
    canSearch &&
    visibleResults.length === 0;

  return (
    <div ref={rootRef} className="flex w-full flex-col gap-1 text-sm">
      <div className="flex items-end justify-between gap-2">
        <span className="font-semibold text-[#172B4D]">Team member</span>
        {selfUser ? (
          <button
            type="button"
            className="text-xs font-medium text-[#0052CC] hover:underline"
            onClick={() => pick(selfUser)}
          >
            Add me
          </button>
        ) : null}
      </div>
      <div className="relative">
        <input
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            open && visibleResults[highlight]
              ? `${listId}-option-${highlight}`
              : undefined
          }
          className="w-full rounded-[3px] border border-[#DFE1E6] bg-white px-2 py-1.5 pr-14 text-sm text-[#172B4D] outline-none placeholder:text-[#A5ADBA] focus:border-[#4C9AFF] focus:ring-2 focus:ring-[#4C9AFF]/30"
          value={query}
          placeholder="Search by name or email"
          autoComplete="off"
          onChange={(event) => {
            const next = event.target.value;
            setEditing(true);
            setDraft(next);
            if (selected) {
              onSelect(null);
            }
            setOpen(true);
          }}
          onFocus={() => {
            if (canSearch || error || visibleResults.length > 0) {
              setOpen(true);
            }
          }}
          onKeyDown={onKeyDown}
        />
        {selected && !editing ? (
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-[#5E6C84] hover:text-[#172B4D]"
            onClick={clearSelection}
            aria-label="Clear selected user"
          >
            Clear
          </button>
        ) : null}

        {open &&
        canSearch &&
        (loading || error || showEmpty || visibleResults.length > 0) ? (
          <ul
            id={listId}
            role="listbox"
            className="absolute left-0 right-0 top-full z-20 mt-1 max-h-56 overflow-auto rounded-[3px] border border-[#DFE1E6] bg-white py-1 shadow-md"
          >
            {loading ? (
              <li className="px-3 py-2 text-xs text-[#5E6C84]">Searching…</li>
            ) : null}
            {error ? (
              <li className="px-3 py-2 text-xs text-[#DE350B]">{error}</li>
            ) : null}
            {showEmpty ? (
              <li className="px-3 py-2 text-xs text-[#5E6C84]">
                No users match “{searchText}”.
              </li>
            ) : null}
            {visibleResults.map((user, index) => (
              <li key={user.id} role="presentation">
                <button
                  type="button"
                  id={`${listId}-option-${index}`}
                  role="option"
                  aria-selected={index === highlight}
                  className={`flex w-full flex-col items-start px-3 py-2 text-left ${
                    index === highlight ? "bg-[#DEEBFF]" : "hover:bg-[#F4F5F7]"
                  }`}
                  onMouseEnter={() => setHighlight(index)}
                  onClick={() => pick(user)}
                >
                  <span className="font-medium text-[#172B4D]">
                    {labelFor(user)}
                  </span>
                  {user.name ? (
                    <span className="text-xs text-[#5E6C84]">{user.email}</span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <span className="text-xs text-[#5E6C84]">
        Type at least {MIN_QUERY_LEN} characters to search registered users.
      </span>
    </div>
  );
}
