import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Slider } from '../components/ui/slider'
import { calculateMaxPrice } from '../lib/api'

export default function MaxPrice() {
  const [formData, setFormData] = useState({
    sueldo_neto: 4000,
    relacion_cuota: 0.33,
    porcentaje_entrada: 20,
    tasa_interes: 2.0,
    plazo_anos: 30,
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await calculateMaxPrice(formData)
      setResult(data)
    } catch (error) {
      console.error('Error:', error)
    }
    setLoading(false)
  }

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">💰 Máximo Precio de Vivienda según Sueldo</h1>
      
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Parámetros de Cálculo</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label htmlFor="sueldo">Sueldo Neto Mensual (€)</Label>
                <Input
                  id="sueldo"
                  type="number"
                  value={formData.sueldo_neto}
                  onChange={(e) => setFormData({ ...formData, sueldo_neto: Number(e.target.value) })}
                />
              </div>
              <div>
                <Label htmlFor="tasa">Tasa de Interés Anual (%)</Label>
                <Input
                  id="tasa"
                  type="number"
                  step="0.1"
                  value={formData.tasa_interes}
                  onChange={(e) => setFormData({ ...formData, tasa_interes: Number(e.target.value) })}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="relacion">
                Porcentaje Máximo del Sueldo para la Cuota: {(formData.relacion_cuota * 100).toFixed(0)}%
              </Label>
              <Slider
                id="relacion"
                min={0.2}
                max={0.5}
                step={0.01}
                value={formData.relacion_cuota}
                onChange={(value) => setFormData({ ...formData, relacion_cuota: value })}
              />
            </div>

            <div>
              <Label htmlFor="entrada">
                Porcentaje de Entrada: {formData.porcentaje_entrada}%
              </Label>
              <Slider
                id="entrada"
                min={10}
                max={30}
                step={1}
                value={formData.porcentaje_entrada}
                onChange={(value) => setFormData({ ...formData, porcentaje_entrada: value })}
              />
            </div>

            <div>
              <Label htmlFor="plazo">
                Plazo del Préstamo (años): {formData.plazo_anos}
              </Label>
              <Slider
                id="plazo"
                min={10}
                max={40}
                step={1}
                value={formData.plazo_anos}
                onChange={(value) => setFormData({ ...formData, plazo_anos: value })}
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Calculando...' : 'Calcular Precio Máximo'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <>
          <Card className="mb-6 bg-primary/10">
            <CardHeader>
              <CardTitle className="text-2xl">Precio Máximo de Vivienda</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-primary">
                {result.precio_maximo.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
              </p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Entrada Necesaria</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {result.entrada_necesaria.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Capital del Préstamo</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {result.capital_prestamo.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Cuota Mensual</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {result.cuota_mensual.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
                </p>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
