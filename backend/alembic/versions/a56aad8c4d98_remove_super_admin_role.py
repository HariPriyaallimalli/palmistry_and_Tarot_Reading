"""remove_super_admin_role

Revision ID: a56aad8c4d98
Revises: 223b9fcc3c3b
Create Date: 2026-07-10 18:16:26.142778

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a56aad8c4d98'
down_revision: Union[str, Sequence[str], None] = '223b9fcc3c3b'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Update existing SUPER_ADMINs to ADMIN
    op.execute("UPDATE users SET role = 'ADMIN' WHERE role = 'SUPER_ADMIN'")
    
    # Rename old enum
    op.execute("ALTER TYPE userrole RENAME TO userrole_old")
    # Create new enum
    op.execute("CREATE TYPE userrole AS ENUM('USER', 'ADMIN')")
    # Alter column to use new enum
    op.execute("ALTER TABLE users ALTER COLUMN role DROP DEFAULT")
    op.execute("ALTER TABLE users ALTER COLUMN role TYPE userrole USING role::text::userrole")
    op.execute("ALTER TABLE users ALTER COLUMN role SET DEFAULT 'USER'")
    # Drop old enum
    op.execute("DROP TYPE userrole_old")


def downgrade() -> None:
    # Rename old enum
    op.execute("ALTER TYPE userrole RENAME TO userrole_old")
    # Create new enum
    op.execute("CREATE TYPE userrole AS ENUM('USER', 'ADMIN', 'SUPER_ADMIN')")
    # Alter column to use new enum
    op.execute("ALTER TABLE users ALTER COLUMN role DROP DEFAULT")
    op.execute("ALTER TABLE users ALTER COLUMN role TYPE userrole USING role::text::userrole")
    op.execute("ALTER TABLE users ALTER COLUMN role SET DEFAULT 'USER'")
    # Drop old enum
    op.execute("DROP TYPE userrole_old")
