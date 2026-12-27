import os
from fastapi import FastAPI

from fastapi.middleware.cors import CORSMiddleware

from app.api.auth import router as auth_router
from app.api.restaurant import router as restaurant_router
from app.api.dish import router as dish_router
from app.api.cart import router as cart_router
from app.api.order import router as order_router
from app.api.payment import router as payment_router
from app.api.recommendation import router as recommendation_router

app = FastAPI(
    title="Twiggy Genie API",
    description="AI-powered food ordering platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        *[
            url.strip()
            for url in os.getenv("FRONTEND_URL", "").split(",")
            if url.strip()
        ],
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Total-Count"],
)

app.include_router(auth_router)
app.include_router(restaurant_router)
app.include_router(dish_router)
app.include_router(cart_router)
app.include_router(order_router)
app.include_router(payment_router)
app.include_router(recommendation_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to Twiggy Genie API!",
        "status": "running"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}