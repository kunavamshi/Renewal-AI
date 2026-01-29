import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { 
  Save, 
  X, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle 
} from 'lucide-react'
import { motion } from 'framer-motion'

export function AddCustomerPage() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    company_name: '',
    company_size: 'SMB',
    industry: 'Technology',
    contract_type: 'Annual',
    contract_duration_months: 12,
    renewal_history_count: 0,
    avg_login_frequency: 10,
    avg_session_duration: 30,
    feature_adoption_rate: 60,
    inactive_days_last_30: 5,
    license_utilization_pct: 75,
    support_tickets_raised: 3,
    avg_ticket_resolution_time: 24,
    csat_score: 4.0,
    nps_score: 5,
    onboarding_completed: true,
    monthly_revenue: 2000,
    discount_applied: 5,
    payment_delays_count: 0
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [prediction, setPrediction] = useState(null)

  const industries = [
    'Technology', 'Healthcare', 'Finance', 'E-commerce', 'Manufacturing',
    'Education', 'Retail', 'Telecommunications', 'Energy', 'Transportation',
    'Real Estate', 'Insurance', 'Media', 'Consulting', 'Government'
  ]

  const companySizes = ['Startup', 'SMB', 'Mid-Market', 'Enterprise']
  const contractTypes = ['Monthly', 'Annual', 'Multi-Year']

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? parseFloat(value) : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setPrediction(null)

    try {
      const response = await axios.post('/api/customers', formData)
      setPrediction(response.data.prediction)
      // Show success message
      setTimeout(() => {
        navigate('/customers')
      }, 3000)
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to create customer')
    } finally {
      setLoading(false)
    }
  }

  const getRiskBadgeClass = (risk) => {
    switch (risk) {
      case 'High': return 'risk-high'
      case 'Medium': return 'risk-medium'
      case 'Low': return 'risk-low'
      default: return ''
    }
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold gradient-text mb-2">Add New Customer</h1>
          <p className="text-gray-400">Enter customer data to predict renewal probability</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2"
          >
            <div className="card-glass">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Company Information */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Company Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Company Name *
                      </label>
                      <input
                        type="text"
                        name="company_name"
                        value={formData.company_name}
                        onChange={handleChange}
                        className="input-glass w-full"
                        placeholder="Enter company name"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Company Size *
                      </label>
                      <select
                        name="company_size"
                        value={formData.company_size}
                        onChange={handleChange}
                        className="input-glass w-full"
                        required
                      >
                        {companySizes.map(size => (
                          <option key={size} value={size}>{size}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Industry *
                      </label>
                      <select
                        name="industry"
                        value={formData.industry}
                        onChange={handleChange}
                        className="input-glass w-full"
                        required
                      >
                        {industries.map(industry => (
                          <option key={industry} value={industry}>{industry}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Contract Type *
                      </label>
                      <select
                        name="contract_type"
                        value={formData.contract_type}
                        onChange={handleChange}
                        className="input-glass w-full"
                        required
                      >
                        {contractTypes.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Contract Duration (months) *
                      </label>
                      <input
                        type="number"
                        name="contract_duration_months"
                        value={formData.contract_duration_months}
                        onChange={handleChange}
                        className="input-glass w-full"
                        min="1"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Renewal History Count
                      </label>
                      <input
                        type="number"
                        name="renewal_history_count"
                        value={formData.renewal_history_count}
                        onChange={handleChange}
                        className="input-glass w-full"
                        min="0"
                      />
                    </div>
                  </div>
                </div>

                {/* Usage Metrics */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Usage Metrics</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Avg Login Frequency (per month) *
                      </label>
                      <input
                        type="number"
                        name="avg_login_frequency"
                        value={formData.avg_login_frequency}
                        onChange={handleChange}
                        className="input-glass w-full"
                        step="0.1"
                        min="0"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Avg Session Duration (minutes) *
                      </label>
                      <input
                        type="number"
                        name="avg_session_duration"
                        value={formData.avg_session_duration}
                        onChange={handleChange}
                        className="input-glass w-full"
                        step="0.1"
                        min="0"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Feature Adoption Rate (%) *
                      </label>
                      <input
                        type="number"
                        name="feature_adoption_rate"
                        value={formData.feature_adoption_rate}
                        onChange={handleChange}
                        className="input-glass w-full"
                        step="0.1"
                        min="0"
                        max="100"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Inactive Days (Last 30) *
                      </label>
                      <input
                        type="number"
                        name="inactive_days_last_30"
                        value={formData.inactive_days_last_30}
                        onChange={handleChange}
                        className="input-glass w-full"
                        min="0"
                        max="30"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        License Utilization (%) *
                      </label>
                      <input
                        type="number"
                        name="license_utilization_pct"
                        value={formData.license_utilization_pct}
                        onChange={handleChange}
                        className="input-glass w-full"
                        step="0.1"
                        min="0"
                        max="100"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Onboarding Completed
                      </label>
                      <div className="flex items-center space-x-3 mt-3">
                        <input
                          type="checkbox"
                          name="onboarding_completed"
                          checked={formData.onboarding_completed}
                          onChange={handleChange}
                          className="w-4 h-4 text-primary bg-gray-800 border-gray-600 rounded focus:ring-primary"
                        />
                        <label className="text-gray-300">Customer has completed onboarding</label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Support & Financial */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Support & Financial</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Support Tickets Raised *
                      </label>
                      <input
                        type="number"
                        name="support_tickets_raised"
                        value={formData.support_tickets_raised}
                        onChange={handleChange}
                        className="input-glass w-full"
                        min="0"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Avg Ticket Resolution (hours) *
                      </label>
                      <input
                        type="number"
                        name="avg_ticket_resolution_time"
                        value={formData.avg_ticket_resolution_time}
                        onChange={handleChange}
                        className="input-glass w-full"
                        step="0.1"
                        min="0"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        CSAT Score (1-5) *
                      </label>
                      <input
                        type="number"
                        name="csat_score"
                        value={formData.csat_score}
                        onChange={handleChange}
                        className="input-glass w-full"
                        step="0.1"
                        min="1"
                        max="5"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        NPS Score (-10 to 10) *
                      </label>
                      <input
                        type="number"
                        name="nps_score"
                        value={formData.nps_score}
                        onChange={handleChange}
                        className="input-glass w-full"
                        min="-10"
                        max="10"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Monthly Revenue (₹) *
                      </label>
                      <input
                        type="number"
                        name="monthly_revenue"
                        value={formData.monthly_revenue}
                        onChange={handleChange}
                        className="input-glass w-full"
                        step="0.01"
                        min="0"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Discount Applied (%) *
                      </label>
                      <input
                        type="number"
                        name="discount_applied"
                        value={formData.discount_applied}
                        onChange={handleChange}
                        className="input-glass w-full"
                        step="0.1"
                        min="0"
                        max="100"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Payment Delays Count
                      </label>
                      <input
                        type="number"
                        name="payment_delays_count"
                        value={formData.payment_delays_count}
                        onChange={handleChange}
                        className="input-glass w-full"
                        min="0"
                      />
                    </div>
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm">
                    {error}
                  </div>
                )}

                {/* Submit Buttons */}
                <div className="flex space-x-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="spinner w-5 h-5 mr-2"></div>
                        Processing...
                      </div>
                    ) : (
                      <div className="flex items-center justify-center">
                        <Save className="w-5 h-5 mr-2" />
                        Save Customer & Predict
                      </div>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/customers')}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </motion.div>

          {/* Prediction Results */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            {prediction ? (
              <div className="card-glass">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-primary" />
                  Prediction Results
                </h3>
                
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-4xl font-bold gradient-text mb-2">
                      {prediction.renewal_probability.toFixed(1)}%
                    </div>
                    <p className="text-gray-400">Renewal Probability</p>
                  </div>
                  
                  <div className="text-center">
                    <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold ${getRiskBadgeClass(prediction.risk_category)}`}>
                      {prediction.risk_category} Risk
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-center space-x-2 text-green-400">
                    <CheckCircle className="w-5 h-5" />
                    <span className="text-sm">Customer saved successfully!</span>
                  </div>
                  
                  <div className="pt-4 border-t border-glass-border">
                    <p className="text-xs text-gray-400 text-center">
                      Redirecting to customers list...
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="card-glass">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <AlertTriangle className="w-5 h-5 mr-2 text-warning" />
                  Prediction Preview
                </h3>
                
                <div className="space-y-4">
                  <p className="text-gray-400 text-sm">
                    Fill out the customer information form and click "Save Customer & Predict" to get instant AI-powered renewal predictions.
                  </p>
                  
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                      <span className="text-sm text-gray-300">ML models analyze all input features</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                      <span className="text-sm text-gray-300">Risk category automatically assigned</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                      <span className="text-sm text-gray-300">Data saved to MySQL database</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
