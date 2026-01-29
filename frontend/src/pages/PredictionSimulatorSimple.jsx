import React, { useState } from 'react'
import axios from 'axios'

export function PredictionSimulatorSimple() {
  console.log('=== PREDICTION SIMULATOR COMPONENT RENDERED ===')
  
  const [loading, setLoading] = useState(false)
  const [prediction, setPrediction] = useState(null)
  const [error, setError] = useState(null)

  const runPrediction = async () => {
    console.log('=== SIMPLE PREDICTION TEST ===')
    console.log('Loading state before:', loading)
    
    setLoading(true)
    setError(null)
    setPrediction(null)
    
    console.log('Loading state set to true')

    try {
      const testData = {
        company_size: 'SMB',
        industry: 'Technology',
        contract_type: 'Annual',
        contract_duration_months: 12,
        renewal_history_count: 2,
        avg_login_frequency: 15,
        avg_session_duration: 45,
        feature_adoption_rate: 70,
        inactive_days_last_30: 3,
        license_utilization_pct: 80,
        support_tickets_raised: 2,
        avg_ticket_resolution_time: 24,
        csat_score: 4.0,
        nps_score: 2,
        onboarding_completed: true,
        monthly_revenue: 2000,
        discount_applied: 5,
        payment_delays_count: 1
      }
      
      console.log('Sending request...')
      const response = await axios.post('/api/predict-renewal', testData)
      console.log('Response received:', response.data)
      
      setPrediction(response.data.prediction)
    } catch (err) {
      console.error('Error:', err)
      setError(err.message)
    } finally {
      console.log('Setting loading to false')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark text-white p-8">
      <h1 className="text-3xl font-bold mb-8 text-red-500">Simple Prediction Simulator - TEST PAGE</h1>
      
      <div className="mb-4 p-4 bg-gray-800 rounded border-2 border-yellow-500">
        <p className="text-yellow-400">Debug Info:</p>
        <p>Loading: {loading ? 'YES' : 'NO'}</p>
        <p>Prediction: {prediction ? 'YES' : 'NO'}</p>
        <p>Error: {error || 'NONE'}</p>
        <p className="text-green-400 mt-2">If you can see this page, the component is working!</p>
      </div>

      <button
        onClick={runPrediction}
        disabled={loading}
        className="px-6 py-3 bg-blue-600 text-white rounded disabled:opacity-50 text-lg"
      >
        {loading ? 'Predicting...' : 'Run Prediction'}
      </button>

      {prediction && (
        <div className="mt-8 p-4 bg-green-800 rounded">
          <h2 className="text-xl font-bold mb-4">Prediction Result:</h2>
          <pre>{JSON.stringify(prediction, null, 2)}</pre>
        </div>
      )}

      {error && (
        <div className="mt-8 p-4 bg-red-800 rounded">
          <h2 className="text-xl font-bold mb-4">Error:</h2>
          <p>{error}</p>
        </div>
      )}
    </div>
  )
}
