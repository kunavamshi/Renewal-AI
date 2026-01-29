import React from 'react'
import { motion } from 'framer-motion'

export function MetricCard({ 
  title, 
  value, 
  icon: Icon, 
  color = 'text-primary', 
  bgColor = 'bg-primary/20',
  trend,
  loading = false,
  size = 'md'
}) {
  const sizeClasses = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  }

  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl'
  }

  if (loading) {
    return (
      <div className={`card-glass ${sizeClasses[size]}`}>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-700 rounded w-3/4 mb-2"></div>
          <div className="h-8 bg-gray-700 rounded w-1/2"></div>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className={`card-glass ${sizeClasses[size]}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-gray-400 text-sm mb-1">{title}</p>
          <p className={`${textSizes[size]} font-bold text-white mb-2`}>{value}</p>
          {trend && (
            <div className={`flex items-center text-sm ${
              trend.value > 0 ? 'text-green-400' : 'text-red-400'
            }`}>
              <span>{trend.value > 0 ? '↑' : '↓'}</span>
              <span className="ml-1">{Math.abs(trend.value)}%</span>
              <span className="ml-1 text-gray-400">{trend.period}</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={`p-3 ${bgColor} rounded-lg`}>
            <Icon className={`w-6 h-6 ${color}`} />
          </div>
        )}
      </div>
    </motion.div>
  )
}

export function ProgressMetric({ 
  title, 
  value, 
  max, 
  color = 'primary',
  showPercentage = true,
  size = 'md'
}) {
  const percentage = (value / max) * 100
  const colorClasses = {
    primary: 'bg-primary',
    secondary: 'bg-secondary',
    success: 'bg-green-500',
    warning: 'bg-yellow-500',
    danger: 'bg-red-500'
  }

  const sizeClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3'
  }

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-gray-300 text-sm">{title}</span>
        {showPercentage && (
          <span className="text-gray-300 text-sm">{percentage.toFixed(1)}%</span>
        )}
      </div>
      <div className="w-full bg-gray-700 rounded-full">
        <div
          className={`${colorClasses[color]} ${sizeClasses[size]} rounded-full transition-all duration-500`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        ></div>
      </div>
    </div>
  )
}
