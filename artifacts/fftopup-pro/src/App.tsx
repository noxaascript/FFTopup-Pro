import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { PublicLayout } from "@/components/layouts/PublicLayout";
import { AdminLayout } from "@/components/layouts/admin-layout";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { AdminRoute } from "@/components/auth/admin-route";

// Public Pages
import Home from "./pages/home";
import TopUp from "./pages/topup";
import Checkout from "./pages/checkout";
import Payment from "./pages/payment";
import Invoice from "./pages/invoice";
import History from "./pages/history";
import Profile from "./pages/profile";
import Leaderboard from "./pages/leaderboard";
import Promo from "./pages/promo";
import NewsList from "./pages/news-list";
import NewsDetail from "./pages/news-detail";
import Notification from "./pages/notification";
import Contact from "./pages/contact";
import About from "./pages/about";
import FAQ from "./pages/faq";
import Support from "./pages/support";
import Privacy from "./pages/privacy";
import Terms from "./pages/terms";

// Auth
import Login from "./pages/login";
import Register from "./pages/register";
import ForgotPassword from "./pages/forgot-password";

// Admin
import AdminDashboard from "./pages/admin/dashboard";
import AdminUsers from "./pages/admin/users";
import AdminProducts from "./pages/admin/products";
import AdminCategories from "./pages/admin/categories";
import AdminVouchers from "./pages/admin/vouchers";
import AdminBanners from "./pages/admin/banners";
import AdminTransactions from "./pages/admin/transactions";
import AdminInvoices from "./pages/admin/invoices";
import AdminPayments from "./pages/admin/payments";
import AdminNews from "./pages/admin/news";
import AdminPromos from "./pages/admin/promos";
import AdminSettings from "./pages/admin/settings";
import AdminReviews from "./pages/admin/reviews";
import AdminLeaderboard from "./pages/admin/leaderboard";

// Placeholder for missing pages if any
const Placeholder = ({ name }: { name: string }) => (
  <div className="min-h-screen flex items-center justify-center p-8">
    <h1 className="text-2xl font-bold">{name} Page (Coming Soon)</h1>
  </div>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      {/* Auth Routes */}
      <Route path="/login"><Login /></Route>
      <Route path="/register"><Register /></Route>
      <Route path="/forgot-password"><ForgotPassword /></Route>

      {/* Admin Routes */}
      <Route path="/admin*">
        <AdminRoute>
          <AdminLayout>
            <Switch>
              <Route path="/admin"><AdminDashboard /></Route>
              <Route path="/admin/analytics"><AdminAnalytics /></Route>
              <Route path="/admin/users"><AdminUsers /></Route>
              <Route path="/admin/products"><AdminProducts /></Route>
              <Route path="/admin/categories"><AdminCategories /></Route>
              <Route path="/admin/vouchers"><AdminVouchers /></Route>
              <Route path="/admin/banners"><AdminBanners /></Route>
              <Route path="/admin/transactions"><AdminTransactions /></Route>
              <Route path="/admin/invoices"><AdminInvoices /></Route>
              <Route path="/admin/payments"><AdminPayments /></Route>
              <Route path="/admin/news"><AdminNews /></Route>
              <Route path="/admin/promos"><AdminPromos /></Route>
              <Route path="/admin/settings"><AdminSettings /></Route>
              <Route path="/admin/reviews"><AdminReviews /></Route>
              <Route path="/admin/leaderboard"><AdminLeaderboard /></Route>
            </Switch>
          </AdminLayout>
        </AdminRoute>
      </Route>

      {/* Public & Protected Routes */}
      <Route>
        <PublicLayout>
          <Switch>
            <Route path="/"><Home /></Route>
            <Route path="/topup"><TopUp /></Route>
            <Route path="/checkout"><Checkout /></Route>
            <Route path="/payment/:id"><Payment /></Route>
            <Route path="/invoice/:id"><Invoice /></Route>
            <Route path="/history"><ProtectedRoute><History /></ProtectedRoute></Route>
            <Route path="/leaderboard"><Leaderboard /></Route>
            <Route path="/promo"><Promo /></Route>
            <Route path="/news"><NewsList /></Route>
            <Route path="/news/:id"><NewsDetail /></Route>
            <Route path="/notification"><ProtectedRoute><Notification /></ProtectedRoute></Route>
            <Route path="/profile"><ProtectedRoute><Profile /></ProtectedRoute></Route>
            <Route path="/support"><Support /></Route>
            <Route path="/faq"><FAQ /></Route>
            <Route path="/about"><About /></Route>
            <Route path="/contact"><Contact /></Route>
            <Route path="/privacy"><Privacy /></Route>
            <Route path="/terms"><Terms /></Route>
            <Route><Placeholder name="Not Found" /></Route>
          </Switch>
        </PublicLayout>
      </Route>
    </Switch>
  );
}

// We need to import AdminAnalytics since we used it
import AdminAnalytics from "./pages/admin/analytics";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
