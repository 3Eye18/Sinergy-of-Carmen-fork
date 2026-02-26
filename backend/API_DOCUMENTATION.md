# API Documentation

Tài liệu này mô tả tất cả các API endpoints hiện có trong backend.
AI làm đo hehe

## Base URL

```
http://{BACKEND_HOST}:{BACKEND_PORT}
```

## Authentication

Một số endpoints yêu cầu authentication thông qua JWT tokens được lưu trong HTTP-only cookies:

- `access_token`: Token ngắn hạn (mặc định 15 phút)
- `refresh_token`: Token dài hạn (mặc định 15 ngày)

Các protected endpoints sẽ tự động extract token từ cookies hoặc Authorization header.

---

## 1. Identity APIs

### 1.1. Get Identity by ID

Lấy thông tin một identity cụ thể theo ID.

**Endpoint:** `GET /api/identity`

**Query Parameters:**

- `id` (required): ID của identity

**Response:**

```json
{
  "id": "string",
  "data": {
    // Identity data object
  }
}
```

**Example:**

```
GET /api/identity?id=12345
```

---

### 1.2. Get All Identities (Search)

Tìm kiếm và lấy danh sách identities với pagination, filtering và sorting.

**Endpoint:** `GET /api/identities`

**Query Parameters:**

| Parameter   | Type               | Description                                                                                                                                                                                                            |
| ----------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `page`      | number             | Số trang (mặc định: 1)                                                                                                                                                                                                 |
| `perPage`   | number             | Số items mỗi trang (mặc định: 20)                                                                                                                                                                                      |
| `sort`      | string \| string[] | Sort parameters. Format: `field:direction`. Có thể gửi nhiều sort: `?sort=rarity:desc&sort=unit_id:desc`. Các sort trước có priority cao hơn. Supported fields: `rarity`, `name`, `unit_id`. Directions: `asc`, `desc` |
| `filter`    | string             | Regex filter trên `data.prof.name` (case-insensitive)                                                                                                                                                                  |
| `name`      | string             | Exact match filter trên `data.prof.name` (ưu tiên hơn `filter`)                                                                                                                                                        |
| `rarity`    | number             | Filter theo `data.rarity` (exact match)                                                                                                                                                                                |
| `seasonId`  | number             | Filter theo `data.season_id` (exact match)                                                                                                                                                                             |
| `skipTotal` | boolean            | Bỏ qua việc tính total items (tối ưu performance)                                                                                                                                                                      |

**Response:**

```json
{
  "page": 1,
  "perPage": 20,
  "totalItems": 100,
  "totalPages": 5,
  "items": [
    {
      "id": "string",
      "data": {
        // Identity data object
      }
    }
  ]
}
```

**Examples:**

```
GET /api/identities?page=1&perPage=20
GET /api/identities?filter=ryo&sort=rarity:desc
GET /api/identities?rarity=3&seasonId=1&sort=rarity:desc
```

---

### 1.3. Get Identity Sections

Lấy danh sách tất cả các unique identity names (sections).

**Endpoint:** `GET /api/identities/sections`

**Response:**

```json
["ryo", "ish", "don", "dante", ...]
```

**Cache:** `Cache-Control: public, max-age=86400` (1 ngày)

**Example:**

```
GET /api/identities/sections
```

---

### 1.4. Get Identities by Section Name

Lấy danh sách identities cho một section cụ thể (theo name).

**Endpoint:** `GET /api/identities/sections/:name`

**Path Parameters:**

- `name` (required): Tên của section (ví dụ: "ryo", "ish", "don")

**Query Parameters:**

| Parameter | Type               | Description                                                                                                                                       |
| --------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `page`    | number             | Số trang (mặc định: 1)                                                                                                                            |
| `perPage` | number             | Số items mỗi trang (mặc định: 20)                                                                                                                 |
| `sort`    | string \| string[] | Sort parameters. Nếu không có, mặc định là `rarity:desc`. Format: `field:direction`. Có thể gửi nhiều sort: `?sort=rarity:desc&sort=unit_id:desc` |

**Response:**

```json
{
  "page": 1,
  "perPage": 20,
  "totalItems": 50,
  "totalPages": 3,
  "items": [
    {
      "id": "string",
      "data": {
        // Identity data object
      }
    }
  ]
}
```

**Cache:** `Cache-Control: public, max-age=300` (5 phút)

**Examples:**

```
GET /api/identities/sections/ryo
GET /api/identities/sections/ryo?sort=rarity:desc
GET /api/identities/sections/ryo?page=2&perPage=20
```

**Note:** Endpoint này tự động filter theo exact name match. Sort mặc định là `rarity:desc` nếu không có sort parameter.

---

### 1.5. Get All Error IDs (Testing Only)

