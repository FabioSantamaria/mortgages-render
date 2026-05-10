import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Slider } from '../components/ui/slider'
import { monteCarlo } from '../lib/api'

export default function MonteCarlo() {
  const [formData, setFormData] = useState({
    capital: 200000,
    spread: 1.0,
    plazo_anos: 30,
    initial_euribor: 2.2,
    volatilidad: 0.5,
    simulaciones: 1000,
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await monteCarlo(formData)
      setResult(data)
    } catch (error) {
      console.error('Error:', error)
    }
    setLoading(false)
  }

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">🎲 Simulación de Hipoteca Variable (Monte Carlo)</h1>
      
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Parámetros de Simulación</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label htmlFor="capital">Capital (€)</Label>
                <Input
                  id="capital"
                  type="number"
                  value={formData.capital}
                  onChange={(e) => setFormData({ ...formData, capital: Number(e.target.value) })}
                />
              </div>
              <div>
                <Label htmlFor="spread">Spread sobre Euribor (%)</Label>
                <Input
                  id="spread"
                  type="number"
                  step="0.1"
                  value={formData.spread}
                  onChange={(e) => setFormData({ ...formData, spread: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label htmlFor="initial_euribor">Euribor Inicial (%)</Label>
                <Input
                  id="initial_euribor"
                  type="number"
                  step="0.1"
                  value={formData.initial_euribor}
                  onChange={(e) => setFormData({ ...formData, initial_euribor: Number(e.target.value) })}
                />
              </div>
              <div>
                <Label htmlFor="plazo">Plazo (años)</Label>
                <Input
                  id="plazo"
                  type="number"
                  value={formData.plazo_anos}
                  onChange={(e) => setFormData({ ...formData, plazo_anos: Number(e.target.value) })}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="volatilidad">
                Volatilidad: {formData.volatilidad}
              </Label>
              <Slider
                id="volatilidad"
                min={0.1}
                max={2.0}
                step={0.1}
                value={formData.volatilidad}
                onChange={(value) => setFormData({ ...formData, volatilidad: value })}
              />
            </div>

            <div>
              <Label htmlFor="simulaciones">
                Número de Simulaciones: {formData.simulaciones}
              </Label>
              <Slider
                id="simulaciones"
                min={100}
                max={5000}
                step={100}
                value={formData.simulaciones}
                onChange={(value) => setFormData({ ...formData, simulaciones: value })}
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Ejecutando Simulación...' : 'Ejecutar Monte Carlo'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle>Resultados de la Simulación</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Simulación completada con {formData.simulaciones} escenarios.
            </p>
            <div className="bg-muted p-4 rounded-lg">
              <pre className="text-sm overflow-x-auto">
                {JSON.stringify(result.resultados, null, 2)}
              </pre>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
