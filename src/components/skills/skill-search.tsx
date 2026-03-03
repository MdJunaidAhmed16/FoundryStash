"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { useSearch } from "@/lib/search/search-client";
import { Search, X, Loader2 } from "lucide-react";
import Link from "next/link";
import { useOnClickOutside } from "@/lib/utils/use-on-click-outside";

export function SearchBar() {
  const router = useRouter();
  const { query, results, isLoading, search, clear } = useSearch();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useOnClickOutside(containerRef, () => setOpen(false));

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && query.trim()) {
      router.push(`/skills?q=${encodeURIComponent(query)}`);
      setOpen(false);
    }
    if (e.key === "Escape") {
      clear();
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          type="search"
          placeholder="Search skills..."
          className="pl-8 pr-8 h-9"
          value={query}
          onChange={(e) => {
            search(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
        />
        {query && (
          <button
            onClick={() => { clear(); setOpen(false); }}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {isLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <X className="h-3.5 w-3.5" />
            )}
          </button>
        )}
      </div>

      {/* Dropdown results */}
      {open && query && results.length > 0 && (
        <div className="absolute top-full mt-1 w-full rounded-md border border-border bg-popover shadow-md z-50">
          <ul className="py-1 max-h-80 overflow-y-auto">
            {results.slice(0, 8).map((result) => (
              <li key={result.id}>
                <Link
                  href={`/skills/${result.slug}`}
                  onClick={() => { clear(); setOpen(false); }}
                  className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
                >
                  <span className="text-base">⚡</span>
                  <div className="min-w-0">
                    <div className="font-medium truncate">{result.displayName}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {result.description}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
            <li className="border-t border-border">
              <Link
                href={`/skills?q=${encodeURIComponent(query)}`}
                onClick={() => { clear(); setOpen(false); }}
                className="flex items-center justify-center gap-1 px-3 py-2 text-xs text-muted-foreground hover:text-foreground hover:bg-accent"
              >
                View all results for &quot;{query}&quot;
              </Link>
            </li>
          </ul>
        </div>
      )}

      {open && query && !isLoading && results.length === 0 && (
        <div className="absolute top-full mt-1 w-full rounded-md border border-border bg-popover shadow-md z-50 px-3 py-4 text-sm text-center text-muted-foreground">
          No skills found for &quot;{query}&quot;
        </div>
      )}
    </div>
  );
}
