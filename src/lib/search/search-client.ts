"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import MiniSearch from "minisearch";

interface SearchDocument {
  id: string;
  slug: string;
  displayName: string;
  description: string;
  category: string;
  tags: string;
  skillType: string;
  downloadCount: number;
  ratingAvg: string | null;
}

interface SearchResult extends SearchDocument {
  score: number;
  match: Record<string, string[]>;
}

let cachedIndex: MiniSearch<SearchDocument> | null = null;
let indexLoading: Promise<MiniSearch<SearchDocument>> | null = null;

async function loadIndex(): Promise<MiniSearch<SearchDocument>> {
  if (cachedIndex) return cachedIndex;
  if (indexLoading) return indexLoading;

  indexLoading = fetch("/search-index.json")
    .then((res) => res.json())
    .then((data) => {
      cachedIndex = MiniSearch.loadJSON<SearchDocument>(JSON.stringify(data), {
        fields: ["displayName", "description", "tags", "category"],
        storeFields: [
          "id",
          "slug",
          "displayName",
          "description",
          "category",
          "tags",
          "skillType",
          "downloadCount",
          "ratingAvg",
        ],
        searchOptions: {
          boost: { displayName: 3, tags: 2, description: 1 },
          fuzzy: 0.2,
          prefix: true,
        },
      });
      return cachedIndex!;
    });

  return indexLoading;
}

export function useSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [indexReady, setIndexReady] = useState(false);
  const indexRef = useRef<MiniSearch<SearchDocument> | null>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    loadIndex().then((idx) => {
      indexRef.current = idx;
      setIndexReady(true);
    });
  }, []);

  const search = useCallback(
    (q: string) => {
      setQuery(q);
      clearTimeout(debounceTimer.current);

      if (!q.trim()) {
        setResults([]);
        return;
      }

      debounceTimer.current = setTimeout(() => {
        if (!indexRef.current) return;
        setIsLoading(true);
        try {
          const searchResults = indexRef.current.search(q) as unknown as SearchResult[];
          setResults(searchResults.slice(0, 20));
        } finally {
          setIsLoading(false);
        }
      }, 150);
    },
    []
  );

  const clear = useCallback(() => {
    setQuery("");
    setResults([]);
  }, []);

  return { query, results, isLoading, indexReady, search, clear };
}
