import { useEffect } from "react";
import {
  createBrowserRouter,
  Outlet,
  RouterProvider,
  useLocation,
} from "react-router";
import { HomePage } from "@/pages/HomePage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { PackPage } from "@/pages/PackPage";
import { PracticePage } from "@/pages/PracticePage";
import { ReviewPage } from "@/pages/ReviewPage";
import { ReviewPlayPage } from "@/pages/ReviewPlayPage";

function RootLayout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return <Outlet />;
}

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/packs/:packId", element: <PackPage /> },
      { path: "/practice/:packId/:levelId", element: <PracticePage /> },
      { path: "/review", element: <ReviewPage /> },
      { path: "/review/play", element: <ReviewPlayPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
