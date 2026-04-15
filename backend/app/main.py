"""Life Admin AI — FastAPI Backend Entry Point"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_settings
from app.api import tasks, dashboard, documents, ai, notifications, user


def create_app() -> FastAPI:
    settings = get_settings()
    
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description="AI-powered personal chaos manager API",
        docs_url="/docs" if settings.DEBUG else None,
        redoc_url="/redoc" if settings.DEBUG else None,
    )
    
    # CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    # Health check
    @app.get("/health", tags=["System"])
    async def health():
        return {"status": "healthy", "version": settings.APP_VERSION}
    
    # Mount routers
    app.include_router(tasks.router, prefix="/v1/tasks", tags=["Tasks"])
    app.include_router(dashboard.router, prefix="/v1/dashboard", tags=["Dashboard"])
    app.include_router(documents.router, prefix="/v1/documents", tags=["Documents"])
    app.include_router(ai.router, prefix="/v1/ai", tags=["AI"])
    app.include_router(notifications.router, prefix="/v1/notifications", tags=["Notifications"])
    app.include_router(user.router, prefix="/v1/user", tags=["User"])
    
    return app


app = create_app()
