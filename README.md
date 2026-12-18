# 🌍 TripFlow

**TripFlow** is a digital platform designed to simplify and improve the way people plan and organize their trips. It provides a centralized environment for managing destinations, itineraries, accommodations, transportation and travel expenses.

The main goal of the project is to create an intuitive and modern application that allows users to organize every aspect of their journeys, from choosing a destination to managing their travel budget.

TripFlow aims to bring together several useful travel-planning tools into a single platform, reducing the need to rely on multiple separate services when organizing a trip.

 Website Language: Italian
---

## ✨ Main Features

TripFlow is designed to provide a variety of features dedicated to travel planning and management.

### 🧭 Trip Management
- Create and organize new trips.
- Add destinations and relevant travel information.
- Set departure and return dates.
- View and manage planned trips.

### 📍 Destinations and Places
- Search and explore travel destinations.
- Display locations on an interactive map.
- Discover nearby attractions and points of interest.
- Save interesting places within a trip.

### 🏨 Accommodations
- Add hotels and other accommodation options.
- Store addresses, prices and useful information.
- Organize accommodations associated with each trip.

### 🗓️ Itinerary Planning
- Create itineraries organized by day.
- Add activities, attractions and places to visit.
- Organize daily travel stops.
- View and manage the daily travel schedule.

### 💰 Budget Management
- Set an overall travel budget.
- Record travel expenses.
- Categorize expenses.
- Monitor the remaining available budget.
- Organize expenses by individual traveler.

### 🚆 Transportation and Routes
- Explore different transportation options.
- Compare car and train journeys.
- Evaluate estimated travel times and costs.
- Organize connections between stations, accommodations and destinations.

### 👥 Shared Trips
- Organize trips with other people.
- Share trip information with other travelers.
- Collaboratively manage itineraries and expenses.

---

## 🛠️ Technologies

TripFlow is being developed using modern web technologies and development tools.

| Technology | Purpose |
|---|---|
| **Go** | Backend development and REST API implementation |
| **HTML5** | Web page structure |
| **CSS3** | Styling and responsive layouts |
| **JavaScript** | Frontend interactivity and functionality |
| **SQLite** | Database management and data storage |
| **Git & GitHub** | Version control and source code management |

### Project Architecture

TripFlow follows a client-server architecture.

The backend, developed in Go, handles application logic, data management and incoming requests through REST APIs.

The frontend, built with HTML, CSS and JavaScript, provides the user interface through which users interact with the platform.

SQLite is planned as the database solution for storing information related to users, trips and itineraries.

In the future, the same REST API will also be reusable by a mobile application developed with Flutter.

---

## 📁 Project Structure

The repository is organized into separate directories for the backend, frontend and database:

```text
TripFlow/
│
├── backend/
│   └── main.go
│
├── frontend/
│   ├── css/
│   │   └── style.css
│   │
│   ├── js/
│   │
│   ├── assets/
│   │
│   └── index.html
│
├── database/
│
├── go.mod
│
└── README.md
```

This structure separates the different application components, making the project easier to maintain, develop and expand.

---

## 🎨 Design and User Interface

TripFlow features a modern, clean and intuitive design inspired by travel and exploration.

The official color palette includes:

| Color | Hex Code | Usage |
|---|---|---|
| Ocean Blue | `#005F73` | Header, navigation and headings |
| Turquoise | `#0A9396` | Icons, links and sections |
| Sunset Orange | `#EE9B00` | Primary action buttons |
| Warm White | `#F8F9FA` | Main background |
| Charcoal Gray | `#212529` | Text and content |

The interface is designed to be responsive, adapting to desktop computers, tablets and smartphones.

---

## 🚀 Development Roadmap

TripFlow is being developed progressively through several stages.

The main development goals are:

1. Build the main web interface.
2. Develop the backend using Go.
3. Implement REST APIs for frontend-backend communication.
4. Integrate the SQLite database.
5. Implement trip and itinerary management.
6. Integrate maps and location information.
7. Develop transportation comparison features.
8. Add user accounts and shared trip functionality.
9. Explore the development of a Flutter mobile application.

---

## ▶️ Getting Started

### Requirements

To run the project locally, you need:

- [Go](https://go.dev/dl/)
- [Visual Studio Code](https://code.visualstudio.com/)
- A modern web browser.

### Clone the Repository

```bash
git clone https://github.com/alessandroalzati-boop/tripflow.git
```

### Navigate to the Project Directory

```bash
cd tripflow
```

### Start the Backend Server

```bash
go run ./backend
```

Once the server has started, the application will be available at:

```text
http://localhost:8080
```

---

## 📌 Project Status

**TripFlow is currently under active development.**

The initial development phase focuses on establishing the project structure and building the main web interface.

Additional features will be implemented progressively, integrating the frontend, backend and database.

The features described in this README represent the project's development goals and may not yet be available in the current version.

---

## 🛠️ Technologies

TripFlow is being developed using modern web technologies and development tools.

| Technology | Purpose | Official Documentation |
|---|---|---|
| **Go** | Backend development and REST API implementation | [Go Documentation](https://go.dev/doc/) |
| **HTML5** | Web page structure | [MDN HTML](https://developer.mozilla.org/en-US/docs/Web/HTML) |
| **CSS3** | Styling and responsive layouts | [MDN CSS](https://developer.mozilla.org/en-US/docs/Web/CSS) |
| **JavaScript** | Frontend interactivity and functionality | [MDN JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript) |
| **SQLite** | Database management and data storage | [SQLite Documentation](https://www.sqlite.org/docs.html) |
| **Git & GitHub** | Version control and source code management | [Git Documentation](https://git-scm.com/doc) · [GitHub Documentation](https://docs.github.com/) |

### Go Standard Library

The Go backend initially uses packages from the official Go Standard Library, without relying on external web frameworks.

| Go Package | Purpose | Documentation |
|---|---|---|
| `fmt` | Formatting and printing messages | [fmt](https://pkg.go.dev/fmt) |
| `log` | Logging messages and errors | [log](https://pkg.go.dev/log) |
| `net/http` | HTTP server and request handling | [net/http](https://pkg.go.dev/net/http) |
| `encoding/json` | JSON encoding and decoding for API communication | [encoding/json](https://pkg.go.dev/encoding/json) |

**Official Go Resources:**

- [Go Official Website](https://go.dev/)
- [Go Standard Library Documentation](https://pkg.go.dev/std)
- [Go Source Code – Official Repository](https://go.dev/src/)
- [Go Source Code – GitHub Repository](https://github.com/golang/go)

### Project Architecture

TripFlow follows a client-server architecture.

The backend, developed in Go, handles application logic, data management and incoming requests through REST APIs.

The frontend, built with HTML, CSS and JavaScript, provides the user interface through which users interact with the platform.

SQLite is planned as the database solution for storing information related to users, trips and itineraries.

In the future, the same REST API will also be reusable by a mobile application developed with Flutter.

## 👨‍💻 Author

**Alessandro Alzati**

TripFlow is a personal development project created to explore and improve skills in backend development, REST API design, database management and modern web application development.

---

*TripFlow – Plan your journey, enjoy the experience.*
