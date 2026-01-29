import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { 
  Users, 
  TrendingUp, 
  AlertTriangle, 
  DollarSign, 
  BarChart3, 
  PlusCircle,
  Activity,
  Eye
} from 'lucide-react'
import { motion } from 'framer-motion'
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts'

export function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  // Helper function to safely format numbers
  const safeToFixed = (value, decimals = 1) => {
    const num = Number(value)
    return isNaN(num) ? '0.0' : num.toFixed(decimals)
  }

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const fetchDashboardStats = async () => {
    try {
      const response = await axios.get('/api/dashboard/metrics')
      setStats(response.data)
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white">Error loading dashboard data</div>
      </div>
    )
  }

  const riskData = [
    { name: 'High Risk', value: stats.risk_distribution.High || 0, color: '#ef4444' },
    { name: 'Medium Risk', value: stats.risk_distribution.Medium || 0, color: '#eab308' },
    { name: 'Low Risk', value: stats.risk_distribution.Low || 0, color: '#22c55e' }
  ]

  const kpiCards = [
    {
      title: 'Total Customers',
      value: stats.total_customers,
      icon: Users,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/20'
    },
    {
      title: 'Analyzed Customers',
      value: stats.analyzed_customers,
      icon: BarChart3,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/20'
    },
    {
      title: 'Avg Renewal Probability',
      value: `${safeToFixed(stats.average_renewal_probability)}%`,
      icon: TrendingUp,
      color: 'text-green-400',
      bgColor: 'bg-green-500/20'
    },
    {
      title: 'High Risk Customers',
      value: stats.risk_distribution.High || 0,
      icon: AlertTriangle,
      color: 'text-red-400',
      bgColor: 'bg-red-500/20'
    }
  ]

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold gradient-text mb-2">Dashboard</h1>
          <p className="text-gray-400">Customer renewal prediction overview</p>
        </motion.div>

        {/* KPI Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          {kpiCards.map((kpi, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.05 }}
              className="card-glass"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">{kpi.title}</p>
                  <p className="text-2xl font-bold text-white">{kpi.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${kpi.bgColor}`}>
                  <kpi.icon className={`w-6 h-6 ${kpi.color}`} />
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Risk Distribution Pie Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="card-glass"
          >
            <h3 className="text-xl font-semibold text-white mb-4">Risk Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={riskData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {riskData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Industry Distribution Bar Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="card-glass"
          >
            <h3 className="text-xl font-semibold text-white mb-4">Analysis Summary</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                <div>
                  <p className="text-white font-medium">Total Analyzed</p>
                  <p className="text-gray-400 text-sm">Customers with predictions</p>
                </div>
                <div className="text-2xl font-bold text-primary">
                  {stats.analyzed_customers}
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                <div>
                  <p className="text-white font-medium">Avg Renewal</p>
                  <p className="text-gray-400 text-sm">Across all customers</p>
                </div>
                <div className="text-2xl font-bold text-green-400">
                  {safeToFixed(stats.average_renewal_probability)}%
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                <div>
                  <p className="text-white font-medium">High Risk</p>
                  <p className="text-gray-400 text-sm">Need immediate attention</p>
                </div>
                <div className="text-2xl font-bold text-red-400">
                  {stats.risk_distribution.High || 0}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Recently Analyzed Customers */}
        {stats.recent_analyses && stats.recent_analyses.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="card-glass"
          >
            <h3 className="text-xl font-bold text-white mb-4">Recently Analyzed Customers</h3>
            <div className="space-y-3">
              {stats.recent_analyses.map((customer, index) => (
                <div key={customer.customer_id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                      <span className="text-primary text-sm font-bold">{index + 1}</span>
                    </div>
                    <div>
                      <p className="text-white font-medium">{customer.company_name}</p>
                      <p className="text-gray-400 text-sm">
                        Analyzed {customer.analyzed_at ? new Date(customer.analyzed_at).toLocaleString() : 'Unknown time'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="text-white font-medium">{safeToFixed(customer.renewal_probability)}%</p>
                      <p className="text-gray-400 text-sm">Renewal</p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                      customer.risk_category === 'High' ? 'bg-red-500/20 text-red-400' :
                      customer.risk_category === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-green-500/20 text-green-400'
                    }`}>
                      {customer.risk_category || 'Unknown'} Risk
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <Link to="/customers/add" className="card-glass group hover:scale-105 transition-transform">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-primary/20 rounded-lg group-hover:bg-primary/30 transition-colors">
                <PlusCircle className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h4 className="text-white font-semibold">Add Customer</h4>
                <p className="text-gray-400 text-sm">Enter new customer data</p>
              </div>
            </div>
          </Link>

          <Link to="/customers" className="card-glass group hover:scale-105 transition-transform">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-secondary/20 rounded-lg group-hover:bg-secondary/30 transition-colors">
                <Users className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <h4 className="text-white font-semibold">View All Customers</h4>
                <p className="text-gray-400 text-sm">Browse customer database</p>
              </div>
            </div>
          </Link>

          <Link to="/simulator" className="card-glass group hover:scale-105 transition-transform">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-warning/20 rounded-lg group-hover:bg-warning/30 transition-colors">
                <Activity className="w-6 h-6 text-warning" />
              </div>
              <div>
                <h4 className="text-white font-semibold">Prediction Simulator</h4>
                <p className="text-gray-400 text-sm">Test what-if scenarios</p>
              </div>
            </div>
          </Link>
        </motion.div>
      </div>
    </div>
  )
}
