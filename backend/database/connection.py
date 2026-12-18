import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv
import os

load_dotenv()

# PostgreSQL (Supabase) connection.
# The values come from Supabase > Connect > Session pooler.
# DB_USER is checked before USER because Linux servers (Render) already
# have their own USER variable, which is the system user, not the database user.
# RealDictCursor returns every row as a dictionary (column name -> value).
def DatabaseConnection():
    try:
        db_config = psycopg2.connect(
            host=os.getenv('HOST'),
            port=os.getenv('DB_PORT', '5432'),
            user=os.getenv('DB_USER') or os.getenv('USER'),
            password=os.getenv('PASSWORD'),
            dbname=os.getenv('DATABASE'),
            cursor_factory=RealDictCursor,
            sslmode=os.getenv('DB_SSLMODE', 'require')
        )
        return db_config
    except Exception as e:
        return f"Something wrong in database connection:{e}"
