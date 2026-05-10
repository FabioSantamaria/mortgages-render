import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Slider } from '../components/ui/slider'
import { mixedMortgage } from '../lib/api'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function MixedMortgage() {
  const [formData, setFormData] = useState({
    capital: 200000,
    tasa_fija: 2.0,
    tasa_variable: 1.5,
    plazo_anos: 30,
    anos_fijos: 10,
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await mixedMortgage(formData)
      setResult(data)
    } catch (error) {
      console.error('Error:', error)
    }
    setLoading(false)
  }

  const chartData = result?.simulacion?.map((row, index) => ({
    mes: row.Mes,
    cuota: row.Cuota_mensual,
    intereses: row.Intereses_mensuales,
    amortizacion: row.Amortizacion_mensual,
  })) || []

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">📊 Simulación de Hipoteca Mixta</h1>
      
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Parámetros de la Hipoteca Mixta</CardTitle>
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
                <Label htmlFor="tasa_fija">Tasa Fija (%)</Label>
                <Input
                  id="tasa_fija"
                  type="number"
                  step="0.1"
                  value={formData.tasa_fija}
                  onChange={(e) => setFormData({ ...formData, tasa_fija: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label htmlFor="tasa_variable">Tasa Variable (%)</Label>
                <Input
                  id="tasa_variable"
                  type="number"
                  step="0.1"
                  value={formData.tasa_variable}
                  onChange={(e) => setFormData({ ...formData, tasa_variable: Number(e.target.value) })}
                />
              </div>
              <div>
                <Label htmlFor="plazo">Plazo Total (años)</Label>
                <Input
                  id="plazo"
                  type="number"
                  value={formData.plazo_anos}
                  onChange={(e) => setFormData({ ...formData, plazo_anos: Number(e.target.value) })}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="anos_fijos">
                Años con Tasa Fija: {formData.anos_fijos}
              </Label>
              <Slider
                id="anos_fijos"
                min={1}
                max={formData.plazo_anos - 1}
                step={1}
                value={formData.anos_fijos}
                onChange={(value) => setFormData({ ...formData, anos_fijos: value })}
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Calculando...' : 'Simular Hipoteca Mixta'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Evolución de la Hipoteca Mixta</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="mes" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="cuota" stroke="#3b82f6" name="Cuota Mensual" />
                  <Line type="monotone" dataKey="intereses" stroke="#ef4444" name="Intereses Mensuales" />
                  <Line type="monotone" dataKey="amortizacion" stroke="#22c55e" name="Amortización Mensual" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tabla de Amortización</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto max-h-96">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-background">
                    <tr className="border-b">
                      <th className="text-left p-2">Mes</th>
                      <th className="text-left p-2">Capital</th>
                      <th className="text-left p-2">Cuota</th>
                      <th className="text-left p-2">Intereses</th>
                      <th className="text-left p-2">Amortización</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.simulacion.map((row, index) => (
                      <tr key={index} className="border-b">
                        <td className="p-2">{row.Mes}</td>
                        <td className="p-2">{row.Capital_pendiente.toFixed(2)} €</td>
                        <td className="p-2">{row.Cuota_mensual.toFixed(2)} €</td>
                        <td className="p-2">{row.Intereses_mensuales.toFixed(2)} €</td>
                        <td className="p-2">{row.Amortizacion_mensual.toFixed(2)} €</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
