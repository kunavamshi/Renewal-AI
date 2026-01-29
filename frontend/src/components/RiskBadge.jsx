import React from 'react'
import { AlertTriangle, TrendingUp, CheckCircle } from 'lucide-react'

export function RiskBadge({ risk, size = 'md', showIcon = true }) {
  const getRiskConfig = (risk) => {
    switch (risk) {
      case 'High':
        return {
          className: 'risk-high',
          icon: AlertTriangle,
          color: 'text-red-400'
        }
      case 'Medium':
        return {
          className: 'risk-medium',
          icon: AlertTriangle,
          color: 'text-yellow-400'
        }
      case 'Low':
        return {
          className: 'risk-low',
          icon: CheckCircle,
          color: 'text-green-400'
        }
      default:
        return {
          className: 'bg-gray-500/20 text-gray-400 border border-gray-500/50',
          icon: null,
          color: 'text-gray-400'
        }
    }
  }

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base'
  }

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  }

  const config = getRiskConfig(risk)
  const Icon = config.icon

  return (
    <span className={`inline-flex items-center space-x-1 ${config.className} ${sizeClasses[size]} rounded-full font-semibold`}>
      {showIcon && Icon && <Icon className={`${iconSizes[size]} ${config.color}`} />}
      <span>{risk || 'Unknown'}</span>
    </span>
  )
}

export function RiskGauge({ probability, size = 'md' }) {
  const getRiskLevel = (prob) => {
    if (prob >= 70) return { level: 'Low', color: 'from-green-500 to-green-600' }
    if (prob >= 40) return { level: 'Medium', color: 'from-yellow-500 to-yellow-600' }
    return { level: 'High', color: 'from-red-500 to-red-600' }
  }

  const sizeConfig = {
    sm: { width: 'w-16 h-16', text: 'text-lg' },
    md: { width: 'w-24 h-24', text: 'text-xl' },
    lg: { width: 'w-32 h-32', text: 'text-3xl' }
  }

  const risk = getRiskLevel(probability)
  const config = sizeConfig[size]

  return (
    <div className="relative inline-flex items-center justify-center">
      <div className={`${config.width} rounded-full bg-gradient-to-br ${risk.color} p-1`}>
        <div className="w-full h-full rounded-full bg-dark flex items-center justify-center">
          <div className={`${config.text} font-bold gradient-text`}>
            {probability?.toFixed(1)}%
          </div>
        </div>
      </div>
    </div>
  )
}
