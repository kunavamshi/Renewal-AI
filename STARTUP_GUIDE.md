# 🚀 Quick Start Guide

## Prerequisites
- Python 3.8+
- Node.js 16+
- MySQL 8.0
- Git

## 📋 Setup Steps

### 1. Database Setup (5 minutes)
```bash
# Install MySQL if not already installed
# On Ubuntu/Debian:
sudo apt update && sudo apt install mysql-server

# On macOS (using Homebrew):
brew install mysql

# Start MySQL service
sudo systemctl start mysql  # Linux
brew services start mysql  # macOS

# Create database and user
mysql -u root -p
CREATE DATABASE saas_renewal_db;
CREATE USER 'saas_user'@'localhost' IDENTIFIED BY 'saas_password';
GRANT ALL PRIVILEGES ON saas_renewal_db.* TO 'saas_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# Import schema
mysql -u saas_user -p saas_renewal_db < database/schema.sql
```

### 2. Backend Setup (10 minutes)
```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your database credentials:
# DB_HOST=localhost
# DB_USER=saas_user
# DB_PASSWORD=saas_password
# DB_NAME=saas_renewal_db

# Generate sample data and train ML models
cd ../ml
python data_generator.py
python ml_pipeline.py

# Start Flask server
cd ../backend
python app.py
```

### 3. Frontend Setup (5 minutes)
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### 4. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Login**: Use the signup page to create an account

## 🧪 Test the System

### 1. Create Test Account
1. Go to http://localhost:3000
2. Click "Sign up"
3. Create a new account

### 2. Add Customer Data
1. Login to your account
2. Navigate to "Add Customer"
3. Fill in customer information
4. Click "Save Customer & Predict"
5. View the ML prediction results

### 3. Explore Features
- **Dashboard**: View analytics and KPIs
- **Customers**: Browse and manage customer data
- **Prediction Simulator**: Test what-if scenarios
- **Customer Details**: View detailed analysis with SHAP explanations

## 🔧 Troubleshooting

### Common Issues

#### Database Connection Error
```
Error: Access denied for user 'saas_user'@'localhost'
```
**Solution**: Check your database credentials in `.env` file and ensure MySQL user exists.

#### ML Model Not Found
```
Error: Model not trained or loaded
```
**Solution**: Run the ML pipeline:
```bash
cd ml
python ml_pipeline.py
```

#### Frontend Build Errors
```
Error: Module not found
```
**Solution**: Install missing dependencies:
```bash
cd frontend
npm install
```

#### Port Already in Use
```
Error: Port 3000 is already in use
```
**Solution**: Kill the process or use different port:
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
npm run dev -- --port 3001
```

### Verification Commands

#### Check Database Connection
```bash
mysql -u saas_user -p saas_renewal_db -e "SHOW TABLES;"
```

#### Check Backend Health
```bash
curl http://localhost:5000/api/dashboard/stats
```

#### Check Frontend Build
```bash
cd frontend
npm run build
```

## 🐳 Docker Setup (Alternative)

### Using Docker Compose
```bash
# Build and start all services
docker-compose up --build

# Run in background
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f
```

### Docker Commands
```bash
# View running containers
docker ps

# Access backend container
docker exec -it saas_renewal_backend bash

# Access database container
docker exec -it saas_renewal_mysql mysql -u root -p
```

## 📊 Sample Data

The system comes with pre-generated sample data for testing:
- 150+ customer records
- Realistic usage patterns
- Various industries and company sizes
- ML-ready features for predictions

## 🎯 Next Steps

1. **Explore the Dashboard**: View analytics and KPIs
2. **Add Real Customers**: Use the manual data entry form
3. **Test Predictions**: Try the prediction simulator
4. **View Explanations**: Check SHAP feature importance
5. **Customize**: Modify the ML models or UI as needed

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review the logs in terminal
3. Ensure all prerequisites are installed
4. Verify database connection settings

## 🚀 Production Deployment

For production deployment:
1. Use environment variables for sensitive data
2. Set up proper database security
3. Configure reverse proxy (Nginx)
4. Enable HTTPS/SSL
5. Set up monitoring and logging
6. Use Docker containers for scalability

---

**Ready to start predicting customer renewals! 🎉**
