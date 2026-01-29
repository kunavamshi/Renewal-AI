import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import { 
  ArrowLeft, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  DollarSign, 
  Activity,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  Eye,
  Edit
} from 'lucide-react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

export function CustomerDetailPage() {
  const { id } = useParams()
  const [customer, setCustomer] = useState(null)
  const [shapData, setShapData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCustomerDetails()
    fetchShapExplanation()
  }, [id])

  const fetchCustomerDetails = async () => {
    try {
      const response = await axios.get(`/api/customers/${id}`)
      setCustomer(response.data)
    } catch (error) {
      console.error('Error fetching customer details:', error)
    }
  }

  const fetchShapExplanation = async () => {
    try {
      const response = await axios.get(`/api/shap-explainability/${id}`)
      setShapData(response.data.shap_explanation)
    } catch (error) {
      console.error('Error fetching SHAP explanation:', error)
      // SHAP explanation is not available, set to null
      setShapData(null)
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

  const getRiskIcon = (risk) => {
    switch (risk) {
      case 'High': return <AlertTriangle className="w-5 h-5" />
      case 'Medium': return <AlertTriangle className="w-5 h-5" />
      case 'Low': return <CheckCircle className="w-5 h-5" />
      default: return null
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    )
  }

  if (!customer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white">Customer not found</div>
      </div>
    )
  }

  const usageMetrics = [
    { name: 'Login Frequency', value: customer.avg_login_frequency, max: 30 },
    { name: 'Session Duration', value: customer.avg_session_duration, max: 120 },
    { name: 'Feature Adoption', value: customer.feature_adoption_rate, max: 100 },
    { name: 'License Utilization', value: customer.license_utilization_pct, max: 100 }
  ]

  const engagementScore = (
    (customer.avg_login_frequency / 30) +
    (customer.avg_session_duration / 120) +
    (customer.feature_adoption_rate / 100) +
    ((30 - customer.inactive_days_last_30) / 30) +
    (customer.license_utilization_pct / 100)
  ) / 5

  const financialRiskScore = (
    (customer.discount_applied / 25) +
    (customer.payment_delays_count / 10)
  )

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link to="/customers" className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                <ArrowLeft className="w-5 h-5 text-gray-400" />
              </Link>
              <div>
                <h1 className="text-3xl font-bold gradient-text">{customer.company_name}</h1>
                <p className="text-gray-400">Customer ID: {customer.customer_id}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button className="btn-secondary">
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </button>
            </div>
          </div>
        </motion.div>

        {/* Key Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
        >
          <div className="card-glass">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Renewal Probability</span>
              {customer.renewal_probability >= 70 ? (
                <TrendingUp className="w-4 h-4 text-green-400" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-400" />
              )}
            </div>
            <div 
              className="text-2xl font-bold text-white mb-1 cursor-pointer hover:text-primary transition-colors"
              onClick={() => {
                alert(`Renewal Probability Details:\n\nCustomer: ${customer.company_name}\nCurrent Renewal Probability: ${customer.renewal_probability ? customer.renewal_probability.toFixed(1) : 'N/A'}%\n\nFactors affecting renewal:\n- Login Frequency: ${customer.avg_login_frequency || 'N/A'}\n- Feature Adoption: ${customer.feature_adoption_rate || 'N/A'}%\n- CSAT Score: ${customer.csat_score || 'N/A'}\n- Support Tickets: ${customer.support_tickets_raised || 'N/A'}\n- Session Duration: ${customer.avg_session_duration || 'N/A'} minutes\n- License Utilization: ${customer.license_utilization_pct || 'N/A'}%`)
              }}
              title="Click to see renewal probability details"
            >
              {customer.renewal_probability ? `${customer.renewal_probability.toFixed(1)}%` : 'N/A'}
            </div>
            <div className="flex items-center space-x-2">
              {customer.risk_category && (
                <span 
                  className={`inline-flex items-center space-x-1 ${getRiskBadgeClass(customer.risk_category)} cursor-pointer hover:opacity-80 transition-opacity`}
                  onClick={() => {
                    const riskDetails = {
                      'High': 'High Risk - Customer shows strong churn indicators. Immediate attention required.\n\nRisk Factors:\n- Low login frequency\n- Poor feature adoption\n- Multiple support tickets\n- Low CSAT score\n- High inactive days',
                      'Medium': 'Medium Risk - Customer shows some churn indicators. Proactive engagement recommended.\n\nRisk Factors:\n- Moderate login frequency\n- Average feature adoption\n- Some support tickets\n- Moderate CSAT score\n- Some inactive days',
                      'Low': 'Low Risk - Customer shows strong retention indicators. Maintain current engagement.\n\nPositive Factors:\n- High login frequency\n- Good feature adoption\n- Few support tickets\n- High CSAT score\n- Low inactive days'
                    }
                    alert(`Risk Category Details:\n\nCustomer: ${customer.company_name}\nRisk Level: ${customer.risk_category}\n\n${riskDetails[customer.risk_category]}`)
                  }}
                  title="Click to see risk category details"
                >
                  {getRiskIcon(customer.risk_category)}
                  <span>{customer.risk_category} Risk</span>
                </span>
              )}
            </div>
          </div>

          <div className="card-glass">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Monthly Revenue</span>
              <div className="flex items-center space-x-1">
                <span className="text-blue-400 text-lg">₹</span>
              </div>
            </div>
            <div className="text-2xl font-bold text-white">
              ₹{customer.monthly_revenue.toLocaleString()}
            </div>
            <div className="text-sm text-gray-400">
              {customer.discount_applied > 0 && `${customer.discount_applied}% discount applied`}
            </div>
          </div>

          <div className="card-glass">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Engagement Score</span>
              <Activity className="w-4 h-4 text-green-400" />
            </div>
            <div className="text-2xl font-bold text-white">
              {(engagementScore * 100).toFixed(1)}%
            </div>
            <div className="text-sm text-gray-400">
              Based on usage patterns
            </div>
          </div>

          <div className="card-glass">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Financial Risk</span>
              <AlertTriangle className="w-4 h-4 text-yellow-400" />
            </div>
            <div className="text-2xl font-bold text-white">
              {(financialRiskScore * 100).toFixed(1)}%
            </div>
            <div className="text-sm text-gray-400">
              Based on payment history
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Customer Information */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 space-y-6"
          >
            {/* Basic Info */}
            <div className="card-glass">
              <h3 className="text-lg font-semibold text-white mb-4">Company Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-400 text-sm">Company Size</p>
                  <p className="text-white font-medium">{customer.company_size}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Industry</p>
                  <p className="text-white font-medium">{customer.industry}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Contract Type</p>
                  <p className="text-white font-medium">{customer.contract_type}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Contract Duration</p>
                  <p className="text-white font-medium">{customer.contract_duration_months} months</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Renewal History</p>
                  <p className="text-white font-medium">{customer.renewal_history_count} renewals</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Onboarding Status</p>
                  <p className="text-white font-medium">
                    {customer.onboarding_completed ? 'Completed' : 'Not Completed'}
                  </p>
                </div>
              </div>
            </div>

            {/* Usage Metrics */}
            <div className="card-glass">
              <h3 className="text-lg font-semibold text-white mb-4">Usage Metrics</h3>
              <div className="space-y-4">
                {usageMetrics.map((metric, index) => (
                  <div key={index}>
                    <div className="flex justify-between mb-1">
                      <span className="text-gray-300 text-sm">{metric.name}</span>
                      <span className="text-gray-300 text-sm">{metric.value}</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-500"
                        style={{ width: `${(metric.value / metric.max) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Support & Satisfaction */}
            <div className="card-glass">
              <h3 className="text-lg font-semibold text-white mb-4">Support & Satisfaction</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-400 text-sm">Support Tickets</p>
                  <p className="text-white font-medium">{customer.support_tickets_raised}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Avg Resolution Time</p>
                  <p className="text-white font-medium">{customer.avg_ticket_resolution_time} hours</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">CSAT Score</p>
                  <p className="text-white font-medium">{customer.csat_score}/5.0</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">NPS Score</p>
                  <p className="text-white font-medium">{customer.nps_score}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Payment Delays</p>
                  <p className="text-white font-medium">{customer.payment_delays_count}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Inactive Days (Last 30)</p>
                  <p className="text-white font-medium">{customer.inactive_days_last_30}</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* SHAP Explanation */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            <div className="card-glass">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-primary" />
                Feature Importance
              </h3>
              
              {shapData && shapData.length > 0 ? (
                <div className="space-y-3">
                  {shapData.slice(0, 8).map((feature, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300 text-sm truncate flex-1">
                          {feature.feature.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </span>
                        <span className={`text-sm font-medium ${
                          feature.shap_value > 0 ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {feature.shap_value > 0 ? '+' : ''}{feature.shap_value.toFixed(3)}
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-500 ${
                            feature.shap_value > 0 ? 'bg-green-400' : 'bg-red-400'
                          }`}
                          style={{ 
                            width: `${Math.abs(feature.shap_value) * 100}%`,
                            marginLeft: feature.shap_value < 0 ? 'auto' : '0'
                          }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Eye className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-400 text-sm">Feature importance data not available</p>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="card-glass">
              <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full btn-secondary text-left">
                  <BarChart3 className="w-4 h-4 mr-2 inline" />
                  View Full Analytics
                </button>
                <button className="w-full btn-secondary text-left">
                  <Edit className="w-4 h-4 mr-2 inline" />
                  Update Customer Data
                </button>
                <button className="w-full btn-secondary text-left">
                  <Activity className="w-4 h-4 mr-2 inline" />
                  Run New Prediction
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
