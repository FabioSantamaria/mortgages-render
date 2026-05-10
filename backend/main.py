from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Optional
import pandas as pd
from modules.calculations import (
    cuota_mensual,
    maximo_precio_piso_segun_sueldo,
    simulacion_hipoteca_simple,
    simulacion_hipoteca_multiple_inyeccion,
    calcular_ahorro_intereses_multiple_inyeccion
)
from modules.monte_carlo import run_monte_carlo_simulation
from modules.mixed_mortgage import simulacion_hipoteca_mixta
from modules.cost_estimation import calcular_costes_iniciales_estimados
import os

app = FastAPI(title="Mortgage Calculator API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for React frontend
frontend_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend", "dist")
if os.path.exists(frontend_path):
    app.mount("/static", StaticFiles(directory=frontend_path), name="static")

# Catch-all route for SPA (exclude API routes)
@app.get("/{full_path:path}")
async def serve_spa(full_path: str):
    # Don't serve SPA for API routes
    if full_path.startswith("api/"):
        raise HTTPException(status_code=404, detail="Not Found")
    
    file_path = os.path.join(frontend_path, full_path)
    if os.path.isfile(file_path):
        return FileResponse(file_path)
    return FileResponse(os.path.join(frontend_path, "index.html"))

# Pydantic models
class MortgageInput(BaseModel):
    capital: float
    tasa: float
    plazo_anos: int

class MortgageSimulationInput(MortgageInput):
    pass

class MaxPriceInput(BaseModel):
    sueldo_neto: float
    relacion_cuota: float
    porcentaje_entrada: float
    tasa_interes: float
    plazo_anos: int

class InjectionInput(BaseModel):
    mes_inyeccion: int
    capital_inyectado: float
    tipo_inyeccion: Optional[str] = None

class EarlyPaymentsInput(BaseModel):
    capital: float
    tasa: float
    plazo_anos: int
    inyecciones: List[InjectionInput]

class MonteCarloInput(BaseModel):
    capital: float
    spread: float
    plazo_anos: int
    initial_euribor: float
    volatilidad: float
    simulaciones: int = 1000

class MixedMortgageInput(BaseModel):
    capital: float
    tasa_fija: float
    tasa_variable: float
    plazo_anos: int
    anos_fijos: int

class ComparisonInput(BaseModel):
    capital: float
    tasa1: float
    tasa2: float
    plazo_anos: int

class InitialCostsInput(BaseModel):
    precio_vivienda: float
    porcentaje_entrada: float

# Endpoints
@app.get("/")
async def root():
    return {"message": "Mortgage Calculator API"}

@app.post("/api/calculate-monthly-payment")
async def calculate_monthly_payment(input: MortgageInput):
    try:
        cuota = cuota_mensual(input.capital, input.tasa, input.plazo_anos * 12)
        return {"cuota_mensual": cuota}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/simulate-mortgage")
async def simulate_mortgage(input: MortgageSimulationInput):
    try:
        cuota = cuota_mensual(input.capital, input.tasa, input.plazo_anos * 12)
        
        df = simulacion_hipoteca_simple(
            input.capital, input.tasa, input.plazo_anos * 12, cuota
        )
        
        total_intereses = df['Intereses_mensuales'].sum()
        total_pagado = input.capital + total_intereses
        
        # Fill NaN values with 0 to avoid JSON serialization errors
        df = df.fillna(0)
        
        return {
            "cuota_mensual": cuota,
            "total_intereses": total_intereses,
            "total_pagado": total_pagado,
            "simulacion": df.to_dict(orient="records")
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/max-price")
async def calculate_max_price(input: MaxPriceInput):
    try:
        precio_maximo = maximo_precio_piso_segun_sueldo(
            input.sueldo_neto,
            input.relacion_cuota,
            input.porcentaje_entrada,
            input.tasa_interes,
            input.plazo_anos * 12
        )
        entrada_necesaria = precio_maximo * (input.porcentaje_entrada / 100)
        capital_prestamo = precio_maximo - entrada_necesaria
        cuota_mensual_calc = cuota_mensual(capital_prestamo, input.tasa_interes, input.plazo_anos * 12)
        
        return {
            "precio_maximo": precio_maximo,
            "entrada_necesaria": entrada_necesaria,
            "capital_prestamo": capital_prestamo,
            "cuota_mensual": cuota_mensual_calc
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/early-payments")
async def calculate_early_payments(input: EarlyPaymentsInput):
    try:
        cuota = cuota_mensual(input.capital, input.tasa, input.plazo_anos * 12)
        inyecciones_dict = [i.model_dump() for i in input.inyecciones]
        
        # Original simulation (without inyecciones)
        df_original = simulacion_hipoteca_multiple_inyeccion(
            input.capital, input.tasa, input.plazo_anos * 12, cuota, []
        )
        
        # Simulation with inyecciones
        df_con_inyecciones = simulacion_hipoteca_multiple_inyeccion(
            input.capital, input.tasa, input.plazo_anos * 12, cuota, inyecciones_dict
        )
        
        ahorro, intereses_sin, intereses_con = calcular_ahorro_intereses_multiple_inyeccion(
            input.capital, input.tasa, input.plazo_anos * 12, cuota, inyecciones_dict
        )
        
        # Fill NaN values with 0 to avoid JSON serialization errors
        df_original = df_original.fillna(0)
        df_con_inyecciones = df_con_inyecciones.fillna(0)
        
        return {
            "ahorro_intereses": ahorro,
            "intereses_sin_inyecciones": intereses_sin,
            "intereses_con_inyecciones": intereses_con,
            "simulacion_original": df_original.to_dict(orient="records"),
            "simulacion_con_inyecciones": df_con_inyecciones.to_dict(orient="records")
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/monte-carlo")
async def monte_carlo(input: MonteCarloInput):
    try:
        resultados = run_monte_carlo_simulation(
            input.capital,
            input.spread,
            input.plazo_anos,
            input.initial_euribor,
            "Gaussian",  # distribution_type
            input.simulaciones,
            [],  # inyecciones
            volatility=input.volatilidad
        )
        # Fill NaN values with 0 to avoid JSON serialization errors
        resultados = resultados.fillna(0)
        return {"resultados": resultados.to_dict(orient="records")}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/mixed-mortgage")
async def mixed_mortgage(input: MixedMortgageInput):
    try:
        # Generate a simple Euribor scenario for mixed mortgage
        euribor_scenario = [input.tasa_variable] * (input.plazo_anos * 12)
        df = simulacion_hipoteca_mixta(
            input.capital,
            input.tasa_fija,
            input.tasa_variable,  # spread
            input.plazo_anos * 12,
            input.anos_fijos * 12,
            euribor_scenario
        )
        # Fill NaN values with 0 to avoid JSON serialization errors
        df = df.fillna(0)
        return {"simulacion": df.to_dict(orient="records")}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/compare")
async def compare_mortgages(input: ComparisonInput):
    try:
        cuota1 = cuota_mensual(input.capital, input.tasa1, input.plazo_anos * 12)
        cuota2 = cuota_mensual(input.capital, input.tasa2, input.plazo_anos * 12)
        
        df1 = simulacion_hipoteca_simple(input.capital, input.tasa1, input.plazo_anos * 12, cuota1)
        df2 = simulacion_hipoteca_simple(input.capital, input.tasa2, input.plazo_anos * 12, cuota2)
        
        intereses1 = df1['Intereses_mensuales'].sum()
        intereses2 = df2['Intereses_mensuales'].sum()
        
        total1 = input.capital + intereses1
        total2 = input.capital + intereses2
        
        return {
            "cuota1": cuota1,
            "cuota2": cuota2,
            "intereses1": intereses1,
            "intereses2": intereses2,
            "total1": total1,
            "total2": total2,
            "diferencia": total2 - total1
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/initial-costs")
async def initial_costs(input: InitialCostsInput):
    try:
        entrada = input.precio_vivienda * (input.porcentaje_entrada / 100)
        capital_prestamo = input.precio_vivienda - entrada
        
        costes = calcular_costes_iniciales_estimados(capital_prestamo)
        
        return {
            "entrada": entrada,
            "capital_prestamo": capital_prestamo,
            "itp_iva": costes.get('ITP', 0) + costes.get('IVA', 0),
            "notaria_registro": costes.get('Notaria', 0) + costes.get('Registro', 0),
            "gestoria": costes.get('Gestoria', 0),
            "tasacion": costes.get('Tasacion', 0),
            "total_costes": sum(costes.values())
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
