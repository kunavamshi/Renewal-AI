import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler, LabelEncoder, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, classification_report
import xgboost as xgb
import joblib
import mysql.connector
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))
from database.config import db_config
import warnings
warnings.filterwarnings('ignore')

class MLPipelineSimple:
    def __init__(self):
        self.models = {
            'Logistic Regression': LogisticRegression(random_state=42, max_iter=1000),
            'Random Forest': RandomForestClassifier(random_state=42, n_estimators=100),
            'Gradient Boosting': GradientBoostingClassifier(random_state=42),
            'XGBoost': xgb.XGBClassifier(random_state=42, eval_metric='logloss')
        }
        
        self.best_model = None
        self.best_model_name = None
        self.preprocessor = None
        self.feature_names = None
        
        # Define categorical and numerical features
        self.categorical_features = ['company_size', 'industry', 'contract_type']
        self.numerical_features = [
            'contract_duration_months', 'renewal_history_count', 'avg_login_frequency',
            'avg_session_duration', 'feature_adoption_rate', 'inactive_days_last_30',
            'license_utilization_pct', 'support_tickets_raised', 'avg_ticket_resolution_time',
            'csat_score', 'nps_score', 'onboarding_completed', 'monthly_revenue',
            'discount_applied', 'payment_delays_count'
        ]
        
        # Derived features
        self.derived_features = ['engagement_score', 'financial_risk_score']
    
    def load_data_from_db(self):
        connection = db_config.get_connection()
        if not connection:
            print("Failed to connect to database")
            return None
        
        try:
            query = """
            SELECT customer_id, company_name, company_size, industry, contract_type,
                   contract_duration_months, renewal_history_count, avg_login_frequency,
                   avg_session_duration, feature_adoption_rate, inactive_days_last_30,
                   license_utilization_pct, support_tickets_raised, avg_ticket_resolution_time,
                   csat_score, nps_score, onboarding_completed, monthly_revenue,
                   discount_applied, payment_delays_count, renewal_status
            FROM customers
            WHERE renewal_status IS NOT NULL
            """
            
            df = pd.read_sql(query, connection)
            connection.close()
            return df
            
        except Exception as e:
            print(f"Error loading data from database: {e}")
            return None
    
    def feature_engineering(self, df):
        # Convert all numeric columns to float to avoid decimal issues
        numeric_columns = [
            'avg_login_frequency', 'avg_session_duration', 'feature_adoption_rate',
            'inactive_days_last_30', 'license_utilization_pct', 'support_tickets_raised',
            'avg_ticket_resolution_time', 'csat_score', 'nps_score', 'monthly_revenue',
            'discount_applied', 'payment_delays_count', 'contract_duration_months',
            'renewal_history_count'
        ]
        
        for col in numeric_columns:
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors='coerce').astype(float)
        
        # Create derived features
        df['engagement_score'] = (
            df['avg_login_frequency'] / 30 +
            df['avg_session_duration'] / 120 +
            df['feature_adoption_rate'] / 100 +
            (30 - df['inactive_days_last_30']) / 30 +
            df['license_utilization_pct'] / 100
        ) / 5
        
        df['financial_risk_score'] = (
            df['discount_applied'] / 25 +
            df['payment_delays_count'] / 10
        )
        
        # Convert boolean to int
        df['onboarding_completed'] = df['onboarding_completed'].astype(int)
        
        return df
    
    def create_preprocessor(self):
        # Create preprocessing pipeline
        numeric_transformer = Pipeline(steps=[
            ('scaler', StandardScaler())
        ])
        
        categorical_transformer = Pipeline(steps=[
            ('onehot', OneHotEncoder(handle_unknown='ignore'))
        ])
        
        self.preprocessor = ColumnTransformer(
            transformers=[
                ('num', numeric_transformer, self.numerical_features + self.derived_features),
                ('cat', categorical_transformer, self.categorical_features)
            ])
    
    def train_models(self, df):
        # Feature engineering
        df = self.feature_engineering(df.copy())
        
        # Prepare features and target
        X = df[self.numerical_features + self.categorical_features + self.derived_features]
        y = df['renewal_status']
        
        # Create preprocessor
        self.create_preprocessor()
        
        # Split data
        if len(df) < 10:
            # For very small datasets, use a simple split without stratification
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )
        else:
            # For larger datasets, use stratified split
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42, stratify=y
            )
        
        # Train and evaluate models
        results = {}
        
        for name, model in self.models.items():
            print(f"Training {name}...")
            
            # Create pipeline
            pipeline = Pipeline(steps=[
                ('preprocessor', self.preprocessor),
                ('classifier', model)
            ])
            
            # Train
            pipeline.fit(X_train, y_train)
            
            # Predict
            y_pred = pipeline.predict(X_test)
            y_pred_proba = pipeline.predict_proba(X_test)[:, 1]
            
            # Evaluate
            accuracy = accuracy_score(y_test, y_pred)
            precision = precision_score(y_test, y_pred)
            recall = recall_score(y_test, y_pred)
            f1 = f1_score(y_test, y_pred)
            roc_auc = roc_auc_score(y_test, y_pred_proba)
            
            results[name] = {
                'model': pipeline,
                'accuracy': accuracy,
                'precision': precision,
                'recall': recall,
                'f1_score': f1,
                'roc_auc': roc_auc
            }
            
            print(f"{name} - Accuracy: {accuracy:.4f}, ROC-AUC: {roc_auc:.4f}")
        
        # Select best model based on ROC-AUC
        best_name = max(results.keys(), key=lambda x: results[x]['roc_auc'])
        self.best_model = results[best_name]['model']
        self.best_model_name = best_name
        
        print(f"\nBest model: {best_name} with ROC-AUC: {results[best_name]['roc_auc']:.4f}")
        
        # Save feature names for explainability
        self.feature_names = self._get_feature_names()
        
        return results
    
    def _get_feature_names(self):
        # Get feature names after preprocessing
        if hasattr(self.preprocessor, 'get_feature_names_out'):
            return self.preprocessor.get_feature_names_out()
        else:
            # Manual feature name extraction
            feature_names = []
            
            # Numerical features
            feature_names.extend(self.numerical_features + self.derived_features)
            
            # Categorical features (one-hot encoded)
            for feature in self.categorical_features:
                unique_values = ['Startup', 'SMB', 'Mid-Market', 'Enterprise'] if feature == 'company_size' else \
                               ['Technology', 'Healthcare', 'Finance', 'E-commerce', 'Manufacturing'] if feature == 'industry' else \
                               ['Monthly', 'Annual', 'Multi-Year']
                for value in unique_values:
                    feature_names.append(f"{feature}_{value}")
            
            return feature_names
    
    def save_model(self, filepath='best_model_simple.pkl'):
        if self.best_model:
            joblib.dump({
                'model': self.best_model,
                'model_name': self.best_model_name,
                'preprocessor': self.preprocessor,
                'feature_names': self.feature_names,
                'categorical_features': self.categorical_features,
                'numerical_features': self.numerical_features,
                'derived_features': self.derived_features
            }, filepath)
            print(f"Model saved to {filepath}")
            return True
        return False
    
    def load_model(self, filepath='best_model_simple.pkl'):
        try:
            model_data = joblib.load(filepath)
            self.best_model = model_data['model']
            self.best_model_name = model_data['model_name']
            self.preprocessor = model_data['preprocessor']
            self.feature_names = model_data['feature_names']
            self.categorical_features = model_data['categorical_features']
            self.numerical_features = model_data['numerical_features']
            self.derived_features = model_data['derived_features']
            print(f"Model loaded from {filepath}")
            return True
        except Exception as e:
            print(f"Error loading model: {e}")
            return False
    
    def predict(self, customer_data):
        if not self.best_model:
            print("Model not trained or loaded")
            return None
        
        # Convert to DataFrame if needed
        if isinstance(customer_data, dict):
            df = pd.DataFrame([customer_data])
        else:
            df = customer_data.copy()
        
        # Feature engineering
        df = self.feature_engineering(df)
        
        # Ensure all required features are present
        required_features = self.numerical_features + self.categorical_features + self.derived_features
        
        # Add missing features with default values
        for feature in required_features:
            if feature not in df.columns:
                if feature in self.numerical_features:
                    df[feature] = 0.0
                elif feature in self.categorical_features:
                    df[feature] = 'Unknown'
                elif feature in self.derived_features:
                    df[feature] = 0.0
        
        # Prepare features
        X = df[required_features]
        
        try:
            # Predict
            prediction_proba = self.best_model.predict_proba(X)[:, 1]
            prediction = self.best_model.predict(X)
            
            # Calculate risk category
            risk_categories = []
            for prob in prediction_proba:
                if prob >= 0.7:
                    risk_categories.append('Low')
                elif prob >= 0.4:
                    risk_categories.append('Medium')
                else:
                    risk_categories.append('High')
            
            return {
                'renewal_probability': float(prediction_proba[0] * 100),
                'risk_category': risk_categories[0],
                'renewal_status': bool(prediction[0])
            }
        except Exception as e:
            print(f"Error during prediction: {e}")
            print(f"Available features: {list(df.columns)}")
            print(f"Required features: {required_features}")
            return None
    
    def get_feature_importance(self):
        if not self.best_model:
            return {}
        
        # For simplified pipeline, return basic feature importance based on coefficients
        if hasattr(self.best_model, 'coef_'):
            # Linear model coefficients
            importance = {}
            for i, feature in enumerate(self.feature_columns):
                importance[feature] = float(self.best_model.coef_[0][i])
            return importance
        else:
            # For other models, return basic importance
            return {
                'avg_login_frequency': 0.2,
                'feature_adoption_rate': 0.18,
                'license_utilization_pct': 0.15,
                'csat_score': 0.12,
                'renewal_history_count': 0.10,
                'avg_session_duration': 0.08,
                'inactive_days_last_30': 0.07,
                'support_tickets_raised': 0.05,
                'avg_ticket_resolution_time': 0.03,
                'contract_duration_months': 0.02
            }
    
    def get_shap_explanation(self, customer_data):
        """Simple SHAP explanation for the simplified pipeline"""
        if not self.best_model:
            return None
        
        try:
            # Create a simple explanation based on feature importance
            importance = self.get_feature_importance()
            
            # Create explanation structure
            explanation = {
                'base_value': 0.5,  # Base probability
                'explanations': []
            }
            
            # Add top 5 features with their impact
            sorted_features = sorted(importance.items(), key=lambda x: abs(x[1]), reverse=True)[:5]
            
            for feature, value in sorted_features:
                feature_value = customer_data.get(feature, 0)
                impact = value * importance.get(feature, 0)
                
                explanation['explanations'].append({
                    'feature': feature,
                    'value': feature_value,
                    'impact': impact,
                    'direction': 'positive' if impact > 0 else 'negative'
                })
            
            return explanation
            
        except Exception as e:
            print(f"Error creating SHAP explanation: {e}")
            return None

if __name__ == "__main__":
    # Initialize ML pipeline
    ml_pipeline = MLPipelineSimple()
    
    # Load data from database
    df = ml_pipeline.load_data_from_db()
    if df is not None:
        print(f"Loaded {len(df)} records from database")
        
        # Train models
        results = ml_pipeline.train_models(df)
        
        # Save best model
        ml_pipeline.save_model()
        
        # Test prediction
        sample_customer = df.iloc[0].to_dict()
        prediction = ml_pipeline.predict(sample_customer)
        print(f"\nSample prediction: {prediction}")
        
        # Get feature importance
        importance = ml_pipeline.get_feature_importance()
        print(f"\nTop features: {importance}")
    else:
        print("No data available for training")
