import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { calculateEarlyPayments } from '../lib/api'
import { Plus, Trash2 } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts'

export default function EarlyPayments() {
  const [formData, setFormData] = useState({
    capital: 200000,
    tasa: 2.5,
    plazo_anos: 30,
  })
  const [inyecciones, setInyecciones] = useState([])
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const addInyeccion = () => {
    setInyecciones([...inyecciones, { mes_inyeccion: 12, capital_inyectado: 5000, tipo_inyeccion: 'cuota' }])
  }

  const removeInyeccion = (index) => {
    setInyecciones(inyecciones.filter((_, i) => i !== index))
  }

  const updateInyeccion = (index, field, value) => {
    const updated = [...inyecciones]
    updated[index][field] = value
    setInyecciones(updated)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await calculateEarlyPayments({
        capital: formData.capital,
        tasa: formData.tasa,
        plazo_anos: formData.plazo_anos,
        inyecciones: inyecciones,
      })
      setResult(data)
    } catch (error) {
      console.error('Error:', error)
    }
    setLoading(false)
  }

  // Prepare comparison chart data
  const comparisonChartData = result?.simulacion_original?.map((row, index) => {
    const conInyeccion = result?.simulacion_con_inyecciones?.find(r => r.Mes === row.Mes)
    return {
      mes: row.Mes,
      cuotaOriginal: row.Cuota_mensual,
      cuotaConInyecciones: conInyeccion?.Cuota_mensual || 0,
      interesesOriginal: row.Intereses_mensuales,
      interesesConInyecciones: conInyeccion?.Intereses_mensuales || 0,
      amortizacionOriginal: row.Amortizacion_mensual,
      amortizacionConInyecciones: conInyeccion?.Amortizacion_mensual || 0,
      hasInyeccion: conInyeccion?.Inyeccion_capital > 0,
    }
  }) || []

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">🚀 Amortizaciones de Hipoteca Fija</h1>
      
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Parámetros de la Hipoteca</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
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
                <Label htmlFor="tasa">Tasa Anual (%)</Label>
                <Input
                  id="tasa"
                  type="number"
                  step="0.1"
                  value={formData.tasa}
                  onChange={(e) => setFormData({ ...formData, tasa: Number(e.target.value) })}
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

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label>Inyecciones de Capital Extra</Label>
                <Button type="button" variant="outline" size="sm" onClick={addInyeccion}>
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar
                </Button>
              </div>
              
              {inyecciones.map((inyeccion, index) => (
                <div key={index} className="grid grid-cols-4 gap-2 items-end">
                  <div>
                    <Label className="text-xs">Mes</Label>
                    <Input
                      type="number"
                      value={inyeccion.mes_inyeccion}
                      onChange={(e) => updateInyeccion(index, 'mes_inyeccion', Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Capital (€)</Label>
                    <Input
                      type="number"
                      value={inyeccion.capital_inyectado}
                      onChange={(e) => updateInyeccion(index, 'capital_inyectado', Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Tipo</Label>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={inyeccion.tipo_inyeccion}
                      onChange={(e) => updateInyeccion(index, 'tipo_inyeccion', e.target.value)}
                    >
                      <option value="cuota">Reducir Cuota</option>
                      <option value="plazo">Reducir Plazo</option>
                    </select>
                  </div>
                  <Button type="button" variant="destructive" size="sm" onClick={() => removeInyeccion(index)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Calculando...' : 'Calcular Amortización'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Ahorro en Intereses</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-green-600">
                  {result.ahorro_intereses.toFixed(2)} €
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Intereses Sin Inyecciones</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{result.intereses_sin_inyecciones.toFixed(2)} €</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Intereses Con Inyecciones</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{result.intereses_con_inyecciones.toFixed(2)} €</p>
              </CardContent>
            </Card>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Comparativa: Original vs Con Amortizaciones</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={comparisonChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="mes" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="cuotaOriginal" stroke="#3b82f6" strokeDasharray="5 5" name="Cuota (Original)" />
                  <Line type="monotone" dataKey="cuotaConInyecciones" stroke="#3b82f6" name="Cuota (Con Inyecciones)" />
                  <Line type="monotone" dataKey="amortizacionOriginal" stroke="#22c55e" strokeDasharray="5 5" name="Amortización (Original)" />
                  <Line type="monotone" dataKey="amortizacionConInyecciones" stroke="#22c55e" name="Amortización (Con Inyecciones)" />
                  <Line type="monotone" dataKey="interesesOriginal" stroke="#ef4444" strokeDasharray="5 5" name="Intereses (Original)" />
                  <Line type="monotone" dataKey="interesesConInyecciones" stroke="#ef4444" name="Intereses (Con Inyecciones)" />
                  {comparisonChartData.filter(d => d.hasInyeccion).map((d, i) => (
                    <ReferenceLine key={i} x={d.mes} stroke="#10b981" strokeWidth={2} label="Inyección" />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tabla de Amortización (Con Inyecciones)</CardTitle>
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
                      <th className="text-left p-2">Inyección</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.simulacion_con_inyecciones.map((row, index) => (
                      <tr key={index} className="border-b">
                        <td className="p-2">{row.Mes}</td>
                        <td className="p-2">{row.Capital_pendiente.toFixed(2)} €</td>
                        <td className="p-2">{row.Cuota_mensual.toFixed(2)} €</td>
                        <td className="p-2">{row.Intereses_mensuales.toFixed(2)} €</td>
                        <td className="p-2">{row.Amortizacion_mensual.toFixed(2)} €</td>
                        <td className="p-2">{row.Inyeccion_capital > 0 ? row.Inyeccion_capital.toFixed(2) + ' €' : '-'}</td>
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