**⚠️ FOR TESTING ONLY**

Lấy danh sách tất cả identity IDs có lỗi khi query.

**Endpoint:** `GET /api/test/identity/finderr`

**Response:**

```json
["id1", "id2", "id3", ...]
```

**Note:** Endpoint này chỉ dùng cho testing và debugging.

---

## 2. Authentication APIs

### 2.1. Health Check

Kiểm tra trạng thái của auth service.

**Endpoint:** `GET /api/auth/health`

**Response:**

```json
{
  "status": "ok",
  "message": "Auth service is running"
}
```

---

### 2.2. Login

Đăng nhập và nhận access token + refresh token.

**Endpoint:** `POST /api/auth/login`

**Request Body:**

```json
{
  "identity": "string", // Email hoặc username
  "password": "string"
}
```

**Response:**

```json
{
  "id": "user_id",
  "email": "user@example.com",
  "username": "username",
  "avatar": "avatar_path",
  "access_token": "jwt_access_token",
  "refresh_token": "jwt_refresh_token"
}
```

**Cookies Set:**

- `access_token`: HTTP-only, Secure (nếu HTTPS), SameSite=Strict
- `refresh_token`: HTTP-only, Secure (nếu HTTPS), SameSite=Strict

**Status Codes:**

- `200 OK`: Login thành công
- `400 Bad Request`: Validation error hoặc invalid credentials

---

### 2.3. Register

Đăng ký user mới.

**Endpoint:** `POST /api/auth/register`

**Request Body:**

```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "string"
}
```

**Response:**

```json
{
  "id": "user_id",
  "email": "user@example.com",
  "username": "username",
  "avatar": "default_avatar_path"
}
```

**Status Codes:**

- `201 Created`: Đăng ký thành công
- `400 Bad Request`: Validation error hoặc email/username đã tồn tại

---

### 2.4. Refresh Token

Làm mới access token và refresh token.

**Endpoint:** `POST /api/auth/refresh`

**Headers:**

- Cookie: `refresh_token=...` hoặc
- Authorization: `Bearer <refresh_token>`

**Response:**

```json
{
  "access_token": "new_jwt_access_token",
  "refresh_token": "new_jwt_refresh_token"
}
```

**Cookies Set:**

- `access_token`: Updated token
- `refresh_token`: Updated token

**Status Codes:**

- `200 OK`: Refresh thành công
- `401 Unauthorized`: Invalid hoặc expired refresh token

---

### 2.5. Logout

Đăng xuất và xóa cookies.

**Endpoint:** `POST /api/auth/logout`

**Response:**

```json
{
  "message": "Logged out successfully"
}
```

**Cookies Cleared:**

- `access_token`
- `refresh_token`

---

### 2.6. Get Current User

**🔒 Protected Endpoint**

Lấy thông tin user hiện tại từ JWT token.

**Endpoint:** `GET /api/auth/me`

**Headers:**

- Cookie: `access_token=...` hoặc
- Authorization: `Bearer <access_token>`

**Response:**

```json
{
  "id": "user_id",
  "email": "user@example.com",
  "username": "username",
  "avatar": "avatar_path"
}
```

**Status Codes:**

- `200 OK`: Thành công
- `401 Unauthorized`: Invalid hoặc missing token
- `404 Not Found`: User không tồn tại

---

### 2.7. Update Avatar

**🔒 Protected Endpoint**

Cập nhật avatar của user hiện tại.

**Endpoint:** `POST /api/auth/avatar`

**Headers:**

- Cookie: `access_token=...` hoặc
- Authorization: `Bearer <access_token>`

**Request Body:**

```json
{
  "avatar": "avatar_path"
}
```

**Response:**

```json
{
  "id": "user_id",
  "email": "user@example.com",
  "username": "username",
  "avatar": "updated_avatar_path"
}
```

**Status Codes:**

- `200 OK`: Cập nhật thành công
- `400 Bad Request`: Missing avatar path
- `401 Unauthorized`: Invalid hoặc missing token
- `500 Internal Server Error`: Lỗi khi cập nhật

---

## 3. Image APIs

### 3.1. Search Images

Tìm kiếm images với pagination, filtering và sorting.

**Endpoint:** `GET /api/image/search`

**Query Parameters:**

| Parameter   | Type    | Description                               |
| ----------- | ------- | ----------------------------------------- |
| `page`      | number  | Số trang (mặc định: 1)                    |
| `perPage`   | number  | Số items mỗi trang (mặc định: 20)         |
| `sort`      | string  | Sort parameter. Format: `field:direction` |
| `filter`    | string  | Filter string                             |
| `name`      | string  | Exact match filter                        |
| `skipTotal` | boolean | Bỏ qua việc tính total items              |

