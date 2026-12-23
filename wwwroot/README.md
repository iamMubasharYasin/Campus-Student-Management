
# Campus — Student Management System

A modern, full-stack Student Management System built
with ASP.NET Core Web API, MongoDB, and JavaScript.

## Features

- Create, retrieve, update, and delete student records
- RESTful API architecture
- MongoDB document-based data storage
- Interactive dashboard with student statistics
- Department and semester analytics
- Search, filtering, and pagination
- Responsive design
- Light and dark mode
- Delete confirmation dialog
- Backend input validation
- Interactive API documentation with Scalar

## Technology Stack

| Technology | Purpose |
|---|---|
| C# | Backend programming |
| .NET 10 | Application framework |
| ASP.NET Core Web API | REST API |
| MongoDB | NoSQL database |
| MongoDB.Driver | Database communication |
| Scalar | API documentation and testing |
| HTML5 | Frontend structure |
| CSS3 | UI design |
| JavaScript | API integration |
| Git & GitHub | Version control |

## System Architecture

```mermaid
flowchart TD
    A[Frontend Dashboard] --> B[REST API]
    B --> C[Students Controller]
    C --> D[Student Service]
    D --> E[MongoDB Driver]
    E --> F[(MongoDB Database)]
```

## Project Structure

```text
StudentManagement.API/
├── Controllers/
│   └── StudentsController.cs
├── Models/
│   └── Student.cs
├── Services/
│   └── StudentService.cs
├── Settings/
│   └── MongoDBSettings.cs
├── wwwroot/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── appsettings.json
└── Program.cs
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/students | Create student |
| GET | /api/students | Get all students |
| GET | /api/students/{id} | Retrieve student |
| PUT | /api/students/{id} | Update student |
| DELETE | /api/students/{id} | Delete student |

## Getting Started

### Prerequisites

- .NET 10 SDK
- MongoDB Community Server
- MongoDB Compass (optional)
- Visual Studio or Visual Studio Code

### Database Configuration

Configure the MongoDB section in appsettings.json:

```json
{
  "MongoDB": {
    "ConnectionString": "mongodb://localhost:27017",
    "DatabaseName": "StudentManagementDB",
    "CollectionName": "Students"
  }
}
```

Keep passwords and production credentials outside
the committed configuration files.

### Running the Application

Open a terminal in the API project directory:

```bash
dotnet restore
dotnet build
dotnet run
```

Open the application using the localhost URL displayed
in the terminal.

For interactive API documentation, append `/scalar`
to the application URL in the Development environment.

## Example Student Document

```json
{
  "name": "Example Student",
  "email": "student@example.com",
  "department": "Computer Science",
  "semester": 7,
  "rollNumber": "CS-001"
}
```

## Development Status

- Local application implemented
- Core CRUD endpoints implemented
- Responsive frontend implemented
- Backend input validation implemented
- Full end-to-end testing pending
- Authentication and authorization planned
- MongoDB Atlas integration planned
- Microsoft Azure deployment planned

## Author

**Mubashar Yasin**

Computer Science Student | .NET Developer

University of Kotli AJ&K
