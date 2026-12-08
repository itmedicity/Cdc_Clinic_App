import React, { lazy, Suspense, useLayoutEffect } from "react";
import "./App.css";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ToastContainer } from "react-toastify";
import ErrorElement from "./Views/Pages/ErrorElement";
import ProtectedRoute from "./routes/ProtectedRoute";
import { AuthProvider } from "./Context/AuthProvider";
import CustomBackDropWithOutState from "./components/CustomBackDropWithOutState";
import RoootLayouts from "./routes/RoootLayouts";

const Home = lazy(() => import("./Views/Home/Home"));
const SidebarMenus = lazy(() => import("./Views/CDC/MenusView/SidebarMenus"));
const StandaloneTokenTvPage = lazy(() => import("./Views/CDC/TokenTvDisplay/StandaloneTokenTvPage"));

const routes = createBrowserRouter([
  {
    path: "/",
    element: (
      <Suspense fallback={<div>Loading...</div>}>
        <RoootLayouts />
      </Suspense>
    ),
    children: [],
    errorElement: <ErrorElement />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/Home",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading Home..." />}>
            <Home />
          </Suspense>
        ),
      },
      {
        path: "/tokentv",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading Token TV Display..." />}>
            <StandaloneTokenTvPage />
          </Suspense>
        ),
      },
      {
        path: "/token-tv-display",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading Token TV Display..." />}>
            <StandaloneTokenTvPage />
          </Suspense>
        ),
      },
      {
        path: "/doctor-view",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading Doctor View..." />}>
            <SidebarMenus initialMenu="doctor_view" />
          </Suspense>
        ),
      },
      {
        path: "/therapist-view",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading Therapist View..." />}>
            <SidebarMenus initialMenu="therapist_view" />
          </Suspense>
        ),
      },
      {
        path: "/call-token",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading Call Token Console..." />}>
            <SidebarMenus initialMenu="call_token" />
          </Suspense>
        ),
      },
      {
        path: "/token-tv",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading Token TV Display..." />}>
            <SidebarMenus initialMenu="token_tv" />
          </Suspense>
        ),
      },
      {
        path: "/assessment-form",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading Assessment Form..." />}>
            <SidebarMenus initialMenu="assessment_form" />
          </Suspense>
        ),
      },
      {
        path: "/dev-assessment",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading Dev Assessment..." />}>
            <SidebarMenus initialMenu="dev_assessment" />
          </Suspense>
        ),
      },
      {
        path: "/assessment-follow-up",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading Assessment Follow-Up..." />}>
            <SidebarMenus initialMenu="assessment_follow_up" />
          </Suspense>
        ),
      },
      {
        path: "/overall-summary",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading Overall Assessment Summary..." />}>
            <SidebarMenus initialMenu="overall_summary" />
          </Suspense>
        ),
      },
      {
        path: "/standardized-scales",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading Scales..." />}>
            <SidebarMenus initialMenu="standardized_scales" />
          </Suspense>
        ),
      },
      {
        path: "/denver-ii",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading Denver II..." />}>
            <SidebarMenus initialMenu="denver_ii" />
          </Suspense>
        ),
      },
      {
        path: "/lest",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading LEST..." />}>
            <SidebarMenus initialMenu="lest" />
          </Suspense>
        ),
      },
      {
        path: "/tdsc",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading TDSC..." />}>
            <SidebarMenus initialMenu="tdsc" />
          </Suspense>
        ),
      },
      {
        path: "/mchat-r",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading M-CHAT-R..." />}>
            <SidebarMenus initialMenu="mchat_r" />
          </Suspense>
        ),
      },
      {
        path: "/vsms",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading VSMS..." />}>
            <SidebarMenus initialMenu="vsms" />
          </Suspense>
        ),
      },
      {
        path: "/tabc",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading TABC..." />}>
            <SidebarMenus initialMenu="tabc" />
          </Suspense>
        ),
      },
      {
        path: "/growth-charts",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading Growth Charts..." />}>
            <SidebarMenus initialMenu="growth_charts" />
          </Suspense>
        ),
      },
      {
        path: "/settings",
        element: (
          <Suspense fallback={<CustomBackDropWithOutState message="Loading Settings..." />}>
            <SidebarMenus initialMenu="settings" />
          </Suspense>
        ),
      },
    ],
    errorElement: <ErrorElement />,
  },
]);

const queryClient = new QueryClient();

function App() {
  useLayoutEffect(() => {
    document.body.classList.add("light");
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ToastContainer />
      <AuthProvider>
        <Suspense fallback={<CustomBackDropWithOutState message={"Loading..."} />}>
          <QueryClientProvider client={queryClient}>
            <RouterProvider router={routes} />
          </QueryClientProvider>
        </Suspense>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
