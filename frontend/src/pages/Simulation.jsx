import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { simulateMortgage } from '../lib/api'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function Simulation() {
  const [formData, setFormData] = useState({
    capital: 200000,
    tasa: 2.5,
    plazo_anos: 30,
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showTable, setShowTable] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await simulateMortgage(formData)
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
      <h1 className="text-3xl font-bold mb-6">📊 Simulación de Hipoteca Fija</h1>
      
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
            <div className="flex gap-4">
              <Button type="submit" disabled={loading}>
                {loading ? 'Calculando...' : 'Simular Hipoteca'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowTable(!showTable)}
              >
                {showTable ? 'Ocultar Tabla' : 'Mostrar Tabla'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {result && (
        <>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Cuota Mensual</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{result.cuota_mensual.toFixed(2)} €</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Total Intereses</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{result.total_intereses.toFixed(2)} €</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Total Pagado</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{result.total_pagado.toFixed(2)} €</p>
              </CardContent>
            </Card>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Evolución de la Hipoteca</CardTitle>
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

          {showTable && (
            <Card>
              <CardHeader>
                <CardTitle>Tabla de Amortización</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">Mes</th>
                        <th className="text-left p-2">Capital Pendiente</th>
                        <th className="text-left p-2">Cuota Mensual</th>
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
          )}
        </>
      )}
    </div>
  )
}
