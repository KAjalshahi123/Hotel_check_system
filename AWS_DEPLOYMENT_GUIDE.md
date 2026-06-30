# 🚀 AWS EC2 Deployment Guide — Hotel Management System

Yeh guide tujhe step-by-step AWS EC2 pe deploy karna sikhayegi.
Free Tier use karenge — koi cost nahi lagegi (12 months free, t2.micro).

---

## 📋 Overview — Kya Karenge

```
1. AWS account banayenge (agar nahi hai)
2. EC2 instance launch karenge (Ubuntu, t2.micro - FREE)
3. EC2 pe Java 17, Maven, MySQL, Node.js, Nginx install karenge
4. Apna code EC2 pe upload karenge (GitHub use karke)
5. Backend ko JAR banakar background me run karenge
6. Frontend ko build karke Nginx se serve karenge
7. Security Group me ports open karenge
8. Browser me access karenge!
```

---

## STEP 1: AWS Account + EC2 Instance Launch

1. [aws.amazon.com](https://aws.amazon.com) pe jao → **Create an AWS Account**
2. Login ho jane ke baad → Search bar me **EC2** type karo → Open karo
3. **Launch Instance** button click karo

### Instance Settings:
```
Name: hotel-management-server

AMI (OS): Ubuntu Server 22.04 LTS (Free tier eligible)

Instance Type: t2.micro (Free tier eligible) ✅

Key Pair: 
  → Create new key pair
  → Name: hotel-key
  → Type: RSA, Format: .pem
  → Download karo aur SAFE jagah save karo (yeh dobara nahi milega!)

Network Settings (IMPORTANT):
  → Allow SSH traffic (port 22) — from "My IP"
  → Allow HTTP traffic (port 80) ✅
  → Allow HTTPS traffic (port 443) ✅

Storage: 8 GB (default) is fine, badha sakti ho 15-20 GB
```

4. **Launch Instance** click karo
5. 1-2 min wait karo → instance "Running" ho jayega
6. Instance pe click karo → **Public IPv4 address** copy karo (e.g. `13.234.56.78`)
   — Yeh address yaad rakho, baar baar use hoga!

---

## STEP 2: Security Group — Custom Ports Open Karo

EC2 instance ke page pe:

1. **Security** tab → Security Group pe click karo
2. **Edit inbound rules** → **Add rule**

```
Rule 1:
  Type: Custom TCP
  Port: 8080
  Source: Anywhere (0.0.0.0/0)
  Description: Spring Boot Backend

Rule 2:
  Type: Custom TCP
  Port: 3306
  Source: My IP (only if accessing MySQL remotely; optional)
```

3. **Save rules**

---

## STEP 3: EC2 Instance se Connect Karo (SSH)

Apne local PC pe (PowerShell/Terminal):

```powershell
# .pem file jahan downloaded hai wahan jao
cd Downloads

# Permission set karo (Windows pe zaroori nahi but Mac/Linux pe karo)
chmod 400 hotel-key.pem

# SSH se connect karo (apna IP daalo)
ssh -i hotel-key.pem ubuntu@13.234.56.78
```

> Windows pe agar `ssh` command na chale, toh **PuTTY** use karo ya naya PowerShell/Windows Terminal try karo (windows 10+ me ssh built-in hota hai)

Pehli baar connect karte waqt "yes" type karke confirm karo.

---

## STEP 4: EC2 pe Required Software Install Karo

EC2 terminal me (SSH se connected hone ke baad) yeh sab commands ek-ek karke run karo:

```bash
# System update
sudo apt update -y && sudo apt upgrade -y

# Java 17 install
sudo apt install openjdk-17-jdk -y
java -version    # verify

# Maven install
sudo apt install maven -y
mvn -version      # verify

# MySQL install
sudo apt install mysql-server -y
sudo systemctl start mysql
sudo systemctl enable mysql

# Node.js install (for frontend build)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install nodejs -y
node -version      # verify

# Nginx install (frontend serve karne ke liye)
sudo apt install nginx -y
sudo systemctl start nginx
sudo systemctl enable nginx

# Git install (code clone karne ke liye)
sudo apt install git -y
```

---

## STEP 5: MySQL Setup

```bash
sudo mysql
```

MySQL shell khulega, yeh commands run karo:

```sql
ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'YourStrongPassword123';
CREATE DATABASE hoteldb;
FLUSH PRIVILEGES;
EXIT;
```

> `YourStrongPassword123` ko apna khud ka strong password se replace karo, yaad rakhna!

---

## STEP 6: Code EC2 pe Lao (GitHub Method — Recommended)

### Local PC pe (pehle GitHub pe push karo):

```bash
cd hotel-management
git init
git add .
git commit -m "Hotel management initial commit"

# GitHub pe naya repo banao (github.com → New Repository → hotel-management)
git remote add origin https://github.com/YOUR_USERNAME/hotel-management.git
git branch -M main
git push -u origin main
```

### EC2 pe (clone karo):

```bash
cd ~
git clone https://github.com/YOUR_USERNAME/hotel-management.git
cd hotel-management
```

---

## STEP 7: Backend Deploy Karo

```bash
cd ~/hotel-management/backend

# Environment variables set karo (apna EC2 IP aur MySQL password daalo)
export DB_URL="jdbc:mysql://localhost:3306/hoteldb?createDatabaseIfNotExist=true"
export DB_USERNAME="root"
export DB_PASSWORD="YourStrongPassword123"
export CORS_ORIGIN="http://13.234.56.78"

# JAR build karo
mvn clean package -DskipTests

# Background me run karo (nohup se terminal band hone pe bhi chalta rahega)
nohup java -jar target/hotel-management-0.0.1-SNAPSHOT.jar > backend.log 2>&1 &

# Check karo ki chal raha hai
curl http://localhost:8080/api/hotel/health
```

Agar `"Hotel Management API is running! 🏨"` response aaye toh backend successfully chal raha hai! ✅

### Permanent banane ke liye (taaki EC2 restart hone pe bhi auto-start ho):

```bash
# Environment variables permanently save karo
echo 'export DB_URL="jdbc:mysql://localhost:3306/hoteldb?createDatabaseIfNotExist=true"' >> ~/.bashrc
echo 'export DB_USERNAME="root"' >> ~/.bashrc
echo 'export DB_PASSWORD="YourStrongPassword123"' >> ~/.bashrc
echo 'export CORS_ORIGIN="http://13.234.56.78"' >> ~/.bashrc
source ~/.bashrc
```

---

## STEP 8: Frontend Build + Nginx Serve

```bash
cd ~/hotel-management/frontend

# package.json me "proxy" line REMOVE karo (production me chahiye nahi)
nano package.json
# "proxy": "http://localhost:8080"   ← yeh line delete karke save karo (Ctrl+X, Y, Enter)

npm install
npm run build
```

Build folder banega `~/hotel-management/frontend/build`

### Nginx Config Karo:

```bash
sudo nano /etc/nginx/sites-available/default
```

File ka content **pura delete karke** yeh paste karo:

```nginx
server {
    listen 80;
    server_name _;

    root /home/ubuntu/hotel-management/frontend/build;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    location /api/ {
        proxy_pass http://localhost:8080/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

Save karo (Ctrl+X, Y, Enter), phir:

```bash
sudo nginx -t              # config test karo, "syntax is ok" aana chahiye
sudo systemctl restart nginx
```

---

## STEP 9: Browser Me Check Karo! 🎉

Browser me jao:

```
http://13.234.56.78
```

(apna actual EC2 Public IP daalo)

Tera Hotel Check-In System live ho jayega! 🏨✨

---

## 🔍 Troubleshooting

**Backend nahi chal raha?**
```bash
cat ~/hotel-management/backend/backend.log     # error dekho
```

**Process kill karke restart karna ho:**
```bash
ps aux | grep java                              # PID dhundo
kill -9 <PID>
cd ~/hotel-management/backend
nohup java -jar target/hotel-management-0.0.1-SNAPSHOT.jar > backend.log 2>&1 &
```

**Nginx error:**
```bash
sudo systemctl status nginx
sudo tail -f /var/log/nginx/error.log
```

**Code update karna ho (naya push kiya GitHub pe):**
```bash
cd ~/hotel-management
git pull origin main

# Backend rebuild
cd backend
mvn clean package -DskipTests
kill -9 $(pgrep -f hotel-management)
nohup java -jar target/hotel-management-0.0.1-SNAPSHOT.jar > backend.log 2>&1 &

# Frontend rebuild
cd ../frontend
npm run build
sudo systemctl restart nginx
```

---

## 💰 Cost Note

- t2.micro Free Tier: **750 hours/month free for 12 months** — basically 24/7 free for a year
- Agar 12 months se zyada use kiya ya free tier khatam, toh ~$8-10/month charge ho sakta hai
- **Resume ke liye demo dikhana ho toh**, baad me instance **Stop** kar dena (Terminate mat karna agar dobara use karna ho), isse billing rukh jati hai

---

## 📝 Resume Me Likhne Layak

> "Deployed full-stack Hotel Check-In/Check-Out System on AWS EC2 with Nginx reverse proxy, MySQL database, and environment-based configuration for production deployment."

Yeh ekdum solid deployment experience hai, interviews me confidently bata sakti ho! 💪
