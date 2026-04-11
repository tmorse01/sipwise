import { createRootRoute, createRoute, createRouter, Outlet } from "@tanstack/react-router";

import { BottomNav } from "@/components/bottom-nav";
import { AdminSubmissionsRoute } from "@/routes/admin-submissions";
import { DrinkDetailRoute } from "@/routes/drink-detail";
import { DrinksListRoute } from "@/routes/drinks-list";
import { FavoritesRoute } from "@/routes/favorites";
import { HomeRoute } from "@/routes/home";
import { MyBarRoute } from "@/routes/my-bar";
import { SearchRoute } from "@/routes/search";
import { SubmitRoute } from "@/routes/submit";

const rootRoute = createRootRoute({
  component: () => (
    <div className="bg-background text-foreground min-h-svh lg:pl-56">
      <div className="mx-auto w-full max-w-lg px-4 pt-4 pb-24 md:max-w-3xl md:px-6 lg:max-w-5xl lg:px-8 lg:pb-10 xl:max-w-6xl 2xl:max-w-7xl">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomeRoute,
});

const drinksRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "drinks",
});

const drinksIndexRoute = createRoute({
  getParentRoute: () => drinksRoute,
  path: "/",
  component: DrinksListRoute,
});

const drinkDetailRoute = createRoute({
  getParentRoute: () => drinksRoute,
  path: "$drinkId",
  component: DrinkDetailRoute,
});

const searchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "search",
  component: SearchRoute,
});

const myBarRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "my-bar",
  component: MyBarRoute,
});

const favoritesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "favorites",
  component: FavoritesRoute,
});

const submitRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "submit",
  component: SubmitRoute,
});

const adminSubmissionsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "admin/submissions",
  component: AdminSubmissionsRoute,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  drinksRoute.addChildren([drinksIndexRoute, drinkDetailRoute]),
  searchRoute,
  myBarRoute,
  favoritesRoute,
  submitRoute,
  adminSubmissionsRoute,
]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
