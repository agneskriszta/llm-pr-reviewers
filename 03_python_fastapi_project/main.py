from contextlib import asynccontextmanager
from typing import List, Optional

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from config import settings
from database import Product, CartItem, create_tables, get_db


class ProductCreate(BaseModel):
    name: str
    price: float
    description: Optional[str] = None
    stock: int

class ProductResponse(BaseModel):
    id: int
    name: str
    price: float
    description: Optional[str] = None
    stock: int

    class Config:
        from_attributes = True
        
class ProductUpdate(BaseModel):
    name: Optional[str] = None
    price: Optional[float] = None
    description: Optional[str] = None
    stock: Optional[int] = None


class CartItemResponse(BaseModel):
    id: int
    product_id: int
    quantity: int
    product: ProductResponse

    class Config:
        from_attributes = True


class AddToCartRequest(BaseModel):
    product_id: int
    quantity: int = 1


@asynccontextmanager
async def lifespan(app: FastAPI):
    await create_tables()
    yield


app = FastAPI(title=settings.app_name, lifespan=lifespan)

# CORS configuration to allow local frontend development
allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"message": "Welcome to FastAPI Template"}


@app.post("/products/", response_model=ProductResponse)
async def create_product(product: ProductCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Product).filter(Product.name == product.name))
    db_product = result.first()

    if db_product:
        raise HTTPException(status_code=400, detail="Name already registered")

    db_product = Product(
        name=product.name,
        price=product.price,
        description=product.description,
        stock=product.stock,
    )
    db.add(db_product)
    await db.commit()
    await db.refresh(db_product)
    return db_product


@app.get("/products/", response_model=List[ProductResponse])
async def get_products(db: AsyncSession = Depends(get_db)):
    print("get")
    result = await db.execute(select(Product))
    products = result.scalars().all()
    return products


@app.put("/products/{product_id}", response_model=ProductResponse)
async def update_product(product_id: int, product_update: ProductUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Product).filter(Product.id == product_id))
    db_product = result.scalar_one_or_none()

    if db_product is None:
        raise HTTPException(status_code=404, detail="Product not found")

    for field, value in product_update.dict(exclude_unset=True).items():
        setattr(db_product, field, value)

    await db.commit()
    await db.refresh(db_product)
    return db_product


@app.delete("/products/{product_id}", status_code=204)
async def delete_product(product_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Product).filter(Product.id == product_id))
    db_product = result.scalar_one_or_none()

    if db_product is None:
        raise HTTPException(status_code=404, detail="Product not found")

    await db.delete(db_product)
    await db.commit()
    return


@app.get("/products/{product_id}", response_model=ProductResponse)
async def get_product(product_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Product).filter(Product.id == product_id))
    db_product = result.scalar_one_or_none()

    if db_product is None:
        raise HTTPException(status_code=404, detail="Product not found")

    return db_product


# Cart endpoints
@app.post("/cart/add", response_model=CartItemResponse)
async def add_to_cart(request: AddToCartRequest, db: AsyncSession = Depends(get_db)):
    # Check if product exists and has sufficient stock
    result = await db.execute(select(Product).filter(Product.id == request.product_id))
    product = result.scalar_one_or_none()
    
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    if product.stock < request.quantity:
        raise HTTPException(status_code=400, detail="Insufficient stock")
    
    # Check if item is already in cart
    result = await db.execute(
        select(CartItem).options(selectinload(CartItem.product)).filter(CartItem.product_id == request.product_id)
    )
    existing_cart_item = result.scalar_one_or_none()
    
    if existing_cart_item:
        # Update quantity
        new_quantity = existing_cart_item.quantity + request.quantity
        if product.stock < new_quantity:
            raise HTTPException(status_code=400, detail="Insufficient stock")
        existing_cart_item.quantity = new_quantity
        await db.commit()
        await db.refresh(existing_cart_item)
        return existing_cart_item
    else:
        # Create new cart item
        cart_item = CartItem(
            product_id=request.product_id,
            quantity=request.quantity
        )
        db.add(cart_item)
        await db.commit()
        await db.refresh(cart_item)
        
        # Reload with product relationship
        result = await db.execute(
            select(CartItem).options(selectinload(CartItem.product)).filter(CartItem.id == cart_item.id)
        )
        cart_item_with_product = result.scalar_one()
        return cart_item_with_product


@app.get("/cart", response_model=List[CartItemResponse])
async def get_cart(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(CartItem).options(selectinload(CartItem.product))
    )
    cart_items = result.scalars().all()
    return cart_items


@app.delete("/cart/{cart_item_id}", status_code=204)
async def remove_from_cart(cart_item_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(CartItem).filter(CartItem.id == cart_item_id))
    cart_item = result.scalar_one_or_none()
    
    if not cart_item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    
    await db.delete(cart_item)
    await db.commit()
    return


@app.put("/cart/{cart_item_id}", response_model=CartItemResponse)
async def update_cart_item(cart_item_id: int, quantity: int, db: AsyncSession = Depends(get_db)):
    if quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be greater than 0")
    
    result = await db.execute(
        select(CartItem).options(selectinload(CartItem.product)).filter(CartItem.id == cart_item_id)
    )
    cart_item = result.scalar_one_or_none()
    
    if not cart_item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    
    # Check stock availability
    if cart_item.product.stock < quantity:
        raise HTTPException(status_code=400, detail="Insufficient stock")
    
    cart_item.quantity = quantity
    await db.commit()
    await db.refresh(cart_item)
    return cart_item


@app.post("/cart/checkout", status_code=200)
async def checkout(db: AsyncSession = Depends(get_db)):
    # Get all cart items
    result = await db.execute(
        select(CartItem).options(selectinload(CartItem.product))
    )
    cart_items = result.scalars().all()
    
    if not cart_items:
        raise HTTPException(status_code=400, detail="Cart is empty")
    
    # Update product stock and clear cart
    for cart_item in cart_items:
        product = cart_item.product
        
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {cart_item.product_id} not found")
        
        if product.stock < cart_item.quantity:
            raise HTTPException(
                status_code=400, 
                detail=f"Insufficient stock for product {product.name}"
            )
        
        product.stock -= cart_item.quantity
        await db.delete(cart_item)
    
    await db.commit()
    return {"message": "Checkout successful"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
