# 🏨 Hotel Check-In/Check-Out System

> Full-Stack Project | Spring Boot + React.js

---

## 📁 Project Structure

```
hotel-management/
├── backend/                    ← Spring Boot (Java 17)
│   ├── pom.xml
│   └── src/main/java/com/hotel/
│       ├── HotelManagementApplication.java
│       ├── controller/
│       │   └── HotelController.java       ← All REST APIs
│       ├── service/
│       │   ├── HotelService.java          ← Business logic
│       │   └── SmsService.java            ← OTP SMS (simulated)
│       ├── model/
│       │   ├── Guest.java                 ← Guest entity
│       │   └── OtpEntity.java             ← OTP entity
│       ├── repository/
│       │   ├── GuestRepository.java
│       │   └── OtpRepository.java
│       ├── dto/
│       │   ├── CheckInRequest.java
│       │   ├── OtpVerifyRequest.java
│       │   ├── GuestResponse.java
│       │   └── ApiResponse.java
│       ├── config/
│       │   └── GlobalExceptionHandler.java
│       └── util/
│           └── OtpUtil.java               ← OTP + BookingID generator
│
└── frontend/                   ← React.js (Create React App)
    ├── package.json
    ├── public/index.html
    └── src/
        ├── App.jsx                        ← Main app + screen routing
        ├── index.js
        ├── services/
        │   └── api.js                     ← Axios API calls
        ├── components/
        │   ├── CheckInForm.jsx            ← Guest details form
        │   ├── OtpVerify.jsx              ← 6-digit OTP input
        │   ├── BookingDetails.jsx         ← View booking + checkout
        │   ├── PhoneLookup.jsx            ← Find booking by phone
        │   └── StepIndicator.jsx          ← Progress steps UI
        └── styles/
            └── App.css                    ← All styles
```

---

## ✅ Features

| Feature | Description |
|---|---|
| 🛎️ Check-In | Guest fills Name, Phone, Email, Address |
| 📱 OTP | Auto-generated 6-digit OTP sent to mobile (shown in console) |
| 🎫 Booking ID | Unique ID like `HTL-2024-A3K9` generated |
| 🔍 View Booking | Guest can look up details by phone number |
| 🚪 Check-Out | All data permanently deleted — no login possible after |
| 🔒 Privacy | No passwords, no JWT — session-based guest system |

---

## 🚀 How to Run Locally

### Prerequisites
- Java 17+
- Maven 3.6+
- Node.js 18+

Live Demo: http://13.201.73.115

DevOps & Cloud
Docker
AWS EC2
Git
GitHub
Maven

### Step 1: Run Backend (Spring Boot)

```bash
cd hotel-management/backend
mvn spring-boot:run
```

Backend starts at → **http://localhost:8080**

> ℹ️ Uses H2 in-memory database by default. No MySQL setup needed!
> 
> 🔍 View H2 console at: http://localhost:8080/h2-console
> - JDBC URL: `jdbc:h2:mem:hoteldb`
> - Username: `sa` | Password: (empty)

---

### Step 2: Run Frontend (React)

```bash
cd hotel-management/frontend
npm install
npm start
```

Frontend starts at → **http://localhost:3000**

---

### Step 3: Watch OTP in Console

When a guest checks in, the OTP appears in the **Spring Boot terminal** like this:

```
╔══════════════════════════════════════════════╗
║           HOTEL OTP NOTIFICATION             ║
╠══════════════════════════════════════════════╣
║  To: +91 9876543210                          ║
║  Your Booking ID: HTL-2024-A3K9XZ            ║
║  OTP: 847291                                 ║
║  Valid for 5 minutes                         ║
╚══════════════════════════════════════════════╝
```

Copy this OTP → Enter in the browser → Booking confirmed! ✅

---

## 🌐 API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/hotel/checkin` | Register guest, send OTP |
| POST | `/api/hotel/verify-otp` | Verify OTP, activate booking |
| GET | `/api/hotel/booking/{bookingId}` | Get booking by ID |
| GET | `/api/hotel/booking/phone/{phone}` | Get booking by phone |
| POST | `/api/hotel/resend-otp/{phone}` | Resend OTP |
| DELETE | `/api/hotel/checkout/{bookingId}` | Check-out (deletes data) |
| GET | `/api/hotel/health` | Health check |

---

## 🔧 Switch to MySQL (Optional)

In `backend/src/main/resources/application.properties`:

1. Comment out the H2 section
2. Uncomment the MySQL section
3. Set your credentials

---

## 🔮 Future Enhancements

- Real SMS integration (MSG91 / Twilio / Fast2SMS)
- Admin dashboard to view all active guests
- Room number assignment
- Payment integration
- Email confirmation

---

**Built with ❤️ by Kajal Shahi**  
`Spring Boot` · `React.js` · `H2/MySQL` · `REST API`
