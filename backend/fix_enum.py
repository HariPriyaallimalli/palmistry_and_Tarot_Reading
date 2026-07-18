from app.core.database import engine
from sqlalchemy import text

with engine.connect() as conn:
    conn.execute(text("COMMIT"))
    try:
        conn.execute(text("ALTER TYPE userrole ADD VALUE IF NOT EXISTS 'SUPER_ADMIN'"))
    except Exception as e:
        print(e)
    try:
        conn.execute(text("ALTER TYPE userrole ADD VALUE IF NOT EXISTS 'Super Admin'"))
    except Exception as e:
        print(e)
print("Updated ENUM")
