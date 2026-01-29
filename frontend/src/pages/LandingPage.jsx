import React from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, Brain, Shield, Zap, ArrowRight, CheckCircle } from 'lucide-react'
import { motion } from 'framer-motion'

export function LandingPage() {
  const features = [
    {
      icon: Brain,
      title: 'AI-Powered Predictions',
      description: 'Advanced machine learning models analyze customer behavior to predict renewal probability with 95%+ accuracy.'
    },
    {
      icon: Shield,
      title: 'Risk Classification',
      description: 'Automatically categorize customers into High, Medium, and Low risk tiers for proactive retention strategies.'
    },
    {
      icon: Zap,
      title: 'Real-time Insights',
      description: 'Get instant predictions and explanations when adding new customer data to your system.'
    }
  ]

  const metrics = [
    { label: 'Prediction Accuracy', value: '95%+' },
    { label: 'Customer Coverage', value: '100%' },
    { label: 'Response Time', value: '< 1s' },
    { label: 'Integration', value: 'Full Stack' }
  ]

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="flex-1 flex items-center justify-center px-4 py-20">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-6xl mx-auto text-center"
        >
          <motion.h1 
            className="text-5xl md:text-7xl font-bold mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="gradient-text">Predict Customer</span>
            <br />
            <span className="text-white">Subscription Renewal</span>
          </motion.h1>
          
          <motion.p 
            className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            Enterprise-grade AI platform that helps SaaS companies predict and prevent customer churn with machine learning and real-time analytics.
          </motion.p>
          
          <motion.div 
            className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <Link to="/signup" className="btn-primary group">
              Get Started Free
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/login" className="btn-secondary">
              Login to Dashboard
            </Link>
          </motion.div>

          {/* Metrics */}
          <motion.div 
            className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            {metrics.map((metric, index) => (
              <div key={index} className="card-glass text-center">
                <div className="text-3xl font-bold gradient-text mb-2">{metric.value}</div>
                <div className="text-sm text-gray-400">{metric.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.h2 
            className="text-4xl font-bold text-center mb-12 gradient-text"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Why Choose RenewalAI?
          </motion.h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                className="card-glass group hover:scale-105"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary/30 transition-colors">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section className="py-20 px-4 border-t border-glass-border">
        <div className="max-w-6xl mx-auto">
          <motion.h2 
            className="text-4xl font-bold text-center mb-12 gradient-text"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Complete ML-Powered Platform
          </motion.h2>
          
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h3 className="text-2xl font-semibold text-white mb-6">Enterprise Features</h3>
              <div className="space-y-4">
                {[
                  'Multiple ML models (Logistic Regression, Random Forest, XGBoost)',
                  'Real-time prediction with SHAP explainability',
                  'Manual customer data entry with instant ML inference',
                  'MySQL database with full CRUD operations',
                  'Glassmorphic UI with 3D animated backgrounds',
                  'JWT authentication and secure API endpoints'
                ].map((item, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-gray-300">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>
            
            <motion.div
              className="card-glass p-8"
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h4 className="text-xl font-semibold text-white mb-4">Tech Stack</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <h5 className="text-primary font-semibold mb-2">Frontend</h5>
                  <ul className="text-gray-400 space-y-1">
                    <li>• React.js (Vite)</li>
                    <li>• Tailwind CSS</li>
                    <li>• Three.js + React Three Fiber</li>
                    <li>• GSAP Animations</li>
                  </ul>
                </div>
                <div>
                  <h5 className="text-primary font-semibold mb-2">Backend</h5>
                  <ul className="text-gray-400 space-y-1">
                    <li>• Python Flask</li>
                    <li>• SQLAlchemy ORM</li>
                    <li>• JWT Authentication</li>
                    <li>• MySQL Database</li>
                  </ul>
                </div>
                <div>
                  <h5 className="text-primary font-semibold mb-2">ML/AI</h5>
                  <ul className="text-gray-400 space-y-1">
                    <li>• scikit-learn</li>
                    <li>• XGBoost</li>
                    <li>• SHAP for explainability</li>
                    <li>• pandas & numpy</li>
                  </ul>
                </div>
                <div>
                  <h5 className="text-primary font-semibold mb-2">Features</h5>
                  <ul className="text-gray-400 space-y-1">
                    <li>• Real-time predictions</li>
                    <li>• Risk classification</li>
                    <li>• Feature importance</li>
                    <li>• Interactive dashboard</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h2 
            className="text-4xl font-bold mb-6 gradient-text"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Ready to Transform Your Customer Retention?
          </motion.h2>
          
          <motion.p 
            className="text-xl text-gray-300 mb-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Join thousands of SaaS companies using AI to predict and prevent customer churn.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <Link to="/signup" className="btn-primary text-lg px-8 py-4 group">
              Start Your Free Trial
              <ArrowRight className="w-6 h-6 ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
