import { ToastProvider } from '@/components/common/Toast'
import { AppShell } from '@/components/layout/AppShell'
import { DemoProvider } from '@/context/DemoContext'
import { ArchitectureAgent } from '@/pages/ArchitectureAgent'
import { ConstructionAgent } from '@/pages/ConstructionAgent'
import { Dashboard } from '@/pages/Dashboard'
import { Documents } from '@/pages/Documents'
import { LegalAgent } from '@/pages/LegalAgent'
import { MarketSalesAgent } from '@/pages/MarketSalesAgent'
import { OrchestrationAgent } from '@/pages/OrchestrationAgent'
import { Reports } from '@/pages/Reports'
import { TestingAgent } from '@/pages/TestingAgent'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

export default function App() {
  return (
    <ToastProvider>
      <DemoProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<Dashboard />} />
              <Route path="agents/orchestration" element={<OrchestrationAgent />} />
              <Route path="agents/legal" element={<LegalAgent />} />
              <Route path="agents/market" element={<MarketSalesAgent />} />
              <Route path="agents/architecture" element={<ArchitectureAgent />} />
              <Route path="agents/construction" element={<ConstructionAgent />} />
              <Route path="agents/testing" element={<TestingAgent />} />
              <Route path="documents" element={<Documents />} />
              <Route path="reports" element={<Reports />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </DemoProvider>
    </ToastProvider>
  )
}
