# 🌴 Smart Tour Booking System

A full-stack tour booking platform for Sri Lanka, built with **Spring Boot** (backend) and **Vanilla JavaScript** (frontend). Supports customers, tour guides, and admins through dedicated dashboards.

---

## 📐 ER Diagram (Entity-Relationship)

```plantuml
@startuml ER_Diagram
!theme plain
skinparam linetype ortho
skinparam entity {
  BackgroundColor #FAFAFA
  BorderColor #555555
  FontSize 12
}
skinparam note {
  BackgroundColor #FFFDE7
}

title Smart Tour Booking System — ER Diagram

entity "CUSTOMER" as CUSTOMER {
  * **id** : BIGINT <<PK>>
  --
  fullName : VARCHAR
  * email : VARCHAR <<UK>>
  password : VARCHAR
  phone : VARCHAR
  country : VARCHAR
  address : VARCHAR
  profileImageUrl : VARCHAR
  createdAt : DATETIME
  updatedAt : DATETIME
}

entity "TOUR_PACKAGE" as PKG {
  * **id** : BIGINT <<PK>>
  --
  title : VARCHAR
  description : TEXT
  destinations : VARCHAR
  durationDays : INT
  price : DOUBLE
  imageUrl : VARCHAR
  active : BOOLEAN
  createdAt : DATETIME
  updatedAt : DATETIME
}

entity "TOUR_GUIDE" as GUIDE {
  * **id** : BIGINT <<PK>>
  --
  name : VARCHAR
  email : VARCHAR
  password : VARCHAR
  phone : VARCHAR
  specialization : VARCHAR
  languages : VARCHAR
  location : VARCHAR
  rating : DOUBLE
  totalReviews : INT
  available : BOOLEAN
  active : BOOLEAN
  imageUrl : VARCHAR
  createdAt : DATETIME
  updatedAt : DATETIME
}

entity "BOOKING" as BOOKING {
  * **id** : BIGINT <<PK>>
  --
  * package_id : BIGINT <<FK>>
  * guide_id : BIGINT <<FK>>
  customerName : VARCHAR
  customerEmail : VARCHAR
  customerPhone : VARCHAR
  startDate : DATE
  endDate : DATE
  numberOfGuests : INT
  totalAmount : DOUBLE
  paymentMethod : VARCHAR
  status : ENUM
  guideStatus : ENUM
  createdAt : DATETIME
  updatedAt : DATETIME
}

entity "PAYMENT" as PAYMENT {
  * **id** : BIGINT <<PK>>
  --
  * booking_id : BIGINT <<FK>>
  amount : DOUBLE
  method : VARCHAR
  status : ENUM
  transactionRef : VARCHAR
  paidAt : DATETIME
  refundedAt : DATETIME
}

entity "REVIEW" as REVIEW {
  * **id** : BIGINT <<PK>>
  --
  * package_id : BIGINT <<FK>>
  * guide_id : BIGINT <<FK>>
  customerName : VARCHAR
  customerEmail : VARCHAR
  customerPhoto : VARCHAR
  rating : INT
  comment : TEXT
  approved : BOOLEAN
  createdAt : DATETIME
}

entity "COMPLAINT" as COMPLAINT {
  * **id** : BIGINT <<PK>>
  --
  * booking_id : BIGINT <<FK>>
  * tourGuide_id : BIGINT <<FK>>
  customerName : VARCHAR
  customerEmail : VARCHAR
  message : TEXT
  rating : INT
  type : ENUM
  status : ENUM
  adminResponse : TEXT
  createdAt : DATETIME
  respondedAt : DATETIME
}

entity "ADMIN" as ADMIN {
  * **id** : BIGINT <<PK>>
  --
  fullName : VARCHAR
  * email : VARCHAR <<UK>>
  password : VARCHAR
  phone : VARCHAR
  role : ENUM
  active : BOOLEAN
  createdAt : DATETIME
  lastLogin : DATETIME
}

' Relationships
PKG      ||--o{ BOOKING   : "has"
GUIDE    ||--o{ BOOKING   : "assigned to"
BOOKING  ||--o{ PAYMENT   : "generates"
BOOKING  ||--o{ COMPLAINT : "raised via"
GUIDE    ||--o{ COMPLAINT : "about"
PKG      ||--o{ REVIEW    : "reviewed in"
GUIDE    ||--o{ REVIEW    : "reviewed in"

note bottom of BOOKING
  status: PENDING | CONFIRMED | CANCELLED | COMPLETED
  guideStatus: PENDING | ACCEPTED | REJECTED
end note

note bottom of PAYMENT
  status: PENDING | COMPLETED | FAILED | REFUNDED
end note

note bottom of COMPLAINT
  type: FEEDBACK | COMPLAINT
  status: OPEN | RESPONDED | RESOLVED | REMOVED
end note

note right of ADMIN
  role: SUPER_ADMIN | ADMIN
end note

@enduml
```

