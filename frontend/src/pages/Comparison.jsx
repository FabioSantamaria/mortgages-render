import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { compareMortgages } from '../lib/api'

export default function Comparison() {
  const [formData, setFormData] = useState({
    capital: 200000,
    tasa1: 2.0,
    tasa2: 2.5,
    plazo_anos: 30,
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await compareMortgages(formData)
      setResult(data)
    } catch (error) {
      console.error('Error:', error)
    }
    setLoading(false)
  }

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">📈 Comparación de Hipotecas</h1>
      
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Parámetros de Comparación</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="capital">Capital (€)</Label>
              <Input
                id="capital"
                type="number"
                value={formData.capital}
                onChange={(e) => setFormData({ ...formData, capital: Number(e.target.value) })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="tasa1">Tasa Hipoteca 1 (%)</Label>
                <Input
                  id="tasa1"
                  type="number"
                  step="0.1"
                  value={formData.tasa1}
                  onChange={(e) => setFormData({ ...formData, tasa1: Number(e.target.value) })}
                />
              </div>
              <div>
                <Label htmlFor="tasa2">Tasa Hipoteca 2 (%)</Label>
                <Input
                  id="tasa2"
                  type="number"
                  step="0.1"
                  value={formData.tasa2}
                  onChange={(e) => setFormData({ ...formData, tasa2: Number(e.target.value) })}
                />
              </div>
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

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Comparando...' : 'Comparar Hipotecas'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <div className="grid grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Hipoteca 1 ({formData.tasa1}%)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Cuota Mensual</p>
                <p className="text-2xl font-bold">{result.cuota1?.toFixed(2)} €</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Intereses</p>
                <p className="text-2xl font-bold">{result.intereses1?.toFixed(2)} €</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Pagado</p>
                <p className="text-2xl font-bold">{result.total1?.toFixed(2)} €</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Hipoteca 2 ({formData.tasa2}%)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Cuota Mensual</p>
                <p className="text-2xl font-bold">{result.cuota2?.toFixed(2)} €</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Intereses</p>
                <p className="text-2xl font-bold">{result.intereses2?.toFixed(2)} €</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Pagado</p>
                <p className="text-2xl font-bold">{result.total2?.toFixed(2)} €</p>
              </div>
            </CardContent>
          </Card>

          {result.diferencia && (
            <Card className="col-span-2 bg-primary/10">
              <CardHeader>
                <CardTitle>Diferencia Total</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-primary">
                  {result.diferencia.toFixed(2)} €
                </p>
                <p className="text-muted-foreground mt-2">
                  {result.diferencia > 0 
                    ? `La Hipoteca 1 es más cara por ${result.diferencia.toFixed(2)} €`
                    : `La Hipoteca 2 es más cara por ${Math.abs(result.diferencia).toFixed(2)} €`}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
