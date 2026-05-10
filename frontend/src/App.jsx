import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import { Home, Calculator, TrendingUp, DollarSign, BarChart3, PieChart, FileText, Building2 } from 'lucide-react'
import Simulation from './pages/Simulation'
import MaxPrice from './pages/MaxPrice'
import EarlyPayments from './pages/EarlyPayments'
import MonteCarlo from './pages/MonteCarlo'
import MixedMortgage from './pages/MixedMortgage'
import Comparison from './pages/Comparison'
import InitialCosts from './pages/InitialCosts'
import { Button } from './components/ui/button'

function NavItem({ to, icon: Icon, children }) {
  const location = useLocation()
  const isActive = location.pathname === to
  
  return (
    <Link to={to}>
      <Button
        variant={isActive ? "secondary" : "ghost"}
        className="w-full justify-start"
      >
        <Icon className="mr-2 h-4 w-4" />
        {children}
      </Button>
    </Link>
  )
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background">
        <div className="flex">
          <aside className="w-64 min-h-screen border-r bg-card p-4">
            <div className="mb-6">
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <Home className="h-6 w-6" />
                Calculadora
              </h1>
              <p className="text-sm text-muted-foreground mt-1">Hipotecas Avanzada</p>
            </div>
            <nav className="space-y-2">
              <NavItem to="/simulation" icon={Calculator}>Simulación Fija</NavItem>
              <NavItem to="/early-payments" icon={TrendingUp}>Amortizaciones</NavItem>
              <NavItem to="/monte-carlo" icon={BarChart3}>Variable (Monte Carlo)</NavItem>
              <NavItem to="/mixed-mortgage" icon={PieChart}>Mixta</NavItem>
              <NavItem to="/comparison" icon={FileText}>Comparación</NavItem>
              <NavItem to="/initial-costs" icon={DollarSign}>Costes Iniciales</NavItem>
              <NavItem to="/max-price" icon={Building2}>Máximo Precio</NavItem>
            </nav>
          </aside>
          <main className="flex-1 p-8">
            <Routes>
              <Route path="/" element={<Simulation />} />
              <Route path="/simulation" element={<Simulation />} />
              <Route path="/early-payments" element={<EarlyPayments />} />
              <Route path="/monte-carlo" element={<MonteCarlo />} />
              <Route path="/mixed-mortgage" element={<MixedMortgage />} />
              <Route path="/comparison" element={<Comparison />} />
              <Route path="/initial-costs" element={<InitialCosts />} />
              <Route path="/max-price" element={<MaxPrice />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  )
}

export default App
