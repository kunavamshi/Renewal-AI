import React, { useState } from 'react'
import axios from 'axios'
import { 
  Sliders, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  RefreshCw,
  BarChart3,
  Activity
} from 'lucide-react'
import { motion } from 'framer-motion'

export function PredictionSimulator() {
  console.log('=== PREDICTION SIMULATOR COMPONENT MOUNTED ===')
  
  const [formData, setFormData] = useState({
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
  })
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(false)

  const industries = [
    'Technology', 'Healthcare', 'Finance', 'E-commerce', 'Manufacturing',
    'Education', 'Retail', 'Telecommunications', 'Energy', 'Transportation'
  ]

  const companySizes = ['Startup', 'SMB', 'Mid-Market', 'Enterprise']
  const contractTypes = ['Monthly', 'Annual', 'Multi-Year']

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (type === 'range' || type === 'number') ? parseFloat(value) : value
    }))
  }

  const runPrediction = async () => {
    // Reset loading state if stuck (double-click protection)
    if (loading) {
      console.log('Loading state stuck, resetting...')
      setLoading(false)
      return
    }
    
    console.log('=== STARTING PREDICTION ===')
    console.log('Form data:', formData)
    
    setLoading(true)
    setPrediction(null)

    try {
      // Validate required fields
      if (!formData.company_size || !formData.industry || !formData.contract_type) {
        throw new Error('Please fill in all required fields')
      }

      console.log('Sending prediction request with data:', formData)
      
      // Add proper headers for authentication
      const token = sessionStorage.getItem('access_token')
      if (!token) {
        throw new Error('Please login to use the prediction simulator')
      }

      const config = {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }

      const response = await axios.post('/predict-renewal', formData, config)
      console.log('Prediction response:', response.data)
      console.log('Prediction result:', response.data.prediction)
      
      if (!response.data.prediction) {
        throw new Error('No prediction data received')
      }

      setPrediction(response.data.prediction)
      console.log('✅ Prediction completed successfully')
    } catch (error) {
      console.error('❌ Prediction error:', error)
      console.error('❌ Error details:', error.response?.data)
      console.error('❌ Full error object:', error)
      
      // Show user-friendly error
      let errorMessage = 'Prediction failed'
      
      if (error.response?.status === 401) {
        errorMessage = 'Please login to use the prediction simulator'
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error
      } else if (error.message) {
        errorMessage = error.message
      }
      
      alert('Prediction failed: ' + errorMessage)
    } finally {
      console.log('=== ENDING PREDICTION ===')
      setLoading(false)
    }
  }

  const resetForm = () => {
    setLoading(false) // Reset loading state
    setFormData({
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
      csat_score: 4.2,
      nps_score: 7,
      onboarding_completed: true,
      monthly_revenue: 3000,
      discount_applied: 5,
      payment_delays_count: 1
    })
    setPrediction(null)
  }

  const getRiskBadgeClass = (risk) => {
    switch (risk) {
      case 'High': return 'risk-high'
      case 'Medium': return 'risk-medium'
      case 'Low': return 'risk-low'
      default: return ''
    }
  }

  const getRiskIcon = (risk) => {
    switch (risk) {
      case 'High': return <AlertTriangle className="w-6 h-6" />
      case 'Medium': return <AlertTriangle className="w-6 h-6" />
      case 'Low': return <CheckCircle className="w-6 h-6" />
      default: return null
    }
  }

  const getGaugeColor = (probability) => {
    if (probability >= 70) return 'from-green-500 to-green-600'
    if (probability >= 40) return 'from-yellow-500 to-yellow-600'
    return 'from-red-500 to-red-600'
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold gradient-text mb-2">Prediction Simulator</h1>
          <p className="text-gray-400">Test different scenarios and see how they impact renewal probability</p>
          
          {/* Debug indicator - Always visible for troubleshooting */}
          <div className="mt-2 p-2 bg-gray-800 rounded text-xs">
            <p className="text-yellow-400">Debug Info:</p>
            <p>Loading: {loading ? 'YES' : 'NO'} | Prediction: {prediction ? 'YES' : 'NO'}</p>
            <button 
              onClick={() => {
                console.log('Force resetting loading state')
                setLoading(false)
              }} 
              className="ml-2 px-2 py-1 bg-red-600 rounded text-white"
            >
              Force Reset Loading
            </button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Controls */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2 space-y-6"
          >
            {/* Company Settings */}
            <div className="card-glass">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <Sliders className="w-5 h-5 mr-2 text-primary" />
                Company Settings
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Company Size
                  </label>
                  <select
                    name="company_size"
                    value={formData.company_size}
                    onChange={handleChange}
                    className="input-glass w-full"
                  >
                    {companySizes.map(size => (
                      <option key={size} value={size}>{size}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Industry
                  </label>
                  <select
                    name="industry"
                    value={formData.industry}
                    onChange={handleChange}
                    className="input-glass w-full"
                  >
                    {industries.map(industry => (
                      <option key={industry} value={industry}>{industry}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Contract Type
                  </label>
                  <select
                    name="contract_type"
                    value={formData.contract_type}
                    onChange={handleChange}
                    className="input-glass w-full"
                  >
                    {contractTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Usage Metrics */}
            <div className="card-glass">
              <h3 className="text-lg font-semibold text-white mb-4">Usage Metrics</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-medium text-gray-300">
                      Login Frequency (per month)
                    </label>
                    <span className="text-primary font-medium">{formData.avg_login_frequency}</span>
                  </div>
                  <input
                    type="range"
                    name="avg_login_frequency"
                    min="1"
                    max="30"
                    step="1"
                    value={formData.avg_login_frequency}
                    onChange={handleChange}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-medium text-gray-300">
                      Session Duration (minutes)
                    </label>
                    <span className="text-primary font-medium">{formData.avg_session_duration}</span>
                  </div>
                  <input
                    type="range"
                    name="avg_session_duration"
                    min="5"
                    max="120"
                    step="5"
                    value={formData.avg_session_duration}
                    onChange={handleChange}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-medium text-gray-300">
                      Feature Adoption Rate (%)
                    </label>
                    <span className="text-primary font-medium">{formData.feature_adoption_rate}%</span>
                  </div>
                  <input
                    type="range"
                    name="feature_adoption_rate"
                    min="0"
                    max="100"
                    step="5"
                    value={formData.feature_adoption_rate}
                    onChange={handleChange}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-medium text-gray-300">
                      License Utilization (%)
                    </label>
                    <span className="text-primary font-medium">{formData.license_utilization_pct}%</span>
                  </div>
                  <input
                    type="range"
                    name="license_utilization_pct"
                    min="0"
                    max="100"
                    step="5"
                    value={formData.license_utilization_pct}
                    onChange={handleChange}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-medium text-gray-300">
                      Inactive Days (Last 30)
                    </label>
                    <span className="text-primary font-medium">{formData.inactive_days_last_30}</span>
                  </div>
                  <input
                    type="range"
                    name="inactive_days_last_30"
                    min="0"
                    max="30"
                    step="1"
                    value={formData.inactive_days_last_30}
                    onChange={handleChange}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Support & Satisfaction */}
            <div className="card-glass">
              <h3 className="text-lg font-semibold text-white mb-4">Support & Satisfaction</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-medium text-gray-300">
                      CSAT Score
                    </label>
                    <span className="text-primary font-medium">{formData.csat_score}</span>
                  </div>
                  <input
                    type="range"
                    name="csat_score"
                    min="1"
                    max="5"
                    step="0.1"
                    value={formData.csat_score}
                    onChange={handleChange}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-medium text-gray-300">
                      NPS Score
                    </label>
                    <span className="text-primary font-medium">{formData.nps_score}</span>
                  </div>
                  <input
                    type="range"
                    name="nps_score"
                    min="-10"
                    max="10"
                    step="1"
                    value={formData.nps_score}
                    onChange={handleChange}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-medium text-gray-300">
                      Support Tickets
                    </label>
                    <span className="text-primary font-medium">{formData.support_tickets_raised}</span>
                  </div>
                  <input
                    type="range"
                    name="support_tickets_raised"
                    min="0"
                    max="20"
                    step="1"
                    value={formData.support_tickets_raised}
                    onChange={handleChange}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    name="onboarding_completed"
                    checked={formData.onboarding_completed}
                    onChange={handleChange}
                    className="w-4 h-4 text-primary bg-gray-800 border-gray-600 rounded focus:ring-primary"
                  />
                  <label className="text-gray-300">Onboarding Completed</label>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4">
              <button
                onClick={runPrediction}
                disabled={loading}
                className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="spinner w-5 h-5 mr-2"></div>
                    Predicting...
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <Activity className="w-5 h-5 mr-2" />
                    Run Simulation
                  </div>
                )}
              </button>
              <button
                onClick={() => {
                  console.log('Force resetting loading state')
                  setLoading(false)
                  setPrediction(null)
                }}
                className="btn-secondary"
              >
                <RefreshCw className="w-5 h-5 mr-2" />
                Reset
              </button>
            </div>
          </motion.div>

          {/* Results */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {prediction ? (
              <>
                {/* Prediction Result */}
                <div className="card-glass">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2 text-primary" />
                    Prediction Result
                  </h3>
                  
                  <div className="text-center mb-6">
                    <div className="relative inline-flex items-center justify-center">
                      <div className={`w-32 h-32 rounded-full bg-gradient-to-br ${getGaugeColor(prediction.renewal_probability)} p-1`}>
                        <div className="w-full h-full rounded-full bg-dark flex items-center justify-center">
                          <div>
                            <div className="text-3xl font-bold gradient-text">
                              {prediction.renewal_probability.toFixed(1)}%
                            </div>
                            <div className="text-xs text-gray-400">Renewal</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-center mb-4">
                    <span className={`inline-flex items-center space-x-2 ${getRiskBadgeClass(prediction.risk_category)}`}>
                      {getRiskIcon(prediction.risk_category)}
                      <span className="font-semibold">{prediction.risk_category} Risk</span>
                    </span>
                  </div>
                </div>

                {/* Feature Importance */}
                {prediction && (
                  <div className="card-glass">
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                      <BarChart3 className="w-5 h-5 mr-2 text-primary" />
                      Key Factors
                    </h3>
                    <div className="space-y-3">
                      <div className="text-gray-400 text-sm">
                        Top factors influencing this prediction:
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-300">Monthly Revenue</span>
                          <span className="text-primary">High Impact</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-300">Login Frequency</span>
                          <span className="text-primary">High Impact</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-300">CSAT Score</span>
                          <span className="text-primary">Medium Impact</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-300">Feature Adoption</span>
                          <span className="text-primary">Medium Impact</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-300">Payment Delays</span>
                          <span className="text-primary">Low Impact</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="card-glass">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <Activity className="w-5 h-5 mr-2 text-primary" />
                  Prediction Results
                </h3>
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Activity className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-400 mb-4">
                    Adjust the parameters and click "Run Prediction" to see how different factors impact renewal probability.
                  </p>
                  <div className="space-y-2 text-left">
                    <div className="flex items-center space-x-2 text-sm text-gray-400">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span>Higher usage = Better renewal chances</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-400">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span>Good satisfaction scores help</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-400">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span>Too many support tickets hurt</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tips */}
            <div className="card-glass">
              <h3 className="text-lg font-semibold text-white mb-4">Quick Tips</h3>
              <div className="space-y-3">
                <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <p className="text-blue-400 text-sm">
                    💡 Increase login frequency and session duration to improve engagement scores
                  </p>
                </div>
                <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <p className="text-green-400 text-sm">
                    💡 Higher CSAT and NPS scores significantly boost renewal probability
                  </p>
                </div>
                <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                  <p className="text-yellow-400 text-sm">
                    💡 Too many inactive days or support tickets increase churn risk
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
