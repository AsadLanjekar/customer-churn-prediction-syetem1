"""
API Routes Package for RetentionAI
"""

from backend.routes.auth_routes import router as auth_router
from backend.routes.customer_routes import router as customer_router
from backend.routes.prediction_routes import router as prediction_router
from backend.routes.analytics_routes import router as analytics_router

__all__ = [
    "auth_router",
    "customer_router",
    "prediction_router",
    "analytics_router",
]
