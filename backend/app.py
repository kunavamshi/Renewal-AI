from flask import Flask, request, jsonify
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
import os
from datetime import datetime, timedelta
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'database'))

from config import db_config
from ml.ml_pipeline_simple import MLPipelineSimple
from services.analysis_service import analysis_service

app = Flask(__name__)

# Configuration
app.config['SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'your_super_secret_jwt_key_here')
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'your_super_secret_jwt_key_here')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=int(os.getenv('JWT_ACCESS_TOKEN_EXPIRES', 24)))
app.config['SQLALCHEMY_DATABASE_URI'] = f"mysql+pymysql://{db_config.user}:{db_config.password.replace('@', '%40')}@{db_config.host}:{db_config.port}/{db_config.database}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize extensions
jwt = JWTManager(app)
CORS(app)
db = SQLAlchemy(app)

# Initialize ML Pipeline
ml_pipeline = MLPipelineSimple()

# Database Models
class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.TIMESTAMP, default=datetime.utcnow)
    updated_at = db.Column(db.TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow)

class Customer(db.Model):
    __tablename__ = 'customers'
    customer_id = db.Column(db.Integer, primary_key=True)
    company_name = db.Column(db.String(255), nullable=False)
    company_size = db.Column(db.Enum('Startup', 'SMB', 'Mid-Market', 'Enterprise'), nullable=False)
    industry = db.Column(db.String(100), nullable=False)
    contract_type = db.Column(db.Enum('Monthly', 'Annual', 'Multi-Year'), nullable=False)
    contract_duration_months = db.Column(db.Integer, nullable=False)
    renewal_history_count = db.Column(db.Integer, default=0)
    avg_login_frequency = db.Column(db.DECIMAL(10, 2), nullable=False)
    avg_session_duration = db.Column(db.DECIMAL(10, 2), nullable=False)
    feature_adoption_rate = db.Column(db.DECIMAL(5, 2), nullable=False)
    inactive_days_last_30 = db.Column(db.Integer, nullable=False)
    license_utilization_pct = db.Column(db.DECIMAL(5, 2), nullable=False)
    support_tickets_raised = db.Column(db.Integer, nullable=False)
    avg_ticket_resolution_time = db.Column(db.DECIMAL(10, 2), nullable=False)
    csat_score = db.Column(db.DECIMAL(3, 1), nullable=False)
    nps_score = db.Column(db.Integer, nullable=False)
    onboarding_completed = db.Column(db.Boolean, default=False)
    monthly_revenue = db.Column(db.DECIMAL(10, 2), nullable=False)
    discount_applied = db.Column(db.DECIMAL(5, 2), default=0.00)
    payment_delays_count = db.Column(db.Integer, default=0)
    renewal_probability = db.Column(db.DECIMAL(5, 2))
    risk_category = db.Column(db.Enum('High', 'Medium', 'Low'))
    analyzed_at = db.Column(db.DateTime)
    renewal_status = db.Column(db.Boolean)
    created_at = db.Column(db.TIMESTAMP, default=datetime.utcnow)
    updated_at = db.Column(db.TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow)

