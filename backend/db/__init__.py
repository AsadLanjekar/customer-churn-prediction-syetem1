"""
Database Package for RetentionAI.
Kept lightweight so importing submodules (such as backend.db.safety)
does not eagerly initialize the SQLAlchemy engine or require DATABASE_URL.
"""

__all__: list[str] = []
