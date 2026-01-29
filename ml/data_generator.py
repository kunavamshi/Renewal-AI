import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta
import mysql.connector
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))
from database.config import db_config

class DataGenerator:
    def __init__(self):
        self.company_names = [
            'TechCorp Solutions', 'DataFlow Inc', 'CloudNine Systems', 'StartupXYZ', 
            'MegaCorp Industries', 'InnovateTech', 'DigitalTransform', 'CloudFirst',
            'DataDriven Co', 'AI Solutions', 'SmartSystems', 'FutureTech', 'NextGen',
            'TechPioneers', 'DigitalEdge', 'CloudMasters', 'DataWizards', 'AI Innovators',
            'SmartAnalytics', 'FutureProof', 'TechLeaders', 'DigitalNexus', 'CloudVision',
            'DataScience Pro', 'AI Dynamics', 'SmartCloud', 'FutureData', 'TechInnovate',
            'DigitalMatrix', 'CloudPower', 'DataBrain', 'AI Catalyst', 'SmartFuture'
        ]
        
        self.industries = [
            'Technology', 'Healthcare', 'Finance', 'E-commerce', 'Manufacturing',
            'Education', 'Retail', 'Telecommunications', 'Energy', 'Transportation',
            'Real Estate', 'Insurance', 'Media', 'Consulting', 'Government'
        ]
        
        self.company_sizes = ['Startup', 'SMB', 'Mid-Market', 'Enterprise']
        self.contract_types = ['Monthly', 'Annual', 'Multi-Year']
    
    def generate_customer_data(self, num_records=100):
        customers = []
        
        for i in range(num_records):
            company_size = random.choice(self.company_sizes)
            industry = random.choice(self.industries)
            contract_type = random.choice(self.contract_types)
            
            # Base metrics influenced by company size
            size_multiplier = {
                'Startup': 0.5,
                'SMB': 0.75,
                'Mid-Market': 1.0,
                'Enterprise': 1.5
            }[company_size]
            
            # Generate realistic usage patterns
            avg_login_frequency = np.random.normal(10 * size_multiplier, 3)
            avg_login_frequency = max(1, min(30, avg_login_frequency))
            
            avg_session_duration = np.random.normal(30 * size_multiplier, 10)
            avg_session_duration = max(5, min(120, avg_session_duration))
            
            feature_adoption_rate = np.random.normal(60 + (size_multiplier - 0.5) * 20, 15)
            feature_adoption_rate = max(10, min(100, feature_adoption_rate))
            
            inactive_days_last_30 = int(np.random.normal(5 - size_multiplier * 2, 3))
            inactive_days_last_30 = max(0, min(30, inactive_days_last_30))
            
            license_utilization_pct = np.random.normal(70 + size_multiplier * 10, 15)
            license_utilization_pct = max(20, min(100, license_utilization_pct))
            
            # Support metrics
            support_tickets_raised = int(np.random.normal(5 - size_multiplier, 2))
            support_tickets_raised = max(0, min(20, support_tickets_raised))
            
            avg_ticket_resolution_time = np.random.normal(48 - size_multiplier * 10, 15)
            avg_ticket_resolution_time = max(1, min(168, avg_ticket_resolution_time))
            
            csat_score = np.random.normal(3.5 + size_multiplier * 0.5, 0.8)
            csat_score = max(1, min(5, csat_score))
            
            nps_score = int(np.random.normal(size_multiplier * 2, 3))
            nps_score = max(-10, min(10, nps_score))
            
            # Financial metrics
            monthly_revenue = np.random.normal(2000 * size_multiplier, 1000 * size_multiplier)
            monthly_revenue = max(100, min(20000, monthly_revenue))
            
            discount_applied = np.random.normal(10 - size_multiplier * 2, 5)
            discount_applied = max(0, min(25, discount_applied))
            
            payment_delays_count = int(np.random.normal(2 - size_multiplier * 0.5, 1))
            payment_delays_count = max(0, min(10, payment_delays_count))
            
            # Contract details
            contract_duration_months = {
                'Monthly': 1,
                'Annual': 12,
                'Multi-Year': random.choice([24, 36])
            }[contract_type]
            
            renewal_history_count = int(np.random.normal(size_multiplier * 2, 1))
            renewal_history_count = max(0, min(10, renewal_history_count))
            
            # Calculate renewal probability based on features
            engagement_score = (avg_login_frequency/30 + avg_session_duration/120 + 
                              feature_adoption_rate/100 + (30-inactive_days_last_30)/30 + 
                              license_utilization_pct/100) / 5
            
            support_score = max(0, (5 - csat_score/5) + (support_tickets_raised/20) + 
                              (avg_ticket_resolution_time/168) - (nps_score/10))
            
            financial_score = max(0, (discount_applied/25) + (payment_delays_count/10))
            
            renewal_probability_raw = engagement_score - support_score * 0.3 - financial_score * 0.2
            renewal_probability = max(0, min(100, renewal_probability_raw * 100))
            
            # Determine renewal status based on probability
            renewal_status = random.random() < (renewal_probability / 100)
            
            customer = {
                'company_name': f"{self.company_names[i % len(self.company_names)]} {i+1}",
                'company_size': company_size,
                'industry': industry,
                'contract_type': contract_type,
                'contract_duration_months': contract_duration_months,
                'renewal_history_count': renewal_history_count,
                'avg_login_frequency': round(avg_login_frequency, 2),
                'avg_session_duration': round(avg_session_duration, 2),
                'feature_adoption_rate': round(feature_adoption_rate, 2),
                'inactive_days_last_30': inactive_days_last_30,
                'license_utilization_pct': round(license_utilization_pct, 2),
                'support_tickets_raised': support_tickets_raised,
                'avg_ticket_resolution_time': round(avg_ticket_resolution_time, 2),
                'csat_score': round(csat_score, 1),
                'nps_score': nps_score,
                'onboarding_completed': random.choice([True, False]),
                'monthly_revenue': round(monthly_revenue, 2),
                'discount_applied': round(discount_applied, 2),
                'payment_delays_count': payment_delays_count,
                'renewal_status': renewal_status
            }
            
            customers.append(customer)
        
        return pd.DataFrame(customers)
    
    def save_to_database(self, df):
        connection = db_config.get_connection()
        if not connection:
            print("Failed to connect to database")
            return False
        
        try:
            cursor = connection.cursor()
            
            for _, row in df.iterrows():
                query = """
                INSERT INTO customers (
                    company_name, company_size, industry, contract_type, contract_duration_months,
                    renewal_history_count, avg_login_frequency, avg_session_duration, feature_adoption_rate,
                    inactive_days_last_30, license_utilization_pct, support_tickets_raised,
                    avg_ticket_resolution_time, csat_score, nps_score, onboarding_completed,
                    monthly_revenue, discount_applied, payment_delays_count, renewal_status
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """
                
                values = (
                    row['company_name'], row['company_size'], row['industry'], row['contract_type'],
                    row['contract_duration_months'], row['renewal_history_count'],
                    row['avg_login_frequency'], row['avg_session_duration'], row['feature_adoption_rate'],
                    row['inactive_days_last_30'], row['license_utilization_pct'], row['support_tickets_raised'],
                    row['avg_ticket_resolution_time'], row['csat_score'], row['nps_score'],
                    row['onboarding_completed'], row['monthly_revenue'], row['discount_applied'],
                    row['payment_delays_count'], row['renewal_status']
                )
                
                cursor.execute(query, values)
            
            print(f"Successfully inserted {len(df)} records into database")
            return True
            
        except Exception as e:
            print(f"Error saving to database: {e}")
            return False
        finally:
            cursor.close()
            connection.close()

if __name__ == "__main__":
    generator = DataGenerator()
    
    # Generate 100+ dummy records
    df = generator.generate_customer_data(150)
    
    # Save to CSV for backup
    df.to_csv('customer_data.csv', index=False)
    print(f"Generated {len(df)} customer records")
    
    # Save to database
    generator.save_to_database(df)
