import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { 
  Users, 
  Search, 
  Filter, 
  Plus, 
  PlusCircle,
  Edit, 
  Trash2, 
  Eye, 
  ChevronLeft, 
  ChevronRight,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Play,
  RotateCcw,
  BarChart3
} from 'lucide-react'
import { motion } from 'framer-motion'
import { RiskBadge } from '../components/RiskBadge'

export function CustomersPage() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCustomers, setTotalCustomers] = useState(0)
  const [pageSize, setPageSize] = useState(15)
  const [analyzingCustomer, setAnalyzingCustomer] = useState(null)
  const [batchAnalyzing, setBatchAnalyzing] = useState(false)
  const [clearingAnalysis, setClearingAnalysis] = useState(false)

  useEffect(() => {
    fetchCustomers()
  }, [currentPage, searchTerm, pageSize])

  const fetchCustomers = async () => {
    try {
      console.log('=== FETCHING CUSTOMERS ===')
      const params = {
        page: currentPage,
        per_page: pageSize,
        ...(searchTerm && { search: searchTerm })
      }
      
      console.log('Request params:', params)
      const response = await axios.get('/api/customers', { params })
      console.log('Response received:', response.data)
      
      console.log('Customers set:', response.data.customers?.length || 0)
      console.log('Total pages:', response.data.total_pages || 1)
      console.log('Total customers:', response.data.total_customers || 0)
      
      setCustomers(response.data.customers || [])
      setTotalPages(response.data.total_pages || 1)
      setTotalCustomers(response.data.total_customers || 0)
      
      console.log('State after setting - Customers:', customers.length, 'TotalPages:', totalPages, 'TotalCustomers:', totalCustomers)
    } catch (error) {
      console.error('Error fetching customers:', error)
      console.error('Error response:', error.response?.data)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (customerId) => {
    if (!window.confirm('Are you sure you want to delete this customer?')) {
      return
    }

    try {
      await axios.delete(`/api/customers/${customerId}`)
      fetchCustomers() // Refresh the list
    } catch (error) {
      console.error('Error deleting customer:', error)
      alert('Network error. Please try again.')
    }
  }

  const handleAnalyzeCustomer = async (customerId) => {
    setAnalyzingCustomer(customerId)
    try {
      const response = await axios.post(`/api/analyze/customer/${customerId}`)
      console.log('Customer analysis result:', response.data)
      
      // Show success message
      alert(`✅ Analysis completed for Customer ID: ${customerId}\n\nRenewal Probability: ${response.data.result.renewal_probability.toFixed(1)}%\nRisk Category: ${response.data.result.risk_category}`)
      
      // Refresh customers data to show updated predictions
      fetchCustomers()
    } catch (error) {
      console.error('Error analyzing customer:', error)
      alert('❌ Failed to analyze customer. Please try again.')
    } finally {
      setAnalyzingCustomer(null)
    }
  }

  const handleAnalyzeAllCustomers = async () => {
    if (!window.confirm('Are you sure you want to analyze all customers? This may take a few minutes.')) {
      return
    }

    setBatchAnalyzing(true)
    try {
      const response = await axios.post('/api/analyze/all')
      console.log('Batch analysis result:', response.data)
      
      // Show success message with summary
      const result = response.data.result
      alert(`✅ Batch Analysis Completed!\n\nTotal Customers: ${result.total_customers}\nSuccessful Analyses: ${result.successful_analyses}\nFailed Analyses: ${result.failed_analyses}`)
      
      // Refresh customers data to show updated predictions
      fetchCustomers()
    } catch (error) {
      console.error('Error analyzing all customers:', error)
      alert('❌ Failed to analyze all customers. Please try again.')
    } finally {
      setBatchAnalyzing(false)
    }
  }

  const handleClearAnalysis = async () => {
    if (!window.confirm('Are you sure you want to clear all analysis results? This action cannot be undone.')) {
      return
    }

    setClearingAnalysis(true)
    try {
      const response = await axios.post('/api/analysis/clear')
      console.log('Clear analysis result:', response.data)
      
      // Show success message
      alert(`✅ Analysis cleared for ${response.data.result.cleared_customers} customers`)
      
      // Refresh customers data to show cleared predictions
      fetchCustomers()
    } catch (error) {
      console.error('Error clearing analysis:', error)
      alert('❌ Failed to clear analysis. Please try again.')
    } finally {
      setClearingAnalysis(false)
    }
  }

  const getRiskBadgeClass = (risk) => {
    switch (risk) {
      case 'High': return 'risk-high'
      case 'Medium': return 'risk-medium'
      case 'Low': return 'risk-low'
      default: return 'bg-gray-500/20 text-gray-400 border border-gray-500/50'
    }
  }

  const getRiskIcon = (risk) => {
    switch (risk) {
      case 'High': return <AlertTriangle className="w-4 h-4" />
      case 'Medium': return <AlertTriangle className="w-4 h-4" />
      case 'Low': return <TrendingUp className="w-4 h-4" />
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

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold gradient-text mb-2">Customers</h1>
              <p className="text-gray-400">Manage and analyze customer renewal predictions</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card-glass mb-6"
        >
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">Customers</h2>
                <p className="text-gray-400">
                  {totalCustomers > 0 ? `Showing ${customers.length} of ${totalCustomers} customers (Page ${currentPage} of ${totalPages})` : 'Loading customers...'}
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleAnalyzeAllCustomers}
                  disabled={batchAnalyzing}
                  className="flex items-center px-4 py-2 bg-primary/20 hover:bg-primary/30 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium text-primary"
                >
                  {batchAnalyzing ? (
                    <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin mr-2" />
                  ) : (
                    <Play className="w-4 h-4 mr-2" />
                  )}
                  {batchAnalyzing ? 'Analyzing...' : 'Run All Analysis'}
                </button>
                <button
                  onClick={handleClearAnalysis}
                  disabled={clearingAnalysis}
                  className="flex items-center px-4 py-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium text-red-400"
                >
                  {clearingAnalysis ? (
                    <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin mr-2" />
                  ) : (
                    <RotateCcw className="w-4 h-4 mr-2" />
                  )}
                  {clearingAnalysis ? 'Clearing...' : 'Clear Analysis'}
                </button>
                <Link to="/customers/add" className="btn-primary">
                  <PlusCircle className="w-5 h-5 mr-2" />
                  Add Customer
                </Link>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search customers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-glass w-full pl-10"
              />
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6"
        >
          <div className="card-glass">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Customers</p>
                <p className="text-2xl font-bold text-white">{totalCustomers}</p>
              </div>
              <div className="p-3 bg-blue-500/20 rounded-lg">
                <Filter className="w-6 h-6 text-blue-400" />
              </div>
            </div>
          </div>
          
          <div className="card-glass">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Current Page</p>
                <p className="text-2xl font-bold text-white">{currentPage} / {totalPages}</p>
              </div>
              <div className="p-3 bg-green-500/20 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-400" />
              </div>
            </div>
          </div>
          
          <div className="card-glass">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Search Results</p>
                <p className="text-2xl font-bold text-white">{customers.length}</p>
              </div>
              <div className="p-3 bg-purple-500/20 rounded-lg">
                <Search className="w-6 h-6 text-purple-400" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Customers Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card-glass overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-glass-border">
                  <th className="text-left p-4 text-gray-400 font-medium">Company</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Size</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Industry</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Revenue</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Renewal %</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Risk</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center p-8 text-gray-400">
                      {searchTerm ? 'No customers found matching your search.' : 'No customers found. Add your first customer to get started!'}
                    </td>
                  </tr>
                ) : (
                  customers.map((customer, index) => (
                    <motion.tr
                      key={customer.customer_id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 + index * 0.05 }}
                      className="border-b border-glass-border hover:bg-white/5 transition-colors"
                    >
                      <td className="p-4">
                        <div>
                          <div className="text-white font-medium">{customer.company_name}</div>
                          <div className="text-gray-400 text-sm">ID: {customer.customer_id}</div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-gray-300">{customer.company_size}</span>
                      </td>
                      <td className="p-4">
                        <span className="text-gray-300">{customer.industry}</span>
                      </td>
                      <td className="p-4">
                        <span className="text-gray-300">₹{customer.monthly_revenue.toLocaleString()}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center space-x-2">
                          <div className="w-16 bg-gray-700 rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full cursor-pointer hover:bg-primary/80 transition-colors"
                              style={{ width: `${customer.renewal_probability || 0}%` }}
                              onClick={() => {
                                alert(`Renewal Probability Details:\n\nCustomer: ${customer.company_name}\nCurrent Renewal Probability: ${customer.renewal_probability ? customer.renewal_probability.toFixed(1) : 'N/A'}%\n\nFactors affecting renewal:\n- Login Frequency: ${customer.avg_login_frequency || 'N/A'}\n- Feature Adoption: ${customer.feature_adoption_rate || 'N/A'}%\n- CSAT Score: ${customer.csat_score || 'N/A'}\n- Support Tickets: ${customer.support_tickets_raised || 'N/A'}`)
                              }}
                              title="Click to see renewal probability details"
                            ></div>
                          </div>
                          <span 
                            className="text-gray-300 text-sm cursor-pointer hover:text-primary transition-colors"
                            onClick={() => {
                              alert(`Renewal Probability Details:\n\nCustomer: ${customer.company_name}\nCurrent Renewal Probability: ${customer.renewal_probability ? customer.renewal_probability.toFixed(1) : 'N/A'}%\n\nFactors affecting renewal:\n- Login Frequency: ${customer.avg_login_frequency || 'N/A'}\n- Feature Adoption: ${customer.feature_adoption_rate || 'N/A'}%\n- CSAT Score: ${customer.csat_score || 'N/A'}\n- Support Tickets: ${customer.support_tickets_raised || 'N/A'}`)
                            }}
                            title="Click to see renewal probability details"
                          >
                            {customer.renewal_probability ? `${customer.renewal_probability.toFixed(1)}%` : 'N/A'}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        {customer.risk_category ? (
                          <span 
                            className={`inline-flex items-center space-x-1 ${getRiskBadgeClass(customer.risk_category)} cursor-pointer hover:opacity-80 transition-opacity`}
                            onClick={() => {
                              const riskDetails = {
                                'High': 'High Risk - Customer shows strong churn indicators. Immediate attention required.\n\nRisk Factors:\n- Low login frequency\n- Poor feature adoption\n- Multiple support tickets\n- Low CSAT score',
                                'Medium': 'Medium Risk - Customer shows some churn indicators. Proactive engagement recommended.\n\nRisk Factors:\n- Moderate login frequency\n- Average feature adoption\n- Some support tickets\n- Moderate CSAT score',
                                'Low': 'Low Risk - Customer shows strong retention indicators. Maintain current engagement.\n\nPositive Factors:\n- High login frequency\n- Good feature adoption\n- Few support tickets\n- High CSAT score'
                              }
                              alert(`Risk Category Details:\n\nCustomer: ${customer.company_name}\nRisk Level: ${customer.risk_category}\n\n${riskDetails[customer.risk_category]}`)
                            }}
                            title="Click to see risk category details"
                          >
                            {getRiskIcon(customer.risk_category)}
                            <span>{customer.risk_category}</span>
                          </span>
                        ) : (
                          <span className="text-gray-400">N/A</span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center space-x-2">
                          <Link
                            to={`/customers/${customer.customer_id}`}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4 text-gray-400" />
                          </Link>
                          <button
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                            title="Edit Customer"
                          >
                            <Edit className="w-4 h-4 text-gray-400" />
                          </button>
                          <button
                            onClick={() => handleAnalyzeCustomer(customer.customer_id)}
                            disabled={analyzingCustomer === customer.customer_id}
                            className="p-2 hover:bg-primary/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Analyze Customer"
                          >
                            {analyzingCustomer === customer.customer_id ? (
                              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <BarChart3 className="w-4 h-4 text-primary" />
                            )}
                          </button>
                          <button
                            onClick={() => handleDelete(customer.customer_id)}
                            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                            title="Delete Customer"
                          >
                            <Trash2 className="w-4 h-4 text-red-400" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between p-6 border-t-2 border-glass-border bg-glass rounded-lg mt-4 gap-4">
            <div className="text-gray-300 text-sm font-medium">
              Showing {customers.length} of {totalCustomers} customers
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="text-primary text-sm font-bold">
                Page {currentPage} of {totalPages}
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="flex items-center px-4 py-2 bg-primary/20 hover:bg-primary/30 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Previous
                </button>
                
                <div className="flex items-center space-x-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum
                    if (totalPages <= 5) {
                      pageNum = i + 1
                    } else if (currentPage <= 3) {
                      pageNum = i + 1
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i
                    } else {
                      pageNum = currentPage - 2 + i
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-3 py-2 rounded-lg transition-colors text-sm font-medium ${
                          currentPage === pageNum
                            ? 'bg-primary text-white shadow-lg shadow-primary/50'
                            : 'text-gray-400 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  })}
                </div>
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="flex items-center px-4 py-2 bg-primary/20 hover:bg-primary/30 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
