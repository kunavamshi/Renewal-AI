import React from 'react'
import { motion } from 'framer-motion'
import { BarChart3, TrendingUp, TrendingDown } from 'lucide-react'

export function FeatureImportanceChart({ features, title = "Feature Importance", maxItems = 10 }) {
  if (!features || Object.keys(features).length === 0) {
    return (
      <div className="card-glass p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <BarChart3 className="w-5 h-5 mr-2 text-primary" />
          {title}
        </h3>
        <div className="text-center py-8">
          <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-400">No feature importance data available</p>
        </div>
      </div>
    )
  }

  const sortedFeatures = Object.entries(features)
    .sort(([,a], [,b]) => Math.abs(b) - Math.abs(a))
    .slice(0, maxItems)

  return (
    <div className="card-glass p-6">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
        <BarChart3 className="w-5 h-5 mr-2 text-primary" />
        {title}
      </h3>
      
      <div className="space-y-3">
        {sortedFeatures.map(([feature, importance], index) => {
          const isPositive = importance > 0
          const percentage = Math.abs(importance) * 100
          
          return (
            <motion.div
              key={feature}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="space-y-2"
            >
              <div className="flex justify-between items-center">
                <span className="text-gray-300 text-sm truncate flex-1 mr-2">
                  {feature.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </span>
                <div className="flex items-center space-x-2 flex-shrink-0">
                  {isPositive ? (
                    <TrendingUp className="w-4 h-4 text-green-400" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-400" />
                  )}
                  <span className={`text-sm font-medium ${
                    isPositive ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {isPositive ? '+' : ''}{percentage.toFixed(1)}%
                  </span>
                </div>
              </div>
              
              <div className="w-full bg-gray-700 rounded-full h-2 relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-0.5 h-2 bg-gray-600"></div>
                </div>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  className={`h-2 rounded-full ${
                    isPositive ? 'bg-green-400' : 'bg-red-400'
                  }`}
                  style={{
                    marginLeft: isPositive ? '0' : 'auto',
                    marginRight: isPositive ? 'auto' : '0'
                  }}
                ></motion.div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

export function SHAPExplanation({ shapData, title = "SHAP Explanation" }) {
  if (!shapData || shapData.length === 0) {
    return (
      <div className="card-glass p-6">
        <h3 className="text-lg font-semibold text-white mb-4">{title}</h3>
        <div className="text-center py-8">
          <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-400">No SHAP explanation data available</p>
        </div>
      </div>
    )
  }

  return (
    <div className="card-glass p-6">
      <h3 className="text-lg font-semibold text-white mb-4">{title}</h3>
      
      <div className="space-y-3">
        {shapData.map((item, index) => {
          const isPositive = item.shap_value > 0
          
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="space-y-2"
            >
              <div className="flex justify-between items-center">
                <span className="text-gray-300 text-sm truncate flex-1 mr-2">
                  {item.feature.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </span>
                <span className={`text-sm font-medium ${
                  isPositive ? 'text-green-400' : 'text-red-400'
                }`}>
                  {isPositive ? '+' : ''}{item.shap_value.toFixed(3)}
                </span>
              </div>
              
              <div className="w-full bg-gray-700 rounded-full h-2 relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-0.5 h-2 bg-gray-600"></div>
                </div>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.abs(item.shap_value) * 100}%` }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  className={`h-2 rounded-full ${
                    isPositive ? 'bg-green-400' : 'bg-red-400'
                  }`}
                  style={{
                    marginLeft: isPositive ? '0' : 'auto',
                    marginRight: isPositive ? 'auto' : '0'
                  }}
                ></motion.div>
              </div>
              
              <div className="text-xs text-gray-400">
                Feature value: {item.feature_value.toFixed(2)}
              </div>
            </motion.div>
          )
        })}
      </div>
      
      <div className="mt-4 pt-4 border-t border-glass-border">
        <p className="text-xs text-gray-400">
          <span className="text-green-400">Positive values</span> increase renewal probability
          <br />
          <span className="text-red-400">Negative values</span> decrease renewal probability
        </p>
      </div>
    </div>
  )
}