---

## 🎭 Use Case Diagram

```plantuml
@startuml UseCase_Diagram
!theme plain
skinparam actorStyle awesome
skinparam usecase {
  BackgroundColor #EEF5FB
  BorderColor #2980B9
  FontSize 11
}
skinparam actor {
  BackgroundColor #FDFEFE
  BorderColor #2C3E50
}
skinparam rectangle {
  BackgroundColor #FDFEFE
  BorderColor #7F8C8D
  FontSize 13
  FontStyle bold
}
skinparam ArrowColor #555555

title Smart Tour Booking System — Use Case Diagram

actor "Customer"   as CUST
actor "Tour Guide" as GUIDE
actor "Admin"      as ADMIN

rectangle "Smart Tour Booking System" {

  usecase "Register / Login"           as UC1
  usecase "Browse Tour Packages"       as UC2
  usecase "Search & Filter Packages"   as UC3
  usecase "View Package Details"       as UC4
  usecase "Select Tour Guide"          as UC5
  usecase "Make a Booking"             as UC6
  usecase "Cancel / Edit Booking"      as UC7
  usecase "Download Booking PDF"       as UC8
  usecase "Submit Review"              as UC9
  usecase "Submit Complaint/Feedback"  as UC10
  usecase "View My Bookings"           as UC11
  usecase "Manage Profile"             as UC12
  usecase "Chat with AI Assistant"     as UC13

  usecase "Guide Login"                as UC14
  usecase "View Assigned Bookings"     as UC15
  usecase "Accept / Reject Booking"    as UC16
  usecase "View Earnings & Stats"      as UC17
  usecase "View My Reviews"            as UC18
  usecase "Update Availability"        as UC19

  usecase "Admin Login"                as UC20
  usecase "Manage Tour Packages"       as UC21
  usecase "Manage Tour Guides"         as UC22
  usecase "Manage Customers"           as UC23
  usecase "Manage Bookings"            as UC24
  usecase "Handle Complaints"          as UC25
  usecase "Approve / Remove Reviews"   as UC26
  usecase "View Dashboard & Analytics" as UC27
  usecase "Process Payments / Refunds" as UC28
  usecase "Generate Reports (PDF)"     as UC29

  usecase "Auto-create Payment Record" as INC1
  usecase "Update Guide Rating"        as INC2
}

CUST --> UC1
CUST --> UC2
CUST --> UC3
CUST --> UC4
CUST --> UC5
CUST --> UC6
CUST --> UC7
CUST --> UC8
CUST --> UC9
CUST --> UC10
CUST --> UC11
CUST --> UC12
CUST --> UC13

GUIDE --> UC14
GUIDE --> UC15
GUIDE --> UC16
GUIDE --> UC17
GUIDE --> UC18
GUIDE --> UC19

ADMIN --> UC20
ADMIN --> UC21
ADMIN --> UC22
ADMIN --> UC23
ADMIN --> UC24
ADMIN --> UC25
ADMIN --> UC26
ADMIN --> UC27
ADMIN --> UC28
ADMIN --> UC29

UC6  ..> INC1 : <<include>>
UC9  ..> INC2 : <<include>>
UC3  ..> UC2  : <<extend>>
UC5  ..> UC4  : <<extend>>

@enduml
```

---

## 🏗️ System Architecture