# Authentication Routes
@app.route('/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        
        # Validate input
        if not data or not data.get('username') or not data.get('email') or not data.get('password'):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Check if user already exists
        if User.query.filter_by(username=data['username']).first():
            return jsonify({'error': 'Username already exists'}), 400
        
        if User.query.filter_by(email=data['email']).first():
            return jsonify({'error': 'Email already exists'}), 400
        
        # Create new user
        user = User(
            username=data['username'],
            email=data['email'],
            password_hash=generate_password_hash(data['password'])
        )
        
        db.session.add(user)
        db.session.commit()
        
        # Create access token
        access_token = create_access_token(identity=user.id)
        
        return jsonify({
            'message': 'User registered successfully',
            'access_token': access_token,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email
            }
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        
        if not data or not data.get('username') or not data.get('password'):
            return jsonify({'error': 'Missing username or password'}), 400
        
        user = User.query.filter_by(username=data['username']).first()
        
        if not user or not check_password_hash(user.password_hash, data['password']):
            return jsonify({'error': 'Invalid credentials'}), 401
        
        access_token = create_access_token(identity=user.id)
        
        return jsonify({
            'message': 'Login successful',
            'access_token': access_token,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Customer CRUD Routes
@app.route('/customers', methods=['GET'])
@jwt_required()
def get_customers():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        search = request.args.get('search', '')
        
        query = Customer.query
        
        if search:
            query = query.filter(Customer.company_name.contains(search))
        
        customers = query.paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        result = []
        for customer in customers.items:
            result.append({
                'customer_id': customer.customer_id,
                'company_name': customer.company_name,
                'company_size': customer.company_size,
                'industry': customer.industry,
                'contract_type': customer.contract_type,
                'monthly_revenue': float(customer.monthly_revenue),
                'renewal_probability': float(customer.renewal_probability) if customer.renewal_probability else None,
                'risk_category': customer.risk_category,
                'created_at': customer.created_at.isoformat()
            })
        
        return jsonify({
            'customers': result,
            'total_customers': customers.total,
            'total_pages': customers.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/customers/<int:customer_id>', methods=['GET'])
@jwt_required()
def get_customer(customer_id):
    try:
        customer = Customer.query.get_or_404(customer_id)
        
        return jsonify({
            'customer_id': customer.customer_id,
            'company_name': customer.company_name,
            'company_size': customer.company_size,
            'industry': customer.industry,
            'contract_type': customer.contract_type,
            'contract_duration_months': customer.contract_duration_months,
            'renewal_history_count': customer.renewal_history_count,
            'avg_login_frequency': float(customer.avg_login_frequency),
            'avg_session_duration': float(customer.avg_session_duration),
            'feature_adoption_rate': float(customer.feature_adoption_rate),
            'inactive_days_last_30': customer.inactive_days_last_30,
            'license_utilization_pct': float(customer.license_utilization_pct),
            'support_tickets_raised': customer.support_tickets_raised,
            'avg_ticket_resolution_time': float(customer.avg_ticket_resolution_time),
            'csat_score': float(customer.csat_score),
            'nps_score': customer.nps_score,
            'onboarding_completed': customer.onboarding_completed,
            'monthly_revenue': float(customer.monthly_revenue),
            'discount_applied': float(customer.discount_applied),
            'payment_delays_count': customer.payment_delays_count,
            'renewal_probability': float(customer.renewal_probability) if customer.renewal_probability else None,
            'risk_category': customer.risk_category,
            'renewal_status': customer.renewal_status,
            'created_at': customer.created_at.isoformat(),
            'updated_at': customer.updated_at.isoformat()
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/customers', methods=['POST'])
@jwt_required()
def create_customer():
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = [
            'company_name', 'company_size', 'industry', 'contract_type',
            'contract_duration_months', 'avg_login_frequency', 'avg_session_duration',
            'feature_adoption_rate', 'inactive_days_last_30', 'license_utilization_pct',
            'support_tickets_raised', 'avg_ticket_resolution_time', 'csat_score',
            'nps_score', 'monthly_revenue'
        ]
        
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Create customer
        customer = Customer(
            company_name=data['company_name'],
            company_size=data['company_size'],
            industry=data['industry'],
            contract_type=data['contract_type'],
            contract_duration_months=data['contract_duration_months'],
            renewal_history_count=data.get('renewal_history_count', 0),
            avg_login_frequency=data['avg_login_frequency'],
            avg_session_duration=data['avg_session_duration'],
            feature_adoption_rate=data['feature_adoption_rate'],
            inactive_days_last_30=data['inactive_days_last_30'],
            license_utilization_pct=data['license_utilization_pct'],
            support_tickets_raised=data['support_tickets_raised'],
            avg_ticket_resolution_time=data['avg_ticket_resolution_time'],
            csat_score=data['csat_score'],
            nps_score=data['nps_score'],
            onboarding_completed=data.get('onboarding_completed', False),
            monthly_revenue=data['monthly_revenue'],
            discount_applied=data.get('discount_applied', 0.00),
            payment_delays_count=data.get('payment_delays_count', 0)
        )
        
        # Run ML prediction
        prediction = ml_pipeline.predict(data)
        if prediction:
            customer.renewal_probability = prediction['renewal_probability']
            customer.risk_category = prediction['risk_category']
            customer.renewal_status = prediction['renewal_status']
        
        db.session.add(customer)
        db.session.commit()
        
        return jsonify({
            'message': 'Customer created successfully',
            'customer_id': customer.customer_id,
            'prediction': prediction
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/customers/<int:customer_id>', methods=['PUT'])
@jwt_required()
def update_customer(customer_id):
    try:
        customer = Customer.query.get_or_404(customer_id)
        data = request.get_json()
        
        # Update fields
        for field in data:
            if hasattr(customer, field) and field not in ['customer_id', 'created_at']:
                setattr(customer, field, data[field])
        
        # Re-run ML prediction if relevant fields changed
        ml_fields = [
            'company_size', 'industry', 'contract_type', 'contract_duration_months',
            'renewal_history_count', 'avg_login_frequency', 'avg_session_duration',
            'feature_adoption_rate', 'inactive_days_last_30', 'license_utilization_pct',
            'support_tickets_raised', 'avg_ticket_resolution_time', 'csat_score',
            'nps_score', 'onboarding_completed', 'monthly_revenue', 'discount_applied',
            'payment_delays_count'
        ]
        
        if any(field in data for field in ml_fields):
            customer_data = {field: getattr(customer, field) for field in ml_fields}
            prediction = ml_pipeline.predict(customer_data)
            if prediction:
                customer.renewal_probability = prediction['renewal_probability']
                customer.risk_category = prediction['risk_category']
                customer.renewal_status = prediction['renewal_status']
        
        customer.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Customer updated successfully',
            'prediction': prediction if any(field in data for field in ml_fields) else None
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/customers/<int:customer_id>', methods=['DELETE'])
@jwt_required()
def delete_customer(customer_id):
    try:
        customer = Customer.query.get_or_404(customer_id)
        db.session.delete(customer)
        db.session.commit()
        
        return jsonify({'message': 'Customer deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# ML Prediction Routes
@app.route('/predict-renewal', methods=['POST'])
@jwt_required()
def predict_renewal():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        prediction = ml_pipeline.predict(data)
        
        if not prediction:
            return jsonify({'error': 'Prediction failed'}), 500
        
        return jsonify({
            'prediction': prediction,
            'feature_importance': ml_pipeline.get_feature_importance()
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/model-metrics', methods=['GET'])
@jwt_required()
def get_model_metrics():
    try:
        # Load data and retrain to get current metrics
        df = ml_pipeline.load_data_from_db()
        if df is None:
            return jsonify({'error': 'No training data available'}), 404
        
        results = ml_pipeline.train_models(df)
        
        metrics = {}
        for model_name, result in results.items():
            metrics[model_name] = {
                'accuracy': result['accuracy'],
                'precision': result['precision'],
                'recall': result['recall'],
                'f1_score': result['f1_score'],
                'roc_auc': result['roc_auc']
            }
        
        return jsonify({
            'metrics': metrics,
            'best_model': ml_pipeline.best_model_name
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/shap-explainability/<int:customer_id>', methods=['GET'])
@jwt_required()
def get_shap_explainability(customer_id):
    try:
        customer = Customer.query.get_or_404(customer_id)
        
        # Prepare customer data for SHAP
        customer_data = {
            'company_size': customer.company_size,
            'industry': customer.industry,
            'contract_type': customer.contract_type,
            'contract_duration_months': customer.contract_duration_months,
            'renewal_history_count': customer.renewal_history_count,
            'avg_login_frequency': float(customer.avg_login_frequency),
            'avg_session_duration': float(customer.avg_session_duration),
            'feature_adoption_rate': float(customer.feature_adoption_rate),
            'inactive_days_last_30': customer.inactive_days_last_30,
            'license_utilization_pct': float(customer.license_utilization_pct),
            'support_tickets_raised': customer.support_tickets_raised,
            'avg_ticket_resolution_time': float(customer.avg_ticket_resolution_time),
            'csat_score': float(customer.csat_score),
            'nps_score': customer.nps_score,
            'onboarding_completed': customer.onboarding_completed,
            'monthly_revenue': float(customer.monthly_revenue),
            'discount_applied': float(customer.discount_applied),
            'payment_delays_count': customer.payment_delays_count
        }
        
        explanation = ml_pipeline.get_shap_explanation(customer_data)
        
        return jsonify({
            'customer_id': customer_id,
            'company_name': customer.company_name,
            'renewal_probability': float(customer.renewal_probability) if customer.renewal_probability else None,
            'risk_category': customer.risk_category,
            'shap_explanation': explanation
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Dashboard Analytics Routes
@app.route('/dashboard/stats', methods=['GET'])
@jwt_required()
def get_dashboard_stats():
    try:
        total_customers = Customer.query.count()
        
        # Risk distribution
        high_risk = Customer.query.filter_by(risk_category='High').count()
        medium_risk = Customer.query.filter_by(risk_category='Medium').count()
        low_risk = Customer.query.filter_by(risk_category='Low').count()
        
        # Average renewal probability
        avg_renewal_prob = db.session.query(db.func.avg(Customer.renewal_probability)).filter(Customer.renewal_probability.isnot(None)).scalar()
        
        # Industry distribution
        industry_stats = db.session.query(
            Customer.industry,
            db.func.count(Customer.customer_id).label('count'),
            db.func.avg(Customer.renewal_probability).label('avg_renewal')
        ).group_by(Customer.industry).all()
        
        # Company size distribution
        size_stats = db.session.query(
            Customer.company_size,
            db.func.count(Customer.customer_id).label('count'),
            db.func.avg(Customer.renewal_probability).label('avg_renewal')
        ).group_by(Customer.company_size).all()
        
        return jsonify({
            'total_customers': total_customers,
            'risk_distribution': {
                'high': high_risk,
                'medium': medium_risk,
                'low': low_risk
            },
            'average_renewal_probability': float(avg_renewal_prob) if avg_renewal_prob else 0,
            'industry_distribution': [
                {'industry': stat[0], 'count': stat[1], 'avg_renewal': float(stat[2]) if stat[2] else 0}
                for stat in industry_stats
            ],
            'size_distribution': [
                {'size': stat[0], 'count': stat[1], 'avg_renewal': float(stat[2]) if stat[2] else 0}
                for stat in size_stats
            ]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Analysis Endpoints
@app.route('/analyze/customer/<int:customer_id>', methods=['POST'])
@jwt_required()
def analyze_single_customer(customer_id):
    try:
        result = analysis_service.analyze_single_customer(customer_id)
        return jsonify({
            'success': True,
            'message': f'Customer {customer_id} analyzed successfully',
            'result': result
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/analyze/all', methods=['POST'])
@jwt_required()
def analyze_all_customers():
    try:
        result = analysis_service.analyze_all_customers()
        return jsonify({
            'success': True,
            'message': 'All customers analyzed successfully',
            'result': result
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/analysis/clear', methods=['POST'])
@jwt_required()
def clear_all_analysis():
    try:
        result = analysis_service.clear_all_analysis()
        return jsonify({
            'success': True,
            'message': 'All analysis cleared successfully',
            'result': result
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/dashboard/metrics', methods=['GET'])
@jwt_required()
def get_dashboard_metrics():
    try:
        metrics = analysis_service.get_dashboard_metrics()
        return jsonify(metrics), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Initialize ML model on startup
def initialize_ml_model():
    try:
        # Try to load existing model
        if not ml_pipeline.load_model('best_model_simple.pkl'):
            # Train new model if no existing model
            df = ml_pipeline.load_data_from_db()
            if df is not None and len(df) > 0:
                ml_pipeline.train_models(df)
                ml_pipeline.save_model('best_model_simple.pkl')
                print("ML model trained and saved successfully")
            else:
                print("No training data available")
        else:
            print("ML model loaded successfully")
    except Exception as e:
        print(f"Error initializing ML model: {e}")

# Initialize ML model immediately
initialize_ml_model()

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, host='0.0.0.0', port=5000)
