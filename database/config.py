import mysql.connector
from mysql.connector import Error
import os
from dotenv import load_dotenv

load_dotenv()

class DatabaseConfig:
    def __init__(self):
        self.host = os.getenv('DB_HOST', 'localhost')
        self.port = os.getenv('DB_PORT', '3306')
        self.user = os.getenv('DB_USER', 'root')
        self.password = os.getenv('DB_PASSWORD', '')
        self.database = os.getenv('DB_NAME', 'saas_renewal_db')
        
    def get_connection(self):
        try:
            connection = mysql.connector.connect(
                host=self.host,
                port=self.port,
                user=self.user,
                password=self.password,
                database=self.database,
                autocommit=True
            )
            return connection
        except Error as e:
            print(f"Error connecting to MySQL Database: {e}")
            return None
    
    def test_connection(self):
        connection = self.get_connection()
        if connection:
            connection.close()
            return True
        return False

# Initialize database config
db_config = DatabaseConfig()