```mermaid
graph LR
    subgraph Frontend ["🖥️ Frontend (Vanilla JS)"]
        F1["index.html\n(Home + Auth + Chatbot)"]
        F2["package-details.html\n(Book a Tour)"]
        F3["profile.html\n(Customer Dashboard)"]
        F4["guide-dashboard.html\n(Guide Portal)"]
        F5["admin.html\n(Admin Panel)"]
    end

    subgraph Backend ["☕ Spring Boot 3.2 (Port 8081)"]
        direction TB
        B1["Controllers\n(REST APIs)"]
        B2["Services\n(Business Logic)"]
        B3["Repositories\n(JPA / Hibernate)"]
        B4["PDF Generator\n(iText 8)"]
        B5["File Upload\n(/uploads)"]
    end

    subgraph DB ["🗄️ MySQL Database"]
        D1["smart_tour_db\n(8 tables)"]
    end

    Frontend -->|"HTTP REST\nlocalhost:8081/api"| B1
    B1 --> B2
    B2 --> B3
    B2 --> B4
    B3 --> D1
    B5 --> D1
```

---

## 🗂️ Project Structure

```
smart-tour-booking-system/
├── index.html              # Home page (packages, guides, chatbot, auth)
├── package-details.html    # Package detail + booking form
├── profile.html            # Customer dashboard
├── guide-dashboard.html    # Tour guide portal
├── admin.html              # Admin panel
├── script.js               # Home page logic
├── package-details.js      # Booking flow logic
├── profile.js              # Customer profile logic
├── guide-dashboard.js      # Guide dashboard logic
├── admin.js                # Admin dashboard logic
├── styles.css              # Global styles
└── backend/
    └── src/main/java/com/smarttour/
        ├── SmartTourApplication.java
        ├── config/
        │   ├── CorsConfig.java
        │   ├── DataSeeder.java
        │   ├── GlobalExceptionHandler.java
        │   └── WebConfig.java
        ├── controller/          # 13 REST controllers
        ├── service/             # 10 service classes
        ├── repository/          # 8 JPA repositories
        └── model/               # 8 entity classes
```


---

## 🚀 Getting Started

### Prerequisites
- Java 17+
- Maven 3.8+
- MySQL 8.0+

### Setup

1. **Create the database:**
   ```sql
   CREATE DATABASE smart_tour_db;
   ```

2. **Configure credentials** in `backend/src/main/resources/application.properties`:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/smart_tour_db
   spring.datasource.username=root
   spring.datasource.password=your_password
   server.port=8081
   ```

3. **Run the backend:**
   ```bash
   cd backend
   mvn spring-boot:run
   ```

4. **Open the frontend** — open `index.html` in a browser (or serve via Live Server).

### Default Admin Credentials
| Field | Value |
|-------|-------|
| Email | `admin@smarttour.lk` |
| Password | `admin123` |

---

## 🔌 API Reference

| Module | Base Path | Key Endpoints |
|--------|-----------|---------------|
| Customer Auth | `/api/customers` | `POST /register`, `POST /login`, `PUT /{id}` |
| Bookings | `/api/bookings` | `POST /`, `GET /email/{email}`, `PATCH /{id}/cancel` |
| Tour Packages | `/api/packages` | `GET /`, `GET /search`, `POST /`, `PUT /{id}` |
| Tour Guides | `/api/guides` | `GET /available`, `GET /search`, `PATCH /{id}/toggle-availability` |
| Guide Auth | `/api/guide-auth` | `POST /login`, `GET /bookings/{guideId}`, `PATCH /bookings/{id}/accept` |
| Payments | `/api/payments` | `GET /booking/{id}`, `PATCH /{id}/complete`, `PATCH /{id}/refund` |
| Reviews | `/api/reviews` | `POST /`, `GET /approved`, `GET /guide/{id}`, `PATCH /{id}/approve` |
| Complaints | `/api/complaints` | `POST /`, `GET /customer/{email}`, `PATCH /{id}/respond` |
| Admin Auth | `/api/admin-auth` | `POST /login`, `GET /customers`, `DELETE /customers/{id}` |
| Admin Dashboard | `/api/admin` | `GET /stats`, `GET /guide-orders` |
| PDF | `/api/pdf` | `GET /booking/{id}`, `GET /payment/{id}` |
| Chatbot | `/api/chatbot` | `POST /` |
| File Upload | `/api/upload` | `POST /` |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Spring Boot 3.2.3, Java 17 |
| ORM | Spring Data JPA / Hibernate |
| Database | MySQL 8 |
| PDF Generation | iText 8.0.3 |
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Build Tool | Maven |
| Security | SHA-256 password hashing |
