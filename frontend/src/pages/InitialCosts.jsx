import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Slider } from '../components/ui/slider'
import { initialCosts } from '../lib/api'

export default function InitialCosts() {
  const [formData, setFormData] = useState({
    precio_vivienda: 300000,
    porcentaje_entrada: 20,
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await initialCosts(formData)
      setResult(data)
    } catch (error) {
      console.error('Error:', error)
    }
    setLoading(false)
  }

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">💸 Estimación de Costes Iniciales</h1>
      
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Parámetros de la Compra</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="precio">Precio de la Vivienda (€)</Label>
              <Input
                id="precio"
                type="number"
                value={formData.precio_vivienda}
                onChange={(e) => setFormData({ ...formData, precio_vivienda: Number(e.target.value) })}
              />
            </div>

            <div>
              <Label htmlFor="entrada">
                Porcentaje de Entrada: {formData.porcentaje_entrada}%
              </Label>
              <Slider
                id="entrada"
                min={10}
                max={50}
                step={1}
                value={formData.porcentaje_entrada}
                onChange={(value) => setFormData({ ...formData, porcentaje_entrada: value })}
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Calculando...' : 'Calcular Costes Iniciales'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Entrada Necesaria</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {result.entrada?.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Capital del Préstamo</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {result.capital_prestamo?.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">ITP/IVA</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {result.itp_iva?.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Notaría y Registro</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {result.notaria_registro?.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Gestoría</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {result.gestoria?.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Tasación</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {result.tasacion?.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
              </p>
            </CardContent>
          </Card>
          <Card className="col-span-2 bg-primary/10">
            <CardHeader>
              <CardTitle className="text-sm">Total Costes Iniciales</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary">
                {result.total_costes?.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
