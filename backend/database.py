import libsql
from typing import Optional, List, Dict, Any
from config import settings
import logging

logger = logging.getLogger(__name__)


class Database:
    """Turso/LibSQL database connection and query wrapper"""

    def __init__(self):
        self.url = settings.TURSO_DB_URL
        self.auth_token = settings.TURSO_TOKEN
        self.conn = None

    def connect(self):
        """Create database connection"""
        try:
            # Convert libsql:// to https:// for direct connection
            db_url = self.url.replace("libsql://", "https://")
            self.conn = libsql.connect(
                db_url,
                auth_token=self.auth_token
            )
            logger.info("Database connection established")
            return self.conn
        except Exception as e:
            logger.error(f"Database connection failed: {e}")
            raise

    def get_conn(self):
        """Get or create database connection"""
        if self.conn is None:
            self.connect()
        return self.conn

    async def execute(self, query: str, params: Optional[List[Any]] = None) -> Any:
        """Execute a SQL query with parameters"""
        try:
            conn = self.get_conn()
            if params:
                result = conn.execute(query, params)
            else:
                result = conn.execute(query)
            conn.commit()
            return result
        except Exception as e:
            logger.error(f"Query execution failed: {query}, Error: {e}")
            raise

    async def fetch_all(self, query: str, params: Optional[List[Any]] = None) -> List[Dict]:
        """Fetch all rows from query"""
        try:
            conn = self.get_conn()
            if params:
                cursor = conn.execute(query, params)
            else:
                cursor = conn.execute(query)

            # Get column names
            columns = [desc[0] for desc in cursor.description] if cursor.description else []

            # Fetch all rows and convert to dicts
            rows = cursor.fetchall()
            return [dict(zip(columns, row)) for row in rows] if rows else []
        except Exception as e:
            logger.error(f"Fetch all failed: {query}, Error: {e}")
            raise

    async def fetch_one(self, query: str, params: Optional[List[Any]] = None) -> Optional[Dict]:
        """Fetch single row from query"""
        try:
            conn = self.get_conn()
            if params:
                cursor = conn.execute(query, params)
            else:
                cursor = conn.execute(query)

            # Get column names
            columns = [desc[0] for desc in cursor.description] if cursor.description else []

            # Fetch one row and convert to dict
            row = cursor.fetchone()
            return dict(zip(columns, row)) if row else None
        except Exception as e:
            logger.error(f"Fetch one failed: {query}, Error: {e}")
            raise

    async def initialize_schema(self):
        """Create database tables if they don't exist"""
        schema = """
        -- Users table (synced with Clerk)
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            email TEXT UNIQUE,
            name TEXT,
            created_at INTEGER DEFAULT (unixepoch())
        );

        -- Warrior profiles
        CREATE TABLE IF NOT EXISTS warrior_profiles (
            id TEXT PRIMARY KEY,
            user_id TEXT,
            burden_areas TEXT,
            total_prayers INTEGER DEFAULT 0,
            encouragements_sent INTEGER DEFAULT 0,
            last_active INTEGER,
            created_at INTEGER DEFAULT (unixepoch()),
            FOREIGN KEY (user_id) REFERENCES users(id)
        );

        -- Prayer requests
        CREATE TABLE IF NOT EXISTS prayer_requests (
            id TEXT PRIMARY KEY,
            user_id TEXT,
            name TEXT NOT NULL,
            is_anonymous INTEGER DEFAULT 0,
            original_text TEXT NOT NULL,
            generated_text TEXT NOT NULL,
            burden_area TEXT NOT NULL,
            urgency_level TEXT NOT NULL,
            church_name TEXT,
            prayer_count INTEGER DEFAULT 0,
            short_code TEXT UNIQUE NOT NULL,
            created_at INTEGER DEFAULT (unixepoch()),
            updated_at INTEGER DEFAULT (unixepoch()),
            FOREIGN KEY (user_id) REFERENCES users(id)
        );

        -- Prayer logs
        CREATE TABLE IF NOT EXISTS prayer_logs (
            id TEXT PRIMARY KEY,
            warrior_id TEXT,
            request_id TEXT NOT NULL,
            session_id TEXT,
            prayed_at INTEGER DEFAULT (unixepoch()),
            FOREIGN KEY (warrior_id) REFERENCES warrior_profiles(id),
            FOREIGN KEY (request_id) REFERENCES prayer_requests(id)
        );

        -- Encouragements
        CREATE TABLE IF NOT EXISTS encouragements (
            id TEXT PRIMARY KEY,
            request_id TEXT NOT NULL,
            warrior_id TEXT,
            warrior_name TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at INTEGER DEFAULT (unixepoch()),
            FOREIGN KEY (request_id) REFERENCES prayer_requests(id),
            FOREIGN KEY (warrior_id) REFERENCES warrior_profiles(id)
        );

        -- Indexes for performance
        CREATE INDEX IF NOT EXISTS idx_prayer_requests_burden ON prayer_requests(burden_area);
        CREATE INDEX IF NOT EXISTS idx_prayer_requests_urgency ON prayer_requests(urgency_level);
        CREATE INDEX IF NOT EXISTS idx_prayer_requests_created ON prayer_requests(created_at);
        CREATE INDEX IF NOT EXISTS idx_prayer_requests_prayer_count ON prayer_requests(prayer_count);
        CREATE INDEX IF NOT EXISTS idx_prayer_logs_request ON prayer_logs(request_id);
        CREATE INDEX IF NOT EXISTS idx_prayer_logs_warrior ON prayer_logs(warrior_id);
        CREATE INDEX IF NOT EXISTS idx_encouragements_request ON encouragements(request_id);
        """

        queries = [q.strip() for q in schema.split(";") if q.strip()]
        conn = self.get_conn()
        for query in queries:
            try:
                conn.execute(query)
                conn.commit()
            except Exception as e:
                logger.error(f"Schema initialization error: {e}")
                raise

        logger.info(f"Schema initialized successfully")

    async def close(self):
        """Close database connection"""
        if self.conn:
            self.conn.close()
            self.conn = None
            logger.info("Database connection closed")


# Global database instance
db = Database()
