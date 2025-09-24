import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import ISOStandard from "./pages/ISOStandard";
import DocumentFirst from "./pages/DocumentFirst";
import Audit from "./pages/Audit";
import Training from "./pages/Training";
import Vault from "./pages/Vault";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/iso-standard" element={
            <ProtectedRoute>
              <Layout><ISOStandard /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/document-first" element={
            <ProtectedRoute>
              <Layout><DocumentFirst /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/audit" element={
            <ProtectedRoute>
              <Layout><Audit /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/training" element={
            <ProtectedRoute>
              <Layout><Training /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/vault" element={
            <ProtectedRoute>
              <Layout><Vault /></Layout>
            </ProtectedRoute>
          } />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