**Response:**

```json
{
  "page": 1,
  "perPage": 20,
  "totalItems": 100,
  "totalPages": 5,
  "items": [
    {
      // Image object
    }
  ]
}
```

**Example:**

```
GET /api/image/search?page=1&perPage=20
```

---

### 3.2. Get Images by IDs

Lấy nhiều images theo danh sách IDs.

**Endpoint:** `GET /api/image`

**Query Parameters:**

- `ids` (required): Comma-separated list of image IDs

**Response:**

```json
[
  {
    // Image object hoặc ApiError object
  },
  {
    // Image object hoặc ApiError object
  }
]
```

**Note:** Mỗi item trong array có thể là Image object hoặc ApiError object nếu có lỗi khi fetch image đó.

**Example:**

```
GET /api/image?ids=id1,id2,id3
```

---

## 4. MD Gifts APIs

### 4.1. Search MD Gifts

Tìm kiếm MD Gifts với pagination, filtering và sorting.

**Endpoint:** `GET /api/md_gifts/search`

**Query Parameters:**

| Parameter   | Type    | Description                               |
| ----------- | ------- | ----------------------------------------- |
| `page`      | number  | Số trang (mặc định: 1)                    |
| `perPage`   | number  | Số items mỗi trang (mặc định: 20)         |
| `sort`      | string  | Sort parameter. Format: `field:direction` |
| `filter`    | string  | Filter string                             |
| `name`      | string  | Exact match filter                        |
| `skipTotal` | boolean | Bỏ qua việc tính total items              |

**Response:**

```json
{
  "page": 1,
  "perPage": 20,
  "totalItems": 100,
  "totalPages": 5,
  "items": [
    {
      // MD Gift object
    }
  ]
}
```

**Example:**

```
GET /api/md_gifts/search?page=1&perPage=20
```

---

### 4.2. Get MD Gifts by IDs

Lấy nhiều MD Gifts theo danh sách IDs.

**Endpoint:** `GET /api/md_gifts`

**Query Parameters:**

- `ids` (required): Comma-separated list of MD Gift IDs

**Response:**

```json
[
  {
    // MD Gift object hoặc ApiError object
  },
  {
    // MD Gift object hoặc ApiError object
  }
]
```

**Note:** Mỗi item trong array có thể là MD Gift object hoặc ApiError object nếu có lỗi khi fetch gift đó.

**Example:**

```
GET /api/md_gifts?ids=id1,id2,id3
```

---

## Common Response Formats

### Success Response

```json
{
  // Data object
}
```

### Error Response

```json
{
  "code": 400,
  "message": "Error message",
  "backtrace": ""
}
```

### Paginated Response

```json
{
  "page": 1,
  "perPage": 20,
  "totalItems": 100,
  "totalPages": 5,
  "items": [
    // Array of items
  ]
}
```

---

## Sort Parameters

Sort parameter hỗ trợ format: `field:direction`

**Supported Fields:**

- `rarity`: Sort theo rarity
- `name`: Sort theo `data.prof.name`
- `unit_id`: Sort theo unit_id

**Directions:**

- `asc`: Tăng dần
- `desc`: Giảm dần

**Example:**

```
?sort=rarity:desc
```

---

## Filter Parameters

### Filter (Regex)

- Filter trên `data.prof.name` với regex pattern (case-insensitive)
- Example: `?filter=ryo` sẽ match "ryo", "Ryoshu", "ryoshu", etc.

### Name (Exact Match)

- Filter trên `data.prof.name` với exact match
- Ưu tiên hơn `filter` nếu cả hai đều có
- Example: `?name=ryo` chỉ match "ryo" chính xác

### Rarity & Season ID

- Exact match filters
- Example: `?rarity=3&seasonId=1`

---

## Caching

Một số endpoints có HTTP caching:

- `/api/identities/sections`: `Cache-Control: public, max-age=86400` (1 ngày)
- `/api/identities/sections/:name`: `Cache-Control: public, max-age=300` (5 phút)

---

## Status Codes

| Code | Description                                        |
| ---- | -------------------------------------------------- |
| 200  | OK - Request thành công                            |
| 201  | Created - Resource được tạo thành công             |
| 400  | Bad Request - Validation error hoặc invalid input  |
| 401  | Unauthorized - Missing hoặc invalid authentication |
| 404  | Not Found - Resource không tồn tại                 |
| 500  | Internal Server Error - Server error               |

---

## Notes

- Tất cả timestamps sử dụng UTC
- Tất cả endpoints trả về JSON
- Protected endpoints yêu cầu valid JWT token trong cookies hoặc Authorization header
- CORS được cấu hình để chỉ cho phép requests từ frontend origin
- Cookies sử dụng HTTP-only flag để bảo mật
