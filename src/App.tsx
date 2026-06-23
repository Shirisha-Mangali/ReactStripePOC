import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./store/store";
import RootLayout from "./layouts/RootLayout";
import LandingPage from "./pages/LandingPage";
import ModuleDetailPage from "./pages/ModuleDetailPage";
import TestDetailPage from "./pages/TestDetailPage";
import TestAttemptPage from "./pages/TestAttemptPage";
import ScoreReportPage from "./pages/ScoreReportPage";
import PurchasePage from "./pages/PurchasePage";
import PaymentSuccessPage from "./pages/PaymentSuccessPage";
import PaymentCancelPage from "./pages/PaymentCancelPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: "module/:slug", element: <ModuleDetailPage /> },
      { path: "module/:slug/test/:testId", element: <TestDetailPage /> },
      { path: "module/:slug/purchase", element: <PurchasePage /> },
      { path: "test/:testId/attempt", element: <TestAttemptPage /> },
      { path: "test/:testId/result", element: <ScoreReportPage /> },
      { path: "payment/success", element: <PaymentSuccessPage /> },
      { path: "payment/cancel", element: <PaymentCancelPage /> },
    ],
  },
]);

export default function App() {
  return (
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  );
}
