# SpendWise – Smart Expense Tracker

SpendWise is a personal expense management web application built using Java and Spring Boot. It helps users manage daily expenses, organize transactions, create custom categories, and monitor monthly budgets through a clean and responsive dashboard.

## Features

- **Dashboard:** View total expenses, monthly spending and recent transactions.
- **Expense Management:** Add, edit and delete expenses.
- **Transaction Management:** Search and filter transactions by category.
- **Category Management:** Create, update and delete custom expense categories.
- **Monthly Budgets:** Set category-wise monthly budgets.
- **Budget Tracking:** Monitor spending, remaining balances and budget progress.
- **Persistent Storage:** Store application data using a file-based H2 database.
- **Responsive UI:** Access the application on desktop and mobile devices.
  
## Application Screenshots

### Dashboard
![SpendWise Dashboard](Screenshot%202026-11-29%20140655.png)

### Transactions
![SpendWise Transactions](Screenshot%202026-11-29%20140721.png)

## Tech Stack

| Technology | Purpose |
|---|---|
| Java 21 | Backend programming |
| Spring Boot | Application framework |
| Spring Data JPA | Database operations |
| Thymeleaf | Server-side templating |
| H2 Database | Data storage |
| HTML5 | Web structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend interactions |
| Maven | Dependency management |

## Project Structure

```text
spendwise/
├── src/
│   └── main/
│       ├── java/com/spendwise/spendwise/
│       │   ├── controller/
│       │   ├── model/
│       │   ├── repository/
│       │   ├── service/
│       │   ├── DataInitializer.java
│       │   └── SpendwiseApplication.java
│       └── resources/
│           ├── static/
│           ├── templates/
│           └── application.properties
├── data/
├── mvnw
├── mvnw.cmd
├── pom.xml
└── README.md
```

## Getting Started

### Prerequisites

- Java Development Kit (JDK) 21
- Git
- Visual Studio Code or another Java IDE

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/Sakshi07-ss/SpendWise.git
```

**2. Navigate to the project directory**

```bash
cd spendwise
```

**3. Run the application on Windows**

```powershell
.\mvnw.cmd spring-boot:run
```


### 4. Open the application

**Live Website:** https://spendwise-4hhv.onrender.com/

**Local Development:** http://localhost:8080


## Database

SpendWise uses a file-based H2 database with persistent storage.

Database configuration:

```properties
spring.datasource.url=jdbc:h2:file:./data/spendwise
spring.datasource.username=sa
spring.datasource.password=
spring.jpa.hibernate.ddl-auto=update
```

## Future Enhancements

- Overall monthly spending limit
- Expense analytics and visual reports
- Export transactions to CSV or PDF
- Cloud deployment
- User authentication and personal accounts

## Author

**Sakshi Kumari**

---

*SpendWise – Track Smart. Spend Better.*
