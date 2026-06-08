# REST API Endpoints Reference - PrintStyle Store

All routes are prefix matched under `/api/v1`. Secure client calls automatically transmit or verify JSON Web Tokens (JWT) stored in HTTP-only cookies.

---

## 1. Authentication Endpoints (`/auth`)

### Register Account
* **Endpoint**: `POST /auth/register`
* **Body Request**:
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "Password123!"
}
```
* **Response Output**:
```json
{
  "success": true,
  "message": "Registration successful. Please check your email to verify your account.",
  "userId": "usr_uuid_101"
}
```

### Log In
* **Endpoint**: `POST /auth/login`
* **Body Request**:
```json
{
  "email": "jane@example.com",
  "password": "Password123!"
}
```
* **Response Output (Normal)**:
```json
{
  "success": true,
  "message": "Login successful.",
  "csrfToken": "csrf_token_hash_string",
  "user": {
    "id": "usr_uuid_101",
    "email": "jane@example.com",
    "name": "Jane Doe",
    "role": "CUSTOMER"
  }
}
```
* **Response Output (If Two-Factor 2FA is Enabled)**:
```json
{
  "success": true,
  "twoFactorRequired": true,
  "userId": "usr_uuid_101",
  "message": "Two-Factor code sent to your email."
}
```

### Verify Two-Factor (2FA)
* **Endpoint**: `POST /auth/verify-2fa`
* **Body Request**:
```json
{
  "userId": "usr_uuid_101",
  "code": "123456"
}
```

### Google OAuth Login
* **Endpoint**: `POST /auth/google-login`
* **Body Request**:
```json
{
  "email": "jane@example.com",
  "name": "Jane Doe",
  "googleToken": "google_token_identity_string"
}
```

### Verify Email Address
* **Endpoint**: `GET /auth/verify-email?token=verification_token_here`

---

## 2. Products Catalog Endpoints (`/products`)

### Query Products with Filters
* **Endpoint**: `GET /products`
* **Query Parameters**:
  - `search`: Keywords search matching titles/descriptions.
  - `category`: Category slug name (e.g. `t-shirts`).
  - `minPrice`: Filter products above this basePrice.
  - `maxPrice`: Filter products below this basePrice.
  - `size`: Match variant size (e.g. `XL`).
  - `color`: Match variant colorName or hex.
  - `sort`: Sort choice (`newest`, `price-asc`, `price-desc`, `rating`).
  - `isBestSeller`: Match only best sellers (`true`).
  - `isNewArrival`: Match only new arrivals (`true`).

### Get Single Product
* **Endpoint**: `GET /products/:id`

### Submit Review
* **Endpoint**: `POST /products/review` (Requires Authentication)
* **Body Request**:
```json
{
  "productId": "prod_uuid_101",
  "rating": 5,
  "comment": "Incredibly comfortable fabric!"
}
```

---

## 3. Cart & Wishlist Endpoints (`/cart`)

*All cart operations require JWT cookie validation.*

### Get Cart Items
* **Endpoint**: `GET /api/v1/cart`

### Add Item to Cart (Supports Studio Canvas configurations)
* **Endpoint**: `POST /api/v1/cart`
* **Body Request**:
```json
{
  "productId": "prod_uuid_101",
  "variantId": "variant_uuid_505",
  "quantity": 1,
  "designConfigJson": "{\"texts\":[...],\"images\":[...],\"color\":\"#FFFFFF\"}",
  "designUrl": "data:image/png;base64,..."
}
```

### Remove Item
* **Endpoint**: `DELETE /api/v1/cart/:id`

---

## 4. Order & Checkout Endpoints (`/orders`)

*All order operations require JWT cookie validation.*

### Place Order
* **Endpoint**: `POST /api/v1/orders`
* **Body Request**:
```json
{
  "addressId": "address_uuid_202",
  "couponCode": "WELCOME10",
  "paymentMethod": "STRIPE",
  "shippingCarrier": "Standard"
}
```

### Validate Coupon Discount
* **Endpoint**: `POST /api/v1/orders/coupon/apply`
* **Body Request**:
```json
{
  "code": "WELCOME10",
  "cartSubtotal": 59.98
}
```

---

## 5. Administrative Controls (`/admin`)

*Require ADMIN or SUB_ADMIN role verification.*

### Dashboard Analytics Metrics
* **Endpoint**: `GET /api/v1/admin/analytics`

### Update Order Dispatch Transit Status
* **Endpoint**: `PUT /api/v1/admin/orders/:id/status`
* **Body Request**:
```json
{
  "status": "SHIPPED",
  "trackingNumber": "TRK9283948576"
}
```
