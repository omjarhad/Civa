import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import AdminLayout from "./components/AdminLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ProtectedAdminRoute } from "./components/ProtectedAdminRoute";
import { ProtectedAgentRoute } from "./components/ProtectedAgentRoute";
import { ProtectedVRMRoute } from "./components/ProtectedVRMRoute";
import { LanguageProvider } from "./hooks/useLanguage";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import ISOStandard from "./pages/ISOStandard.tsx";
import DocumentFirst from "./pages/DocumentFirst";
import Audit from "./pages/Audit";
import AuditDetail from "./pages/AuditDetail";
import Training from "./pages/Training";
import Vault from "./pages/Vault";
import Subscription from "./pages/Subscription.tsx";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";
import VRMLogin from "./pages/VRMLogin";
import VRMDashboard from "./pages/VRMDashboard";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/iso-standard" element={
              <ProtectedRoute>
                <ProtectedAgentRoute requiredAgent="iso_standards">
                  <Layout><ISOStandard /></Layout>
                </ProtectedAgentRoute>
              </ProtectedRoute>
            } />
            <Route path="/document-first" element={
              <ProtectedRoute>
                <ProtectedAgentRoute requiredAgent="document_first">
                  <Layout><DocumentFirst /></Layout>
                </ProtectedAgentRoute>
              </ProtectedRoute>
            } />
            <Route path="/audit" element={
              <ProtectedRoute>
                <ProtectedAgentRoute requiredAgent="audit_buddy">
                  <Layout><Audit /></Layout>
                </ProtectedAgentRoute>
              </ProtectedRoute>
            } />
            <Route path="/audit/:cardId" element={
              <ProtectedRoute>
                <ProtectedAgentRoute requiredAgent="audit_buddy">
                  <Layout><AuditDetail /></Layout>
                </ProtectedAgentRoute>
              </ProtectedRoute>
            } />
            <Route path="/training" element={
              <ProtectedRoute>
                <ProtectedAgentRoute requiredAgent="training">
                  <Layout><Training /></Layout>
                </ProtectedAgentRoute>
              </ProtectedRoute>
            } />
            <Route path="/vault" element={
              <ProtectedRoute>
                <ProtectedAgentRoute requiredAgent="vault">
                  <Layout><Vault /></Layout>
                </ProtectedAgentRoute>
              </ProtectedRoute>
            } />
            <Route path="/subscription" element={
              <ProtectedRoute>
                <Layout><Subscription /></Layout>
              </ProtectedRoute>
            } />
            
            {/* Admin Routes */}
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={
              <ProtectedAdminRoute>
                <AdminLayout><Admin /></AdminLayout>
              </ProtectedAdminRoute>
            } />

            {/* VRM Routes */}
            <Route path="/vrm" element={<VRMLogin />} />
            <Route path="/vrm/dashboard" element={
              <ProtectedVRMRoute>
                <VRMDashboard />
              </ProtectedVRMRoute>
            } />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
