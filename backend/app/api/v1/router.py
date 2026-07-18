from fastapi import APIRouter
from app.api.v1.endpoints import auth, user, palm, tarot, readings, admin, reports, admin_readings, admin_notifications

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(user.router, prefix="/users", tags=["users"])
api_router.include_router(palm.router, prefix="/palm", tags=["palm"])
api_router.include_router(tarot.router, prefix="/tarot", tags=["tarot"])
api_router.include_router(readings.router, prefix="/readings", tags=["readings"])
api_router.include_router(reports.router, prefix="/users/reports", tags=["reports"])
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])
api_router.include_router(admin_readings.router, prefix="/admin/readings", tags=["admin-readings"])
api_router.include_router(admin_notifications.router, prefix="/admin/notifications", tags=["admin-notifications"])

