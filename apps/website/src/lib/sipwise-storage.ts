import { useCallback, useSyncExternalStore } from "react";

export type SipwiseCollection = {
  id: string;
  name: string;
  recipeIds: string[];
};

export type SipwiseStoredV1 = {
  version: 1;
  favorites: string[];
  collections: SipwiseCollection[];
  myBarIngredientIds: string[];
};

const STORAGE_KEY = "sipwise_storage_v1";

const defaultState: SipwiseStoredV1 = {
  version: 1,
  favorites: [],
  collections: [],
  myBarIngredientIds: [],
};

function parse(raw: string | null): SipwiseStoredV1 {
  if (!raw) return { ...defaultState };
  try {
    const data = JSON.parse(raw) as Partial<SipwiseStoredV1>;
    if (data.version !== 1) return { ...defaultState };
    return {
      version: 1,
      favorites: Array.isArray(data.favorites) ? data.favorites : [],
      collections: Array.isArray(data.collections) ? data.collections : [],
      myBarIngredientIds: Array.isArray(data.myBarIngredientIds) ? data.myBarIngredientIds : [],
    };
  } catch {
    return { ...defaultState };
  }
}

function read(): SipwiseStoredV1 {
  if (typeof window === "undefined") return { ...defaultState };
  return parse(window.localStorage.getItem(STORAGE_KEY));
}

function write(next: SipwiseStoredV1) {
  snapshot = next;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("sipwise-storage"));
}

let snapshot = read();

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      snapshot = read();
      cb();
    }
  };
  const onCustom = () => {
    cb();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("sipwise-storage", onCustom);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("sipwise-storage", onCustom);
  };
}

function getSnapshot(): SipwiseStoredV1 {
  return snapshot;
}

function getServerSnapshot(): SipwiseStoredV1 {
  return { ...defaultState };
}

export function useSipwiseStorage() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setState = useCallback((updater: (prev: SipwiseStoredV1) => SipwiseStoredV1) => {
    const next = updater(snapshot);
    write(next);
  }, []);

  const toggleFavorite = useCallback(
    (recipeId: string) => {
      setState((prev) => {
        const has = prev.favorites.includes(recipeId);
        return {
          ...prev,
          favorites: has
            ? prev.favorites.filter((id) => id !== recipeId)
            : [...prev.favorites, recipeId],
        };
      });
    },
    [setState],
  );

  const toggleMyBar = useCallback(
    (ingredientId: string) => {
      setState((prev) => {
        const has = prev.myBarIngredientIds.includes(ingredientId);
        return {
          ...prev,
          myBarIngredientIds: has
            ? prev.myBarIngredientIds.filter((id) => id !== ingredientId)
            : [...prev.myBarIngredientIds, ingredientId],
        };
      });
    },
    [setState],
  );

  const addCollection = useCallback(
    (name: string) => {
      const id = crypto.randomUUID();
      setState((prev) => ({
        ...prev,
        collections: [...prev.collections, { id, name, recipeIds: [] }],
      }));
      return id;
    },
    [setState],
  );

  const renameCollection = useCallback(
    (id: string, name: string) => {
      setState((prev) => ({
        ...prev,
        collections: prev.collections.map((c) => (c.id === id ? { ...c, name } : c)),
      }));
    },
    [setState],
  );

  const removeCollection = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        collections: prev.collections.filter((c) => c.id !== id),
      }));
    },
    [setState],
  );

  const toggleRecipeInCollection = useCallback(
    (collectionId: string, recipeId: string) => {
      setState((prev) => ({
        ...prev,
        collections: prev.collections.map((c) => {
          if (c.id !== collectionId) return c;
          const has = c.recipeIds.includes(recipeId);
          return {
            ...c,
            recipeIds: has
              ? c.recipeIds.filter((id) => id !== recipeId)
              : [...c.recipeIds, recipeId],
          };
        }),
      }));
    },
    [setState],
  );

  return {
    state,
    toggleFavorite,
    toggleMyBar,
    addCollection,
    renameCollection,
    removeCollection,
    toggleRecipeInCollection,
  };
}
