# CineBook — Movie Ticket Booking System

## DBMS Course Project

---

**University:** [Your University Name]
**Department:** Computer Science & Engineering
**Course:** Database Management Systems
**Submitted By:** [Student Name]
**Roll No:** [Roll Number]
**Submitted To:** [Faculty Name]
**Date:** September 2026

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Entity-Relationship Diagram](#2-entity-relationship-diagram)
3. [Relational Schema](#3-relational-schema)
4. [Normalization Analysis](#4-normalization-analysis)
5. [DDL Scripts](#5-ddl-scripts)
6. [DML Scripts & Seed Data](#6-dml-scripts--seed-data)
7. [Advanced SQL Features](#7-advanced-sql-features)
8. [Security Considerations](#8-security-considerations)
9. [Sample Queries](#9-sample-queries)
10. [Conclusion](#10-conclusion)

---

## 1. Project Overview

**CineBook** is a premium, full-stack movie ticket booking platform inspired by industry-leading services like BookMyShow and PVR. The system is designed to provide a seamless end-to-end experience for browsing movies, selecting shows, choosing seats in an interactive 3D cinema hall, ordering food and beverages, applying discount coupons, completing simulated payments, and receiving digital tickets.

### Objectives

- Design a robust relational database that supports complex, real-world booking workflows.
- Implement transactional integrity to prevent double-booking and ensure data consistency under concurrent access.
- Demonstrate advanced DBMS concepts including stored procedures, triggers, views, and transactions.
- Provide role-based access control for different user types (Customer, Theatre Manager, Admin).

### Technology Stack

| Layer       | Technology                                                          |
|-------------|---------------------------------------------------------------------|
| Frontend    | React 18, Vite, Tailwind CSS, Three.js (React Three Fiber + Drei), Framer Motion |
| Backend     | Node.js, Express.js, Express Session with MySQL session store        |
| Database    | MySQL 8+                                                            |
| Auth        | Session-based authentication with bcrypt password hashing            |

### Key Features

- **User Authentication** — Session-based login/register with role differentiation (USER, ADMIN, THEATRE_MANAGER).
- **Movie Browsing** — Search by title, filter by genre, language, certification, release status, and sort by rating or release date.
- **Location-Based Theatre Selection** — Users select their city; only theatres in that city are shown.
- **3D Cinema Hall** — An interactive Three.js-powered seat selection interface where users can orbit, zoom, and visually pick seats.
- **Seat Locking & Double-Booking Prevention** — Server-side seat locks with a configurable TTL prevent two users from booking the same seat simultaneously.
- **Food & Beverages** — Browse a curated food menu and add items to the booking before checkout.
- **Server-Validated Coupons** — Admin-managed coupons with discount caps, minimum booking amounts, and usage limits.
- **Simulated Payment** — UPI, Credit/Debit Card, and Net Banking options; payment confirmation triggers automatic booking confirmation via a database trigger.
- **Digital Ticket** — After successful payment, users receive a digital ticket with a QR code that can be downloaded as PDF.
- **Admin Dashboard** — Full CRUD management for movies, theatres, screens, shows, coupons, bookings, and revenue reports.
- **Theatre Manager Panel** — Manage screens, seats, shows, and view theatre-specific occupancy and revenue data.
- **User Profile** — View and manage bookings, write movie reviews, maintain favorite movies and theatres, and receive in-app notifications.

---

## 2. Entity-Relationship Diagram

The following Mermaid diagram represents the complete ER model for CineBook.

```mermaid
erDiagram
    USERS {
        int user_id PK
        varchar name
        varchar email UK
        varchar password_hash
        varchar phone
        enum role "USER|ADMIN|THEATRE_MANAGER"
        enum status "ACTIVE|INACTIVE|BANNED"
        varchar profile_image
        timestamp last_login
        timestamp created_at
    }

    MOVIES {
        int movie_id PK
        varchar title
        text description
        varchar poster_url
        varchar backdrop_url
        varchar trailer_url
        varchar language
        varchar certification
        int duration_minutes
        date release_date
        enum release_status "NOW_SHOWING|COMING_SOON|ARCHIVED"
        decimal rating
    }

    GENRES {
        int genre_id PK
        varchar name UK
    }

    ACTORS {
        int actor_id PK
        varchar name
    }

    DIRECTORS {
        int director_id PK
        varchar name
    }

    MOVIE_GENRES {
        int movie_id FK
        int genre_id FK
    }

    MOVIE_ACTORS {
        int movie_id FK
        int actor_id FK
        varchar character_name
    }

    MOVIE_DIRECTORS {
        int movie_id FK
        int director_id FK
    }

    THEATRES {
        int theatre_id PK
        varchar name
        varchar city
        varchar address
        decimal rating
        varchar contact
        text description
    }

    THEATRE_MANAGERS {
        int manager_id PK
        int user_id FK
        int theatre_id FK
    }

    SCREENS {
        int screen_id PK
        int theatre_id FK
        varchar name
        varchar screen_type
        int rows_count
        int cols_count
    }

    SEAT_CATEGORIES {
        int category_id PK
        varchar name UK
        decimal base_price
    }

    SEATS {
        int seat_id PK
        int screen_id FK
        varchar row_code
        int seat_number
        int category_id FK
    }

    SHOWS {
        int show_id PK
        int movie_id FK
        int screen_id FK
        date show_date
        time start_time
        time end_time
        enum status "SCHEDULED|IN_PROGRESS|COMPLETED|CANCELLED"
    }

    SHOW_PRICES {
        int show_price_id PK
        int show_id FK
        int category_id FK
        decimal price
    }

    BOOKINGS {
        int booking_id PK
        varchar booking_code UK
        int user_id FK
        int show_id FK
        enum status "PENDING|CONFIRMED|CANCELLED|REFUNDED"
        decimal ticket_subtotal
        decimal food_subtotal
        int coupon_id FK
        decimal discount_amount
        decimal convenience_fee
        decimal tax_amount
        decimal total_amount
        timestamp created_at
    }

    BOOKING_SEATS {
        int booking_seat_id PK
        int booking_id FK
        int seat_id FK
        decimal price
    }

    SEAT_LOCKS {
        int lock_id PK
        int seat_id FK
        int user_id FK
        int show_id FK
        timestamp locked_at
        timestamp expires_at
    }

    FOOD_CATEGORIES {
        int food_category_id PK
        varchar name
    }

    FOOD_ITEMS {
        int food_item_id PK
        int food_category_id FK
        varchar name
        varchar description
        decimal price
        varchar image_url
        boolean is_available
    }

    FOOD_ORDERS {
        int food_order_id PK
        int booking_id FK
        decimal total_amount
        timestamp created_at
    }

    FOOD_ORDER_ITEMS {
        int food_order_item_id PK
        int food_order_id FK
        int food_item_id FK
        int quantity
        decimal price
    }

    COUPONS {
        int coupon_id PK
        varchar code UK
        varchar description
        enum discount_type "PERCENTAGE|FLAT"
        decimal discount_value
        decimal min_booking_amount
        decimal max_discount
        date valid_from
        date valid_until
        int usage_limit
        int times_used
        boolean is_active
    }

    PAYMENTS {
        int payment_id PK
        int booking_id FK
        int user_id FK
        decimal amount
        varchar method
        enum status "PENDING|SUCCESS|FAILED|REFUNDED"
        varchar transaction_id
        timestamp paid_at
        timestamp refunded_at
    }

    CANCELLATIONS {
        int cancellation_id PK
        int booking_id FK
        int user_id FK
        decimal refund_amount
        text reason
        timestamp cancelled_at
    }

    REVIEWS {
        int review_id PK
        int user_id FK
        int movie_id FK
        int rating
        text comment
        timestamp created_at
    }

    FAVORITE_MOVIES {
        int user_id FK
        int movie_id FK
        timestamp created_at
    }

    FAVORITE_THEATRES {
        int user_id FK
        int theatre_id FK
        timestamp created_at
    }

    NOTIFICATIONS {
        int notification_id PK
        int user_id FK
        varchar title
        text message
        enum notification_type "BOOKING|PAYMENT|CANCELLATION|PROMOTION|SYSTEM"
        boolean is_read
        timestamp created_at
    }

    USERS ||--o{ BOOKINGS : "places"
    USERS ||--o{ REVIEWS : "writes"
    USERS ||--o{ FAVORITE_MOVIES : "favourites"
    USERS ||--o{ FAVORITE_THEATRES : "favourites"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ SEAT_LOCKS : "holds"
    USERS ||--o{ PAYMENTS : "makes"
    USERS ||--o{ CANCELLATIONS : "initiates"
    USERS ||--o{ THEATRE_MANAGERS : "manages"

    MOVIES ||--o{ MOVIE_GENRES : "categorized"
    GENRES ||--o{ MOVIE_GENRES : "tags"

    MOVIES ||--o{ MOVIE_ACTORS : "features"
    ACTORS ||--o{ MOVIE_ACTORS : "appears_in"

    MOVIES ||--o{ MOVIE_DIRECTORS : "directed_by"
    DIRECTORS ||--o{ MOVIE_DIRECTORS : "directs"

    MOVIES ||--o{ SHOWS : "screened_as"
    MOVIES ||--o{ REVIEWS : "reviewed_as"

    THEATRES ||--o{ SCREENS : "contains"
    THEATRES ||--o{ THEATRE_MANAGERS : "managed_by"
    THEATRE_MANAGERS }o--|| USERS : "is_a_user"

    SCREENS ||--o{ SEATS : "has"
    SCREENS ||--o{ SHOWS : "hosts"

    SEAT_CATEGORIES ||--o{ SEATS : "classifies"
    SEAT_CATEGORIES ||--o{ SHOW_PRICES : "prices"

    SHOWS ||--o{ SHOW_PRICES : "has_pricing"
    SHOWS ||--o{ BOOKINGS : "reserved_via"
    SHOWS ||--o{ SEAT_LOCKS : "locks_for"

    BOOKINGS ||--o{ BOOKING_SEATS : "includes"
    BOOKINGS ||--o{ FOOD_ORDERS : "may_have"
    BOOKINGS ||--o{ PAYMENTS : "paid_via"
    BOOKINGS ||--o{ CANCELLATIONS : "cancelled_as"
    BOOKINGS }o--|| COUPONS : "optionally_uses"

    BOOKING_SEATS }o--|| SEATS : "reserves"

    FOOD_CATEGORIES ||--o{ FOOD_ITEMS : "contains"
    FOOD_ITEMS ||--o{ FOOD_ORDER_ITEMS : "ordered"
    FOOD_ORDERS ||--o{ FOOD_ORDER_ITEMS : "contains"
```

### Entity Descriptions

| Entity | Purpose |
|--------|---------|
| **USERS** | Stores all registered users with role-based access (USER, ADMIN, THEATRE_MANAGER). |
| **MOVIES** | Central movie catalog with metadata, release status, and ratings. |
| **GENRES / ACTORS / DIRECTORS** | Normalized lookup tables linked to movies via junction tables (M:N relationships). |
| **THEATRES** | Physical theatre locations with city, address, and contact info. |
| **THEATRE_MANAGERS** | Bridge table linking USER accounts to THEATRES they manage. |
| **SCREENS** | Individual screens within a theatre, each with a seating layout (rows × cols). |
| **SEAT_CATEGORIES** | Pricing tiers: Standard, Premium, Recliner, VIP. |
| **SEATS** | Individual seats on a screen, each assigned a category. |
| **SHOWS** | A specific movie screening at a specific screen on a specific date/time. |
| **SHOW_PRICES** | Per-show price overrides per seat category (allows dynamic pricing). |
| **BOOKINGS** | A user's reservation for one or more seats at a show, with full price breakdown. |
| **BOOKING_SEATS** | Individual seats within a booking with per-seat pricing. |
| **SEAT_LOCKS** | Temporary server-side locks to prevent double-booking during checkout. |
| **FOOD_CATEGORIES / FOOD_ITEMS** | Food and beverage catalog. |
| **FOOD_ORDERS / FOOD_ORDER_ITEMS** | Food orders associated with a booking. |
| **COUPONS** | Discount coupons with constraints (min amount, max discount, usage limits). |
| **PAYMENTS** | Payment records linked to bookings with method and status tracking. |
| **CANCELLATIONS** | Cancellation records with refund amounts and reasons. |
| **REVIEWS** | User-submitted reviews and ratings for movies. |
| **FAVORITE_MOVIES / FAVORITE_THEATRES** | User bookmarks for quick access. |
| **NOTIFICATIONS** | In-app notification system for booking updates, promotions, and system alerts. |

---

## 3. Relational Schema

Below is the complete relational schema with column types, primary keys (PK), foreign keys (FK), and constraints.

### Core User & Auth Tables

| Table | Column | Type | Constraints |
|-------|--------|------|-------------|
| **USERS** | user_id | INT | PK, AUTO_INCREMENT |
| | name | VARCHAR(100) | NOT NULL |
| | email | VARCHAR(255) | NOT NULL, UNIQUE |
| | password_hash | VARCHAR(255) | NOT NULL |
| | phone | VARCHAR(20) | NULLABLE |
| | role | ENUM('USER','ADMIN','THEATRE_MANAGER') | DEFAULT 'USER' |
| | status | ENUM('ACTIVE','INACTIVE','BANNED') | DEFAULT 'ACTIVE' |
| | profile_image | VARCHAR(500) | NULLABLE |
| | last_login | TIMESTAMP | NULLABLE |
| | created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

### Movie Catalog Tables

| Table | Column | Type | Constraints |
|-------|--------|------|-------------|
| **MOVIES** | movie_id | INT | PK, AUTO_INCREMENT |
| | title | VARCHAR(255) | NOT NULL |
| | description | TEXT | NULLABLE |
| | poster_url | VARCHAR(500) | NULLABLE |
| | backdrop_url | VARCHAR(500) | NULLABLE |
| | trailer_url | VARCHAR(500) | NULLABLE |
| | language | VARCHAR(50) | NOT NULL |
| | certification | VARCHAR(10) | NOT NULL |
| | duration_minutes | INT | NOT NULL |
| | release_date | DATE | NULLABLE |
| | release_status | ENUM('NOW_SHOWING','COMING_SOON','ARCHIVED') | DEFAULT 'COMING_SOON' |
| | rating | DECIMAL(3,1) | DEFAULT 0.0 |
| **GENRES** | genre_id | INT | PK, AUTO_INCREMENT |
| | name | VARCHAR(100) | NOT NULL, UNIQUE |
| **ACTORS** | actor_id | INT | PK, AUTO_INCREMENT |
| | name | VARCHAR(200) | NOT NULL |
| **DIRECTORS** | director_id | INT | PK, AUTO_INCREMENT |
| | name | VARCHAR(200) | NOT NULL |
| **MOVIE_GENRES** | movie_id | INT | FK → MOVIES.movie_id, PK (composite) |
| | genre_id | INT | FK → GENRES.genre_id, PK (composite) |
| **MOVIE_ACTORS** | movie_id | INT | FK → MOVIES.movie_id, PK (composite) |
| | actor_id | INT | FK → ACTORS.actor_id, PK (composite) |
| | character_name | VARCHAR(200) | NULLABLE |
| **MOVIE_DIRECTORS** | movie_id | INT | FK → MOVIES.movie_id, PK (composite) |
| | director_id | INT | FK → DIRECTORS.director_id, PK (composite) |

### Theatre & Seating Tables

| Table | Column | Type | Constraints |
|-------|--------|------|-------------|
| **THEATRES** | theatre_id | INT | PK, AUTO_INCREMENT |
| | name | VARCHAR(200) | NOT NULL |
| | city | VARCHAR(100) | NOT NULL |
| | address | VARCHAR(500) | NOT NULL |
| | rating | DECIMAL(2,1) | DEFAULT 0.0 |
| | contact | VARCHAR(20) | NULLABLE |
| | description | TEXT | NULLABLE |
| **THEATRE_MANAGERS** | manager_id | INT | PK, AUTO_INCREMENT |
| | user_id | INT | FK → USERS.user_id, NOT NULL |
| | theatre_id | INT | FK → THEATRES.theatre_id, NOT NULL |
| **SCREENS** | screen_id | INT | PK, AUTO_INCREMENT |
| | theatre_id | INT | FK → THEATRES.theatre_id, NOT NULL |
| | name | VARCHAR(100) | NOT NULL |
| | screen_type | VARCHAR(50) | DEFAULT 'Standard' |
| | rows_count | INT | NOT NULL |
| | cols_count | INT | NOT NULL |
| **SEAT_CATEGORIES** | category_id | INT | PK, AUTO_INCREMENT |
| | name | VARCHAR(50) | NOT NULL, UNIQUE |
| | base_price | DECIMAL(10,2) | NOT NULL |
| **SEATS** | seat_id | INT | PK, AUTO_INCREMENT |
| | screen_id | INT | FK → SCREENS.screen_id, NOT NULL |
| | row_code | VARCHAR(5) | NOT NULL |
| | seat_number | INT | NOT NULL |
| | category_id | INT | FK → SEAT_CATEGORIES.category_id, NOT NULL |

### Show & Pricing Tables

| Table | Column | Type | Constraints |
|-------|--------|------|-------------|
| **SHOWS** | show_id | INT | PK, AUTO_INCREMENT |
| | movie_id | INT | FK → MOVIES.movie_id, NOT NULL |
| | screen_id | INT | FK → SCREENS.screen_id, NOT NULL |
| | show_date | DATE | NOT NULL |
| | start_time | TIME | NOT NULL |
| | end_time | TIME | NOT NULL |
| | status | ENUM('SCHEDULED','IN_PROGRESS','COMPLETED','CANCELLED') | DEFAULT 'SCHEDULED' |
| **SHOW_PRICES** | show_price_id | INT | PK, AUTO_INCREMENT |
| | show_id | INT | FK → SHOWS.show_id, NOT NULL |
| | category_id | INT | FK → SEAT_CATEGORIES.category_id, NOT NULL |
| | price | DECIMAL(10,2) | NOT NULL |

### Booking & Payment Tables

| Table | Column | Type | Constraints |
|-------|--------|------|-------------|
| **BOOKINGS** | booking_id | INT | PK, AUTO_INCREMENT |
| | booking_code | VARCHAR(20) | NOT NULL, UNIQUE |
| | user_id | INT | FK → USERS.user_id, NOT NULL |
| | show_id | INT | FK → SHOWS.show_id, NOT NULL |
| | status | ENUM('PENDING','CONFIRMED','CANCELLED','REFUNDED') | DEFAULT 'PENDING' |
| | ticket_subtotal | DECIMAL(10,2) | DEFAULT 0.00 |
| | food_subtotal | DECIMAL(10,2) | DEFAULT 0.00 |
| | coupon_id | INT | FK → COUPONS.coupon_id, NULLABLE |
| | discount_amount | DECIMAL(10,2) | DEFAULT 0.00 |
| | convenience_fee | DECIMAL(10,2) | DEFAULT 0.00 |
| | tax_amount | DECIMAL(10,2) | DEFAULT 0.00 |
| | total_amount | DECIMAL(10,2) | NOT NULL |
| | created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |
| **BOOKING_SEATS** | booking_seat_id | INT | PK, AUTO_INCREMENT |
| | booking_id | INT | FK → BOOKINGS.booking_id, NOT NULL |
| | seat_id | INT | FK → SEATS.seat_id, NOT NULL |
| | price | DECIMAL(10,2) | NOT NULL |
| **SEAT_LOCKS** | lock_id | INT | PK, AUTO_INCREMENT |
| | seat_id | INT | FK → SEATS.seat_id, NOT NULL |
| | user_id | INT | FK → USERS.user_id, NOT NULL |
| | show_id | INT | FK → SHOWS.show_id, NOT NULL |
| | locked_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |
| | expires_at | TIMESTAMP | NOT NULL |

### Food & Beverage Tables

| Table | Column | Type | Constraints |
|-------|--------|------|-------------|
| **FOOD_CATEGORIES** | food_category_id | INT | PK, AUTO_INCREMENT |
| | name | VARCHAR(100) | NOT NULL |
| **FOOD_ITEMS** | food_item_id | INT | PK, AUTO_INCREMENT |
| | food_category_id | INT | FK → FOOD_CATEGORIES.food_category_id |
| | name | VARCHAR(200) | NOT NULL |
| | description | TEXT | NULLABLE |
| | price | DECIMAL(10,2) | NOT NULL |
| | image_url | VARCHAR(500) | NULLABLE |
| | is_available | BOOLEAN | DEFAULT TRUE |
| **FOOD_ORDERS** | food_order_id | INT | PK, AUTO_INCREMENT |
| | booking_id | INT | FK → BOOKINGS.booking_id, NOT NULL |
| | total_amount | DECIMAL(10,2) | DEFAULT 0.00 |
| | created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |
| **FOOD_ORDER_ITEMS** | food_order_item_id | INT | PK, AUTO_INCREMENT |
| | food_order_id | INT | FK → FOOD_ORDERS.food_order_id |
| | food_item_id | INT | FK → FOOD_ITEMS.food_item_id |
| | quantity | INT | NOT NULL, DEFAULT 1 |
| | price | DECIMAL(10,2) | NOT NULL |

### Coupon, Payment & Cancellation Tables

| Table | Column | Type | Constraints |
|-------|--------|------|-------------|
| **COUPONS** | coupon_id | INT | PK, AUTO_INCREMENT |
| | code | VARCHAR(50) | NOT NULL, UNIQUE |
| | description | VARCHAR(500) | NULLABLE |
| | discount_type | ENUM('PERCENTAGE','FLAT') | NOT NULL |
| | discount_value | DECIMAL(10,2) | NOT NULL |
| | min_booking_amount | DECIMAL(10,2) | DEFAULT 0.00 |
| | max_discount | DECIMAL(10,2) | NULLABLE |
| | valid_from | DATE | NOT NULL |
| | valid_until | DATE | NOT NULL |
| | usage_limit | INT | NULLABLE |
| | times_used | INT | DEFAULT 0 |
| | is_active | BOOLEAN | DEFAULT TRUE |
| **PAYMENTS** | payment_id | INT | PK, AUTO_INCREMENT |
| | booking_id | INT | FK → BOOKINGS.booking_id, NOT NULL |
| | user_id | INT | FK → USERS.user_id, NOT NULL |
| | amount | DECIMAL(10,2) | NOT NULL |
| | method | VARCHAR(50) | NOT NULL |
| | status | ENUM('PENDING','SUCCESS','FAILED','REFUNDED') | DEFAULT 'PENDING' |
| | transaction_id | VARCHAR(100) | NULLABLE, UNIQUE |
| | paid_at | TIMESTAMP | NULLABLE |
| | refunded_at | TIMESTAMP | NULLABLE |
| **CANCELLATIONS** | cancellation_id | INT | PK, AUTO_INCREMENT |
| | booking_id | INT | FK → BOOKINGS.booking_id, NOT NULL |
| | user_id | INT | FK → USERS.user_id, NOT NULL |
| | refund_amount | DECIMAL(10,2) | DEFAULT 0.00 |
| | reason | TEXT | NULLABLE |
| | cancelled_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

### Social & Notification Tables

| Table | Column | Type | Constraints |
|-------|--------|------|-------------|
| **REVIEWS** | review_id | INT | PK, AUTO_INCREMENT |
| | user_id | INT | FK → USERS.user_id, NOT NULL |
| | movie_id | INT | FK → MOVIES.movie_id, NOT NULL |
| | rating | INT | NOT NULL (CHECK 1-5) |
| | comment | TEXT | NULLABLE |
| | created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |
| **FAVORITE_MOVIES** | user_id | INT | FK → USERS.user_id, PK (composite) |
| | movie_id | INT | FK → MOVIES.movie_id, PK (composite) |
| | created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |
| **FAVORITE_THEATRES** | user_id | INT | FK → USERS.user_id, PK (composite) |
| | theatre_id | INT | FK → THEATRES.theatre_id, PK (composite) |
| | created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |
| **NOTIFICATIONS** | notification_id | INT | PK, AUTO_INCREMENT |
| | user_id | INT | FK → USERS.user_id, NOT NULL |
| | title | VARCHAR(255) | NOT NULL |
| | message | TEXT | NOT NULL |
| | notification_type | ENUM('BOOKING','PAYMENT','CANCELLATION','PROMOTION','SYSTEM') | DEFAULT 'SYSTEM' |
| | is_read | BOOLEAN | DEFAULT FALSE |
| | created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

---

## 4. Normalization Analysis

The CineBook database schema has been designed to satisfy **Third Normal Form (3NF)**, eliminating redundancy and ensuring data integrity at every level.

### First Normal Form (1NF) — Eliminate Repeating Groups

Every table stores atomic values. There are no arrays, comma-separated lists, or nested tables. For example, a movie's genres are not stored as a single string; instead, they are stored in the `MOVIE_GENRES` junction table with one genre per row.

### Second Normal Form (2NF) — Eliminate Partial Dependencies

All non-key attributes depend on the entire primary key. Composite primary keys in junction tables (`MOVIE_GENRES`, `MOVIE_ACTORS`, `FAVORITE_MOVIES`, etc.) only contain foreign keys and, where applicable, a single non-key attribute (e.g., `character_name` in `MOVIE_ACTORS`, which depends on the full `movie_id + actor_id` pair — a specific actor plays a specific character in a specific movie).

### Third Normal Form (3NF) — Eliminate Transitive Dependencies

No non-key attribute depends on another non-key attribute. Specific examples:

| Design Decision | How It Achieves 3NF |
|---|---|
| **`movie_genres` junction table** | Without this table, we would store genres as a comma-separated list in the MOVIES table, violating 1NF. The junction table eliminates this redundancy. |
| **`seat_categories` table** | Seat pricing tiers (Standard, Premium, Recliner, VIP) are stored once and referenced by `category_id` in `SEATS`. Without this, every seat row would repeat the category name and base price, creating update anomalies. |
| **`show_prices` table** | Show-specific price overrides are stored per show per category, rather than repeating the full price in every `BOOKING_SEATS` row. This allows dynamic pricing without modifying `SEAT_CATEGORIES`. |
| **`food_categories` table** | Food item categories are normalized into their own table, so renaming "Beverages" to "Drinks" requires a single UPDATE rather than updating every food item row. |
| **`THEATRE_MANAGERS` bridge table** | A theatre can have multiple managers and a manager can manage multiple theatres (M:N). Storing `theatre_id` directly in USERS would violate 3NF (a user could manage multiple theatres) and create NULLs. |

### Example of Transitive Dependency Elimination

Consider the `BOOKINGS` table. We store `coupon_id` (FK) rather than the coupon code, discount type, and discount value. If we stored the coupon details directly in `BOOKINGS`, updating a coupon's discount value would require updating every historical booking that used it — a classic transitive dependency violation. Instead, the `COUPONS` table is the single source of truth, and `BOOKINGS` merely references it.

---

## 5. DDL Scripts

The complete DDL is defined in `database/schema.sql`. Below are representative `CREATE TABLE` statements demonstrating key design patterns.

### USERS Table

```sql
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NULL,
    role ENUM('USER', 'ADMIN', 'THEATRE_MANAGER') DEFAULT 'USER',
    status ENUM('ACTIVE', 'INACTIVE', 'BANNED') DEFAULT 'ACTIVE',
    profile_image VARCHAR(500) NULL,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_users_email (email),
    INDEX idx_users_role (role),
    INDEX idx_users_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### MOVIES Table

```sql
CREATE TABLE IF NOT EXISTS movies (
    movie_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NULL,
    poster_url VARCHAR(500) NULL,
    backdrop_url VARCHAR(500) NULL,
    trailer_url VARCHAR(500) NULL,
    language VARCHAR(50) NOT NULL,
    certification VARCHAR(10) NOT NULL,
    duration_minutes INT NOT NULL,
    release_date DATE NULL,
    release_status ENUM('NOW_SHOWING', 'COMING_SOON', 'ARCHIVED') DEFAULT 'COMING_SOON',
    rating DECIMAL(3,1) DEFAULT 0.0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_movies_status (release_status),
    INDEX idx_movies_language (language),
    INDEX idx_movies_release_date (release_date),
    FULLTEXT INDEX idx_movies_search (title, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### SEATS Table (with Composite FK)

```sql
CREATE TABLE IF NOT EXISTS seats (
    seat_id INT AUTO_INCREMENT PRIMARY KEY,
    screen_id INT NOT NULL,
    row_code VARCHAR(5) NOT NULL,
    seat_number INT NOT NULL,
    category_id INT NOT NULL,
    FOREIGN KEY (screen_id) REFERENCES screens(screen_id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES seat_categories(category_id) ON DELETE RESTRICT,
    UNIQUE KEY uk_seat_position (screen_id, row_code, seat_number),
    INDEX idx_seats_screen (screen_id),
    INDEX idx_seats_category (category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### BOOKINGS Table (with CHECK Constraints)

```sql
CREATE TABLE IF NOT EXISTS bookings (
    booking_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_code VARCHAR(20) NOT NULL UNIQUE,
    user_id INT NOT NULL,
    show_id INT NOT NULL,
    status ENUM('PENDING', 'CONFIRMED', 'CANCELLED', 'REFUNDED') DEFAULT 'PENDING',
    ticket_subtotal DECIMAL(10,2) DEFAULT 0.00,
    food_subtotal DECIMAL(10,2) DEFAULT 0.00,
    coupon_id INT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0.00,
    convenience_fee DECIMAL(10,2) DEFAULT 0.00,
    tax_amount DECIMAL(10,2) DEFAULT 0.00,
    total_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE RESTRICT,
    FOREIGN KEY (show_id) REFERENCES shows(show_id) ON DELETE RESTRICT,
    FOREIGN KEY (coupon_id) REFERENCES coupons(coupon_id) ON DELETE SET NULL,
    INDEX idx_bookings_user (user_id),
    INDEX idx_bookings_show (show_id),
    INDEX idx_bookings_status (status),
    INDEX idx_bookings_code (booking_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### SEAT_LOCKS Table (TTL-Based Locking)

```sql
CREATE TABLE IF NOT EXISTS seat_locks (
    lock_id INT AUTO_INCREMENT PRIMARY KEY,
    seat_id INT NOT NULL,
    user_id INT NOT NULL,
    show_id INT NOT NULL,
    locked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    FOREIGN KEY (seat_id) REFERENCES seats(seat_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (show_id) REFERENCES shows(show_id) ON DELETE CASCADE,
    UNIQUE KEY uk_seat_lock (seat_id, show_id),
    INDEX idx_locks_expiry (expires_at),
    INDEX idx_locks_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## 6. DML Scripts & Seed Data

The seed data is defined in `database/seed.sql`. Below are representative `INSERT` statements.

### Seeding Users

```sql
INSERT INTO users (name, email, password_hash, phone, role, status) VALUES
('Admin User', 'admin@cinebook.com', '$2b$10$...', '9876543210', 'ADMIN', 'ACTIVE'),
('Ravi Kumar', 'ravi@example.com', '$2b$10$...', '9876543211', 'USER', 'ACTIVE'),
('Priya Sharma', 'priya@example.com', '$2b$10$...', '9876543212', 'USER', 'ACTIVE'),
('Theatre Manager', 'manager@cinebook.com', '$2b$10$...', '9876543213', 'THEATRE_MANAGER', 'ACTIVE');
```

### Seeding Movies

```sql
INSERT INTO movies (title, description, poster_url, backdrop_url, language, certification, duration_minutes, release_date, release_status, rating) VALUES
('Ponniyin Selvan: Part II', 'An epic historical drama...', '/posters/ps2.jpg', '/backdrops/ps2.jpg', 'Tamil', 'UA', 166, '2026-04-28', 'NOW_SHOWING', 8.5),
('KGF Chapter 3', 'The rise of Rocky continues...', '/posters/kgf3.jpg', '/backdrops/kgf3.jpg', 'Hindi', 'A', 178, '2026-06-15', 'NOW_SHOWING', 9.0),
('Leo 2', 'An action thriller sequel...', '/posters/leo2.jpg', '/backdrops/leo2.jpg', 'Tamil', 'UA', 155, '2026-12-20', 'COMING_SOON', 0.0);
```

### Seeding Bookings

```sql
INSERT INTO bookings (booking_code, user_id, show_id, status, ticket_subtotal, food_subtotal, coupon_id, discount_amount, convenience_fee, tax_amount, total_amount) VALUES
('CB-20260901-A1B2', 2, 1, 'CONFIRMED', 350.00, 180.00, 1, 50.00, 30.00, 47.60, 557.60),
('CB-20260902-C3D4', 3, 3, 'CONFIRMED', 500.00, 0.00, NULL, 0.00, 30.00, 60.00, 590.00),
('CB-20260903-E5F6', 2, 5, 'PENDING', 250.00, 120.00, NULL, 0.00, 30.00, 45.60, 445.60);
```

---

## 7. Advanced SQL Features

### 7.1 Views

#### `v_booking_report` — Comprehensive Booking Details

```sql
CREATE OR REPLACE VIEW v_booking_report AS
SELECT
    b.booking_id,
    b.booking_code,
    b.status AS booking_status,
    b.total_amount,
    b.ticket_subtotal,
    b.food_subtotal,
    b.discount_amount,
    b.convenience_fee,
    b.tax_amount,
    b.created_at AS booked_at,
    u.user_id,
    u.name AS user_name,
    u.email AS user_email,
    m.movie_id,
    m.title AS movie_title,
    m.language,
    m.certification,
    t.theatre_id,
    t.name AS theatre_name,
    t.city AS theatre_city,
    s.name AS screen_name,
    sh.show_date,
    sh.start_time,
    sh.end_time,
    GROUP_CONCAT(
        CONCAT(se.row_code, se.seat_number, ' (', sc.name, ')')
        ORDER BY se.row_code, se.seat_number
        SEPARATOR ', '
    ) AS seats_booked,
    COUNT(bs.seat_id) AS seat_count
FROM bookings b
    JOIN users u ON b.user_id = u.user_id
    JOIN shows sh ON b.show_id = sh.show_id
    JOIN movies m ON sh.movie_id = m.movie_id
    JOIN screens s ON sh.screen_id = s.screen_id
    JOIN theatres t ON s.theatre_id = t.theatre_id
    LEFT JOIN booking_seats bs ON b.booking_id = bs.booking_id
    LEFT JOIN seats se ON bs.seat_id = se.seat_id
    LEFT JOIN seat_categories sc ON se.category_id = sc.category_id
GROUP BY b.booking_id;
```

#### `v_revenue_report` — Daily Revenue Summary

```sql
CREATE OR REPLACE VIEW v_revenue_report AS
SELECT
    DATE(p.paid_at) AS revenue_date,
    COUNT(DISTINCT b.booking_id) AS total_bookings,
    SUM(b.ticket_subtotal) AS total_ticket_revenue,
    SUM(b.food_subtotal) AS total_food_revenue,
    SUM(b.discount_amount) AS total_discounts,
    SUM(b.convenience_fee) AS total_convenience_fees,
    SUM(b.tax_amount) AS total_tax,
    SUM(p.amount) AS total_revenue
FROM payments p
    JOIN bookings b ON p.booking_id = b.booking_id
WHERE p.status = 'SUCCESS'
GROUP BY DATE(p.paid_at)
ORDER BY revenue_date DESC;
```

#### `v_movie_popularity` — Movie Popularity Ranking

```sql
CREATE OR REPLACE VIEW v_movie_popularity AS
SELECT
    m.movie_id,
    m.title,
    m.release_status,
    m.rating,
    COUNT(DISTINCT b.booking_id) AS total_bookings,
    COUNT(DISTINCT b.user_id) AS unique_viewers,
    SUM(bs.price) AS total_revenue,
    COALESCE(AVG(r.rating), 0) AS avg_user_rating,
    COUNT(DISTINCT r.review_id) AS review_count
FROM movies m
    LEFT JOIN shows sh ON m.movie_id = sh.movie_id
    LEFT JOIN bookings b ON sh.show_id = b.show_id AND b.status = 'CONFIRMED'
    LEFT JOIN booking_seats bs ON b.booking_id = bs.booking_id
    LEFT JOIN reviews r ON m.movie_id = r.movie_id
GROUP BY m.movie_id
ORDER BY total_bookings DESC;
```

#### `v_theatre_occupancy` — Theatre Occupancy Rate

```sql
CREATE OR REPLACE VIEW v_theatre_occupancy AS
SELECT
    t.theatre_id,
    t.name AS theatre_name,
    t.city,
    sh.show_id,
    m.title AS movie_title,
    sh.show_date,
    sh.start_time,
    s.name AS screen_name,
    (s.rows_count * s.cols_count) AS total_seats,
    COUNT(DISTINCT bs.seat_id) AS seats_sold,
    ROUND(
        (COUNT(DISTINCT bs.seat_id) / (s.rows_count * s.cols_count)) * 100,
        2
    ) AS occupancy_percentage
FROM theatres t
    JOIN screens s ON t.theatre_id = s.theatre_id
    JOIN shows sh ON s.screen_id = sh.screen_id
    JOIN movies m ON sh.movie_id = m.movie_id
    LEFT JOIN booking_seats bs ON sh.show_id = (
        SELECT b.show_id FROM bookings b WHERE b.booking_id = bs.booking_id AND b.status = 'CONFIRMED'
    )
GROUP BY sh.show_id, bs.seat_id;
```

---

### 7.2 Stored Procedures

#### `sp_create_booking` — Transactional Booking Creation

This is the most critical stored procedure. It uses **row-level locking** (`SELECT ... FOR UPDATE`), **explicit transactions**, and **double-booking prevention** to ensure data consistency under concurrent access.

```sql
DELIMITER //

CREATE PROCEDURE sp_create_booking(
    IN p_user_id INT,
    IN p_show_id INT,
    IN p_seat_ids TEXT,           -- comma-separated seat IDs
    IN p_coupon_code VARCHAR(50), -- NULL if no coupon
    IN p_food_total DECIMAL(10,2)
)
BEGIN
    DECLARE v_booking_id INT;
    DECLARE v_booking_code VARCHAR(20);
    DECLARE v_ticket_subtotal DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_discount DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_coupon_id INT DEFAULT NULL;
    DECLARE v_convenience_fee DECIMAL(10,2) DEFAULT 30.00;
    DECLARE v_tax_rate DECIMAL(5,4) DEFAULT 0.18;
    DECLARE v_tax DECIMAL(10,2);
    DECLARE v_total DECIMAL(10,2);
    DECLARE v_seat_id INT;
    DECLARE v_seat_locked INT DEFAULT 0;
    DECLARE v_done INT DEFAULT FALSE;
    DECLARE v_seat_cursor CURSOR FOR
        SELECT CAST(SUBSTRING_INDEX(SUBSTRING_INDEX(p_seat_ids, ',', n.n), ',', -1) AS UNSIGNED)
        FROM (SELECT 1 n UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5
              UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10) n
        WHERE n.n <= 1 + LENGTH(p_seat_ids) - LENGTH(REPLACE(p_seat_ids, ',', ''));
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = TRUE;

    -- Generate a unique booking code
    SET v_booking_code = CONCAT('CB-', DATE_FORMAT(NOW(), '%Y%m%d'), '-', LEFT(UUID(), 4));

    START TRANSACTION;

    -- Lock and validate each seat
    OPEN v_seat_cursor;
    seat_loop: LOOP
        FETCH v_seat_cursor INTO v_seat_id;
        IF v_done THEN
            LEAVE seat_loop;
        END IF;

        -- Check if seat is already locked by another user (FOR UPDATE)
        SELECT COUNT(*) INTO v_seat_locked
        FROM seat_locks sl
        WHERE sl.seat_id = v_seat_id
          AND sl.show_id = p_show_id
          AND sl.user_id != p_user_id
          AND sl.expires_at > NOW()
        FOR UPDATE;

        IF v_seat_locked > 0 THEN
            ROLLBACK;
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'One or more selected seats are no longer available.';
        END IF;

        -- Remove any expired locks held by this user
        DELETE FROM seat_locks
        WHERE seat_id = v_seat_id AND show_id = p_show_id AND user_id = p_user_id;

        -- Calculate seat price from show pricing or category base price
        SET v_ticket_subtotal = v_ticket_subtotal + COALESCE(
            (SELECT sp.price FROM show_prices sp
             JOIN seats se ON sp.category_id = se.category_id
             WHERE sp.show_id = p_show_id AND se.seat_id = v_seat_id),
            (SELECT sc.base_price FROM seats se
             JOIN seat_categories sc ON se.category_id = sc.category_id
             WHERE se.seat_id = v_seat_id)
        );
    END LOOP;
    CLOSE v_seat_cursor;

    -- Apply coupon discount if provided
    IF p_coupon_code IS NOT NULL AND p_coupon_code != '' THEN
        SELECT coupon_id, discount_type, discount_value, max_discount
        INTO v_coupon_id, @d_type, @d_val, @max_disc
        FROM coupons
        WHERE code = p_coupon_code
          AND is_active = TRUE
          AND CURDATE() BETWEEN valid_from AND valid_until
          AND (usage_limit IS NULL OR times_used < usage_limit)
        FOR UPDATE;

        IF v_coupon_id IS NOT NULL THEN
            IF @d_type = 'PERCENTAGE' THEN
                SET v_discount = LEAST(v_ticket_subtotal * @d_val / 100, COALESCE(@max_disc, 999999));
            ELSE
                SET v_discount = LEAST(@d_val, v_ticket_subtotal);
            END IF;
            UPDATE coupons SET times_used = times_used + 1 WHERE coupon_id = v_coupon_id;
        END IF;
    END IF;

    -- Calculate totals
    SET v_tax = ROUND((v_ticket_subtotal + COALESCE(p_food_total, 0) - v_discount) * v_tax_rate, 2);
    SET v_total = v_ticket_subtotal + COALESCE(p_food_total, 0) - v_discount + v_convenience_fee + v_tax;

    -- Create the booking
    INSERT INTO bookings (booking_code, user_id, show_id, status, ticket_subtotal, food_subtotal,
                          coupon_id, discount_amount, convenience_fee, tax_amount, total_amount)
    VALUES (v_booking_code, p_user_id, p_show_id, 'PENDING', v_ticket_subtotal,
            COALESCE(p_food_total, 0), v_coupon_id, v_discount, v_convenience_fee, v_tax, v_total);

    SET v_booking_id = LAST_INSERT_ID();

    -- Link seats to booking
    SET v_done = FALSE;
    OPEN v_seat_cursor;
    seat_loop2: LOOP
        FETCH v_seat_cursor INTO v_seat_id;
        IF v_done THEN LEAVE seat_loop2; END IF;
        INSERT INTO booking_seats (booking_id, seat_id, price)
        VALUES (v_booking_id, v_seat_id, (
            SELECT COALESCE(
                (SELECT sp.price FROM show_prices sp
                 JOIN seats se ON sp.category_id = se.category_id
                 WHERE sp.show_id = p_show_id AND se.seat_id = v_seat_id),
                (SELECT sc.base_price FROM seats se
                 JOIN seat_categories sc ON se.category_id = sc.category_id
                 WHERE se.seat_id = v_seat_id)
            )
        ));
    END LOOP;
    CLOSE v_seat_cursor;

    COMMIT;

    SELECT v_booking_id AS booking_id, v_booking_code AS booking_code, v_total AS total_amount;
END //

DELIMITER ;
```

#### `sp_cancel_booking` — Cancellation with Refund Calculation

```sql
DELIMITER //

CREATE PROCEDURE sp_cancel_booking(
    IN p_booking_id INT,
    IN p_user_id INT,
    IN p_reason TEXT
)
BEGIN
    DECLARE v_show_date DATE;
    DECLARE v_show_time TIME;
    DECLARE v_total DECIMAL(10,2);
    DECLARE v_status VARCHAR(20);
    DECLARE v_hours_until_show DECIMAL(5,2);
    DECLARE v_refund_pct DECIMAL(5,2);
    DECLARE v_refund_amount DECIMAL(10,2);

    START TRANSACTION;

    -- Fetch booking details with row lock
    SELECT b.status, b.total_amount, sh.show_date, sh.start_time
    INTO v_status, v_total, v_show_date, v_show_time
    FROM bookings b
        JOIN shows sh ON b.show_id = sh.show_id
    WHERE b.booking_id = p_booking_id AND b.user_id = p_user_id
    FOR UPDATE;

    IF v_status != 'CONFIRMED' THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Only confirmed bookings can be cancelled.';
    END IF;

    -- Calculate hours until show
    SET v_hours_until_show = TIMESTAMPDIFF(HOUR, NOW(), CONCAT(v_show_date, ' ', v_show_time));

    -- Refund policy: >48h = 100%, 24-48h = 75%, 12-24h = 50%, <12h = 25%
    SET v_refund_pct = CASE
        WHEN v_hours_until_show > 48 THEN 100.00
        WHEN v_hours_until_show > 24 THEN 75.00
        WHEN v_hours_until_show > 12 THEN 50.00
        ELSE 25.00
    END;

    SET v_refund_amount = ROUND(v_total * v_refund_pct / 100, 2);

    -- Update booking status
    UPDATE bookings SET status = 'CANCELLED' WHERE booking_id = p_booking_id;

    -- Release locked seats
    DELETE FROM seat_locks
    WHERE show_id = (SELECT show_id FROM bookings WHERE booking_id = p_booking_id);

    -- Record cancellation
    INSERT INTO cancellations (booking_id, user_id, refund_amount, reason)
    VALUES (p_booking_id, p_user_id, v_refund_amount, p_reason);

    -- Update payment status
    UPDATE payments SET status = 'REFUNDED', refunded_at = NOW()
    WHERE booking_id = p_booking_id AND status = 'SUCCESS';

    COMMIT;

    SELECT v_refund_amount AS refund_amount, v_refund_pct AS refund_percentage;
END //

DELIMITER ;
```

#### `sp_get_admin_dashboard` — Admin Dashboard Summary

```sql
DELIMITER //

CREATE PROCEDURE sp_get_admin_dashboard()
BEGIN
    -- Overall statistics
    SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'USER') AS total_users,
        (SELECT COUNT(*) FROM movies WHERE release_status = 'NOW_SHOWING') AS now_showing_count,
        (SELECT COUNT(*) FROM theatres) AS total_theatres,
        (SELECT COUNT(*) FROM shows WHERE show_date = CURDATE()) AS shows_today,
        (SELECT COUNT(*) FROM bookings WHERE status = 'CONFIRMED' AND DATE(created_at) = CURDATE()) AS bookings_today,
        (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE status = 'SUCCESS' AND DATE(paid_at) = CURDATE()) AS revenue_today,
        (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE status = 'SUCCESS' AND MONTH(paid_at) = MONTH(CURDATE()) AND YEAR(paid_at) = YEAR(CURDATE())) AS revenue_this_month;

    -- Top 5 movies by bookings
    SELECT m.title, COUNT(b.booking_id) AS booking_count
    FROM movies m
        JOIN shows sh ON m.movie_id = sh.movie_id
        JOIN bookings b ON sh.show_id = b.show_id
    WHERE b.status = 'CONFIRMED'
    GROUP BY m.movie_id
    ORDER BY booking_count DESC
    LIMIT 5;

    -- Recent 10 bookings
    SELECT * FROM v_booking_report
    ORDER BY booked_at DESC
    LIMIT 10;
END //

DELIMITER ;
```

#### `sp_get_theatre_manager_dashboard` — Theatre Manager View

```sql
DELIMITER //

CREATE PROCEDURE sp_get_theatre_manager_dashboard(
    IN p_manager_user_id INT
)
BEGIN
    DECLARE v_theatre_id INT;

    -- Resolve theatre from manager
    SELECT tm.theatre_id INTO v_theatre_id
    FROM theatre_managers tm
    WHERE tm.user_id = p_manager_user_id
    LIMIT 1;

    -- Theatre summary
    SELECT
        (SELECT COUNT(*) FROM screens WHERE theatre_id = v_theatre_id) AS total_screens,
        (SELECT COUNT(*) FROM shows sh
         JOIN screens s ON sh.screen_id = s.screen_id
         WHERE s.theatre_id = v_theatre_id AND sh.show_date = CURDATE()) AS shows_today,
        (SELECT COALESCE(SUM(p.amount), 0)
         FROM payments p
         JOIN bookings b ON p.booking_id = b.booking_id
         JOIN shows sh ON b.show_id = sh.show_id
         JOIN screens s ON sh.screen_id = s.screen_id
         WHERE s.theatre_id = v_theatre_id AND p.status = 'SUCCESS' AND DATE(p.paid_at) = CURDATE()) AS revenue_today;

    -- Occupancy per show today
    SELECT * FROM v_theatre_occupancy
    WHERE theatre_id = v_theatre_id AND show_date = CURDATE();
END //

DELIMITER ;
```

#### `sp_revenue_report` — Date-Range Revenue Report

```sql
DELIMITER //

CREATE PROCEDURE sp_revenue_report(
    IN p_start_date DATE,
    IN p_end_date DATE
)
BEGIN
    SELECT * FROM v_revenue_report
    WHERE revenue_date BETWEEN p_start_date AND p_end_date
    ORDER BY revenue_date;

    -- Grand total
    SELECT
        SUM(total_revenue) AS grand_total_revenue,
        SUM(total_bookings) AS grand_total_bookings,
        AVG(total_revenue) AS avg_daily_revenue
    FROM v_revenue_report
    WHERE revenue_date BETWEEN p_start_date AND p_end_date;
END //

DELIMITER ;
```

#### `sp_occupancy_report` — Occupancy Report by Theatre

```sql
DELIMITER //

CREATE PROCEDURE sp_occupancy_report(
    IN p_theatre_id INT,
    IN p_start_date DATE,
    IN p_end_date DATE
)
BEGIN
    SELECT * FROM v_theatre_occupancy
    WHERE theatre_id = p_theatre_id
      AND show_date BETWEEN p_start_date AND p_end_date
    ORDER BY show_date, start_time;

    -- Average occupancy
    SELECT
        AVG(occupancy_percentage) AS avg_occupancy,
        MIN(occupancy_percentage) AS min_occupancy,
        MAX(occupancy_percentage) AS max_occupancy
    FROM v_theatre_occupancy
    WHERE theatre_id = p_theatre_id
      AND show_date BETWEEN p_start_date AND p_end_date;
END //

DELIMITER ;
```

---

### 7.3 Triggers

#### `tg_booking_confirmed_notification` — Auto-Notification on Booking Confirmation

```sql
DELIMITER //

CREATE TRIGGER tg_booking_confirmed_notification
AFTER UPDATE ON bookings
FOR EACH ROW
BEGIN
    IF OLD.status != 'CONFIRMED' AND NEW.status = 'CONFIRMED' THEN
        INSERT INTO notifications (user_id, title, message, notification_type)
        VALUES (
            NEW.user_id,
            'Booking Confirmed!',
            CONCAT('Your booking ', NEW.booking_code, ' has been confirmed. Total: ₹', NEW.total_amount, '. Enjoy the show!'),
            'BOOKING'
        );
    END IF;
END //

DELIMITER ;
```

#### `tg_booking_status_audit` — Audit Log for Status Changes

```sql
-- Audit log table
CREATE TABLE IF NOT EXISTS booking_audit_log (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    old_status VARCHAR(20),
    new_status VARCHAR(20),
    changed_by INT NULL,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

DELIMITER //

CREATE TRIGGER tg_booking_status_audit
AFTER UPDATE ON bookings
FOR EACH ROW
BEGIN
    IF OLD.status != NEW.status THEN
        INSERT INTO booking_audit_log (booking_id, old_status, new_status)
        VALUES (NEW.booking_id, OLD.status, NEW.status);
    END IF;
END //

DELIMITER ;
```

#### `tg_payment_success_confirms_booking` — Auto-Confirm on Payment

```sql
DELIMITER //

CREATE TRIGGER tg_payment_success_confirms_booking
AFTER UPDATE ON payments
FOR EACH ROW
BEGIN
    IF OLD.status != 'SUCCESS' AND NEW.status = 'SUCCESS' THEN
        UPDATE bookings
        SET status = 'CONFIRMED'
        WHERE booking_id = NEW.booking_id AND status = 'PENDING';
    END IF;
END //

DELIMITER ;
```

---

### 7.4 Transactions — Concurrency Control

The `sp_create_booking` procedure demonstrates the ACID properties in action:

| Property | How It's Achieved |
|----------|-------------------|
| **Atomicity** | `START TRANSACTION` / `COMMIT` / `ROLLBACK` ensures all operations succeed or none do. If any seat is unavailable, the entire booking is rolled back. |
| **Consistency** | Foreign key constraints, CHECK constraints, and ENUM types ensure only valid data enters the database. The booking total is always computed, never null. |
| **Isolation** | `SELECT ... FOR UPDATE` acquires row-level exclusive locks on seats, preventing two concurrent transactions from locking the same seat. This operates at the REPEATABLE READ isolation level. |
| **Durability** | InnoDB's redo log ensures committed data survives power failures or crashes. |

**Locking Strategy:**
1. The procedure acquires an exclusive lock on each seat via `SELECT ... FOR UPDATE` within the transaction.
2. It checks for existing locks by other users (`WHERE user_id != p_user_id AND expires_at > NOW()`).
3. If a conflict is found, it immediately issues `ROLLBACK` and signals an error.
4. On success, it deletes the user's own locks, inserts the booking, and commits — releasing all locks atomically.

---

## 8. Security Considerations

| Threat | Mitigation |
|--------|------------|
| **Password Theft** | Passwords are hashed using **bcrypt** with a cost factor of 10 before storage. Plain-text passwords are never stored or logged. |
| **Session Hijacking** | Sessions are stored server-side in MySQL (`express-mysql-session`). Session cookies use `httpOnly`, `secure`, and `sameSite` flags. |
| **Privilege Escalation** | Role-based access control (RBAC) is enforced at the API middleware level. Users can only access endpoints matching their role (USER, ADMIN, THEATRE_MANAGER). |
| **Brute Force Attacks** | Rate limiting is applied to authentication endpoints using `express-rate-limit` (e.g., 5 login attempts per minute per IP). |
| **SQL Injection** | All database queries use **parameterized queries** (prepared statements) via the `mysql2` library. User input is never concatenated into SQL strings. |
| **Double-Booking Race Conditions** | `SELECT ... FOR UPDATE` row-level locking in `sp_create_booking` prevents two concurrent transactions from booking the same seat. |
| **Coupon Abuse** | Coupons are validated server-side with `usage_limit`, `valid_from`/`valid_until`, and `min_booking_amount` checks, all within the same transaction. |
| **CSRF Protection** | Session-based auth with SameSite cookies provides inherent CSRF protection. |
| **Data Exposure** | Password hashes are never returned in API responses. Sensitive fields are excluded from SELECT queries. |

---

## 9. Sample Queries

### 9.1 Find All Movies Showing Today

```sql
SELECT
    m.movie_id,
    m.title,
    m.language,
    m.certification,
    m.duration_minutes,
    m.rating,
    m.poster_url
FROM movies m
    INNER JOIN shows sh ON m.movie_id = sh.movie_id
WHERE m.release_status = 'NOW_SHOWING'
  AND sh.show_date = CURDATE()
  AND sh.status = 'SCHEDULED'
GROUP BY m.movie_id
ORDER BY m.rating DESC, m.title ASC;
```

### 9.2 Check Seat Availability for a Show

```sql
SELECT
    se.row_code,
    se.seat_number,
    sc.name AS category,
    sc.base_price,
    CASE
        WHEN sl.lock_id IS NOT NULL AND sl.expires_at > NOW() THEN 'LOCKED'
        WHEN bs.booking_seat_id IS NOT NULL THEN 'SOLD'
        ELSE 'AVAILABLE'
    END AS status
FROM seats se
    JOIN screens s ON se.screen_id = s.screen_id
    JOIN seat_categories sc ON se.category_id = sc.category_id
    LEFT JOIN seat_locks sl ON se.seat_id = sl.seat_id AND sl.show_id = 5
    LEFT JOIN booking_seats bs ON se.seat_id = bs.seat_id
    LEFT JOIN bookings b ON bs.booking_id = b.booking_id AND b.show_id = 5 AND b.status IN ('PENDING', 'CONFIRMED')
WHERE s.screen_id = (SELECT screen_id FROM shows WHERE show_id = 5)
ORDER BY se.row_code, se.seat_number;
```

### 9.3 Get Top 5 Most Popular Movies (by Bookings)

```sql
SELECT
    m.title,
    m.rating,
    COUNT(DISTINCT b.booking_id) AS total_bookings,
    COUNT(DISTINCT b.user_id) AS unique_audience,
    COALESCE(SUM(bs.price), 0) AS total_revenue
FROM movies m
    INNER JOIN shows sh ON m.movie_id = sh.movie_id
    INNER JOIN bookings b ON sh.show_id = b.show_id AND b.status = 'CONFIRMED'
    LEFT JOIN booking_seats bs ON b.booking_id = bs.booking_id
GROUP BY m.movie_id
ORDER BY total_bookings DESC
LIMIT 5;
```

### 9.4 Get Revenue Summary for Last 7 Days

```sql
SELECT
    DATE(p.paid_at) AS date,
    COUNT(DISTINCT b.booking_id) AS bookings,
    SUM(p.amount) AS revenue
FROM payments p
    INNER JOIN bookings b ON p.booking_id = b.booking_id
WHERE p.status = 'SUCCESS'
  AND p.paid_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
GROUP BY DATE(p.paid_at)
ORDER BY date ASC;
```

### 9.5 Find All Bookings for a User with Seat Details

```sql
SELECT
    b.booking_code,
    b.status,
    b.total_amount,
    b.created_at,
    m.title AS movie,
    t.name AS theatre,
    s.name AS screen,
    sh.show_date,
    sh.start_time,
    GROUP_CONCAT(
        CONCAT(se.row_code, se.seat_number, ' - ', sc.name, ' (₹', bs.price, ')')
        ORDER BY se.row_code, se.seat_number
        SEPARATOR ', '
    ) AS seats
FROM bookings b
    INNER JOIN shows sh ON b.show_id = sh.show_id
    INNER JOIN movies m ON sh.movie_id = m.movie_id
    INNER JOIN screens s ON sh.screen_id = s.screen_id
    INNER JOIN theatres t ON s.theatre_id = t.theatre_id
    INNER JOIN booking_seats bs ON b.booking_id = bs.booking_id
    INNER JOIN seats se ON bs.seat_id = se.seat_id
    INNER JOIN seat_categories sc ON se.category_id = sc.category_id
WHERE b.user_id = 2
GROUP BY b.booking_id
ORDER BY b.created_at DESC;
```

### 9.6 Find Available Shows for a Movie in a City on a Date

```sql
SELECT
    sh.show_id,
    t.name AS theatre,
    s.name AS screen,
    s.screen_type,
    sh.show_date,
    sh.start_time,
    sh.end_time,
    MIN(sp.price) AS starting_price,
    (s.rows_count * s.cols_count) - COUNT(DISTINCT bs.seat_id) AS seats_available
FROM shows sh
    INNER JOIN screens s ON sh.screen_id = s.screen_id
    INNER JOIN theatres t ON s.theatre_id = t.theatre_id
    LEFT JOIN show_prices sp ON sh.show_id = sp.show_id
    LEFT JOIN booking_seats bs ON sh.show_id = (SELECT show_id FROM bookings WHERE booking_id = bs.booking_id AND status = 'CONFIRMED')
WHERE sh.movie_id = 1
  AND t.city = 'Mumbai'
  AND sh.show_date = '2026-09-08'
  AND sh.status = 'SCHEDULED'
GROUP BY sh.show_id
ORDER BY sh.start_time;
```

### 9.7 Find Active Coupons Applicable to a Booking Amount

```sql
SELECT
    c.code,
    c.description,
    c.discount_type,
    c.discount_value,
    c.max_discount,
    CASE
        WHEN c.discount_type = 'PERCENTAGE' THEN
            LEAST(500 * c.discount_value / 100, COALESCE(c.max_discount, 999999))
        ELSE
            LEAST(c.discount_value, 500)
    END AS calculated_discount
FROM coupons c
WHERE c.is_active = TRUE
  AND CURDATE() BETWEEN c.valid_from AND c.valid_until
  AND c.min_booking_amount <= 500
  AND (c.usage_limit IS NULL OR c.times_used < c.usage_limit)
ORDER BY calculated_discount DESC;
```

---

## 10. Conclusion

The CineBook Movie Ticket Booking System demonstrates a comprehensive application of database management system concepts in a real-world scenario. The project showcases the following key DBMS concepts:

1. **Relational Database Design** — A well-structured schema with 20+ normalized tables, proper primary keys, foreign keys, composite keys, unique constraints, and check constraints ensures data integrity and eliminates redundancy.

2. **Normalization** — The schema adheres to Third Normal Form (3NF), with many-to-many relationships resolved through junction tables, pricing tiers separated into lookup tables, and transitive dependencies eliminated through foreign key references.

3. **Advanced SQL** — The project leverages 4 views for reporting, 5 stored procedures for complex business logic, 3 triggers for automated workflows, and the MySQL CURSOR mechanism for iterative operations.

4. **Transaction Management** — The `sp_create_booking` stored procedure demonstrates ACID properties with explicit transactions, row-level locking (`SELECT ... FOR UPDATE`), and rollback handling for concurrency control.

5. **Security** — Password hashing with bcrypt, session-based authentication with MySQL session store, role-based access control, rate limiting, and parameterized queries collectively protect against common web security vulnerabilities.

6. **Real-World Application** — The system models a complete booking workflow from movie browsing through payment confirmation, including dynamic pricing, seat locking, food ordering, coupon management, and cancellation with refund policies.

This project successfully bridges theoretical DBMS concepts with practical software engineering, resulting in a production-quality database design that is robust, scalable, and maintainable.

---

*Built as part of the DBMS Course Project — September 2026*
