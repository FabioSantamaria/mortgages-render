const API_BASE = import.meta.env.PROD ? '/api' : 'http://localhost:8000/api';

export async function calculateMonthlyPayment(data) {
  const response = await fetch(`${API_BASE}/calculate-monthly-payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function simulateMortgage(data) {
  const response = await fetch(`${API_BASE}/simulate-mortgage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function calculateMaxPrice(data) {
  const response = await fetch(`${API_BASE}/max-price`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function calculateEarlyPayments(data) {
  const response = await fetch(`${API_BASE}/early-payments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function monteCarlo(data) {
  const response = await fetch(`${API_BASE}/monte-carlo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function mixedMortgage(data) {
  const response = await fetch(`${API_BASE}/mixed-mortgage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function compareMortgages(data) {
  const response = await fetch(`${API_BASE}/compare`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function initialCosts(data) {
  const response = await fetch(`${API_BASE}/initial-costs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
}
