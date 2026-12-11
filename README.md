# PetCare

PetCare is a full-stack pet care business management web application that helps business owners manage their services and customer appointments while allowing clients to manage their accounts and pet profiles.

## Authors

- [Joseph Sikowitz](https://joseph-sikowitz.github.io/homepage/)
- [Thai Ken Yong](https://yongt22.github.io/P1-MyHomepage/)

## Course

**CS5610 Web Development**  
Northeastern University

**Class Link:**  
https://johnguerra.co/classes/webDevelopment_online_fall_2026/

## Public Deployment

**Hosting Platform:** Render  
**Live Application:** [PetCare](https://petcare-g4f7.onrender.com/)

## Versioning

This is version 2 of the PetCare application. The code for the original version can be seen in the project-3 branch of this repo.

## Design, Accessibility, & Usability

### Design

The PetCare design document describes the project, assumptions and constraints, user personas, user stories, technologies and design mockups.

**Design Document:**  
[PetCare Design Document (PDF)](frontend/public/Final-Project-PetCare-Design-Document-Yong-Sikowitz.pdf)

### Accessibility

Each page of the PetCare application was tested for accessibility using Axe and Lighthouse extensions for Google Chrome. Below are some sample tests.

**Accessibility Testing:**

![User Profile - Axe](frontend/public/users-axe-results.png)
*Axe result for User Profile page (Joe)*

![User Profile - Lighthouse](frontend/public/users-lighthouse-results.png)
*Lighthouse result for User Profile page (Joe)*

### Usability

Two usability studies were conducted between the original version of the PetCare application and this one. The results of those studies led to the following usability changes. The full studies are not in this repo for privacy reasons but were submitted as part of CS 5610.

1. Appointments were made more transparent to regular users. In version 1 of the application, users had no ability to see the appointments that businesses had booked for them. Using a React component, user appointments were added to the user dashboard. (Joe)
2. The distinction between regular users and business users was made more clear. This was accomplished by adding a user type to the user registration form and removing the option to change between the two types from the user edit panel. When the owner type is selected in the user registration form, another field appears that allows the user to add the name of their business. (Joe)
3. The species list in the pet add and edit forms was changed to a controlled list. The free text box for the species field confused users so it was turned into a drop down list with common pet species and an option for "other." (Joe)
4. In the pet add and edit forms, if a user did not enter a birthday, the system would default to the current date. Users found this confusing, so this was updated to display "none provided" if no birthday was entered. (Joe)

## Demo and Presentation Video

**PetCare Demo Video:** [Watch Demo Video](https://youtu.be/GUTy0VvjnIA)  
**PetCare Presentation Video:** [Watch Presentation Video](https://youtu.be/qswl08NvcC8)

## Presentation Slides

**Presentation Slides:** [View PetCare Presentation Slides](https://docs.google.com/presentation/d/1JJGz8EOYFUfjsnPHrAnJGrLH01ejaMYFDkn7NpUibws/edit?usp=sharing)

## Project Objective

The objective of PetCare is to build a full-stack web application using React with Hooks, HTML5, CSS3, JavaScript ES6+, Node.js, Express and MongoDB.

The project demonstrates client-side rendering, REST API development, authentication with Passport and MongoDB CRUD operations using the native Node.js driver.

The application supports business owners and clients. Owners manage business services and customer appointments; clients manage their accounts and pet profiles.

## Features

### Business Owner Features (Thai Ken Yong)

- Access a business dashboard with links to service and appointment management.
- Create, view, edit and delete business services.
- Maintain service names, descriptions, prices, durations and active status.
- Search and view services.
- Create, view, edit and delete customer appointments.
- View and filter appointments by date and status.
- Manage appointment information including customer, pet, service, date, time, status and notes.
- Navigate between the business dashboard and personal profile with role-aware navigation.

### Client Features (Joseph Sikowitz)

- Register and log in to a user account.
- User authentication.
- View and edit account information.
- Delete a user account.
- Access a user dashboard/profile.
- View available business services.
- Maintain pet profiles, including searching for, adding, editing and deleting a pet profile, as described in the design document.
- View a regular user's appointments in their dashboard.

## Accessing and Using the Client Interface (Joseph Sikowitz)

1. Open the application and register a client account or log in to an existing account (see sample credentials below for an existing client).
2. After login, the client is directed to `/user/dashboard`.
3. Use the dashboard to view or update account information.
4. From the dashboard, below the Profile, manage pets:
  1. Add a pet using the "+ Add Pet" button.
  2. Search through existing pets by name using the search bar.
  3. Edit or delete pets using the buttons in each row in the pet table.
5. Delete a user using the "Delete" button in the Profile or log out using the "Logout" button in the navbar.
6. Use **Services** to browse available services.

**Sample client credentials (Demo Account):**
- Username: **testuser**
- Password: **testuser**

Use these credentials to simulate a client's access to their account to add and manage pets and their profile.

## Accessing and Using the Business Owner Interface (Thai Ken Yong)

1. Open the application and log in using a business owner account.
2. After login, the owner is directed to the Business Dashboard at `/business/dashboard`.
3. Choose **Manage Services** to create, view, update or delete services.
4. Choose **Manage Appointments** to create, view, update, delete or filter appointments.
5. Use **Profile** in the navigation bar to access the owner's account information. Use **Dashboard** to return to the business landing page.

**Sample Business Owner Credentials (Demo Account):**

- **Username:** `ken`
- **Password:** `ken`

Use these credentials to log in as a business owner and test the Business Dashboard, Manage Services and Manage Appointments features.

## Technologies Used

| Technology | Purpose |
| --- | --- |
| HTML5 | Semantic page structure and forms |
| CSS3 | Page styling and responsive layouts |
| JavaScript ES6+ | Frontend interactions and API requests |
| React with Hooks | Reusable frontend components and state management |
| React Router | Client-side navigation |
| Node.js | Server-side JavaScript runtime |
| Express | REST API endpoints and routing |
| MongoDB | Stores application data |
| MongoDB Native Node.js Driver | Connects the backend to MongoDB and performs CRUD operations |
| Passport | Authentication and session-based access |
| dotenv | Environment configuration |
| ESLint | JavaScript code quality checks |
| Prettier | Consistent code formatting |
| Git & GitHub | Version control and team collaboration |
| Mockaroo | Sample data generation for testing |
| Render | Deployment platform for production |

## Database

PetCare uses MongoDB for its application data. The design document identifies the following data types:

- **Users:** User account and business owner information (over 1,000 records).
- **Pets:** Client pet profile information (over 1,000 records).
- **Services:** Service descriptions, prices, durations, and active status.
- **Appointments:** Customer and pet bookings, selected services, dates, times, and statuses.

**Exact collection names and database configuration:**

- **Database name:** `petcare`
- **Collection names:** `users`, `pets`, `services`, `appointments`
- **Database system:** MongoDB
- **Database driver:** Native MongoDB Node.js Driver (without Mongoose)
- **Connection configuration:** Defined in the backend database connection code.

## Limitations

The design document identifies these items as outside the approved scope:

- Online payment processing and billing.
- Automated appointment reminders and messaging.
- Veterinary diagnosis and medical record management.

## Screenshots

### Home Page

![Home Page](frontend/public/HomePage.png)

### Business Owner Interface (Thai Ken Yong)

#### Business Dashboard

![Business Dashboard](frontend/public/BusinessDashboard.png)

#### Service Management

![Service Management](frontend/public/ServiceManagement.png)

#### Appointment Management

![Appointment Management](frontend/public/AppointmentManagement.png)

#### Add New Service

![Add New Service](frontend/public/AddService.png)

#### Appointment Management

![Appointment Management](frontend/public/AppointmentManagement.png)

#### New Appointment

![New Appointment](frontend/public/NewAppointment.png)

#### Browse Services

![Browse Services](frontend/public/BrowseService.png)

### Client Interface (Joseph Sikowitz)

#### User Login
![User Login](frontend/public/user-login-p4.png)

#### User Registration
![User Registration](frontend/public/user-registration-p4.png)

#### User Data
![User Data](frontend/public/user-data-p4.png)

#### User Pets
![User Pets](frontend/public/user-pets-p4.png)

#### User Appointments
![User Appointments](frontend/public/user-appointments-p4.png)

#### User Edit Account
![User Edit Account](frontend/public/user-edit-account-p4.png)

#### Pet Add
![Pet Add](frontend/public/user-add-pet-p4.png)

#### Pet Edit
![Pet Edit](frontend/public/user-edit-pet-p4.png)

## Installation and Setup

### Prerequisites

- Node.js and npm.
- Access to a MongoDB database.
- Git (for cloning the repository).

### 1. Clone the Repository

```bash
git clone https://github.com/joseph-sikowitz/petcare.git
```

### 2. Enter the Project Directory

```bash
cd petcare
```

### 3. Install Dependencies

The project has separate backend and frontend dependency configurations.

```bash
npm install
cd frontend
npm install
cd ..
```

### 4. Configure Environment Variables

Create the environment file(s) required by the backend. Do not commit secrets or credentials to Git.

```text
MONGODB_URI="your-database-connection-string-here"
MONGODB_NAME="petcare"
MONGODB_COLLECTION_USERS="users"
MONGODB_COLLECTION_PETS="pets"
MONGODB_COLLECTION_APPOINTMENTS="appointments"
MONGODB_COLLECTION_SERVICES="services"
SESSION_SECRET="your-session-secret-here"
```

### 5. Start the Application

**Backend start command:**

```bash
node backend.js
```

**Frontend development command:**

```bash
cd frontend
npm run dev
```

**Backend URL/port:** `http://127.0.0.1:3000`
**Frontend development URL:** `http://127.0.0.1:5173`

### 6. Build for Production

```bash
cd frontend
npm run build
```

**Production deployment/build configuration:**

- **Hosting platform:** Render
- **Deployment branch:** `main`
- **Frontend:** React with Vite
- **Backend:** Node.js with Express
- **Database:** MongoDB
- **Live application:** [PetCare](https://petcare-g4f7.onrender.com/)
- **Deployment configuration:** Managed by Joseph Sikowitz.

## Generative AI Usage

The following prompts were documented during PetCare development. AI-generated outputs were used as assistance for sample data, visual assets, styling and understanding/debugging frontend behavior.

### Claude — Service Sample Data

> Generate 1,200 realistic sample records for my PetCare application's MongoDB `services` collection. Each record should follow this structure: `name`, `description`, `price`, `durationMinutes`, and `isActive`. Include grooming, bathing, walking, boarding, daycare, and training for different pets. Make names unique, use realistic prices and durations, and aim for around 85% active and 15% inactive services. Save the records in `petcare_services_1200.json`, without `_id`, and verify the count and duplicates.

### ChatGPT — Home Page Image

> Generate a realistic picture of a cute golden retriever and an orange cat sitting next to each other and looking at the camera. I want them to look happy and friendly, with a cozy, light colored background and natural sunlight. The picture should feel warm and welcoming because for me to use as homepage picture for my pet care website. Don't include any text or logos.

### ChatGPT — Consistent CSS Styling

> I want to make sure the my website has a consistent design across all pages. We already have a `global.css` file (as per attached) that defines our main colors, fonts, buttons, form inputs and other shared styles. Please use the existing `global.css` as the reference when styling the pages. I want the website to look clean, simple and professional with consistent spacing, colors and typography. Reuse the existing global styles and CSS variables whenever possible. Avoid adding new colors or styles that don't match the rest of the website.

### ChatGPT — React Hooks

> I understand some about useState and useEffect but I'm still confused about when to use each one. Explain to me how they work using my appointment management page as an example.

### ChatGPT — Fetch and Express

> I already have an Express backend that connects to MongoDB. How do I get data from my backend and display it in React? Walk me through it with example using fetch()? It should be relevant to my appointment management page.

### ChatGPT — Appointment Date Filtering

> I am having an issue with date filtering. When I create an appointment late at night, such as November 3 at 11:30 PM, it doesn't appear when I filter for November 3. Instead, it appears under November 4. I think this is happening because the frontend uses local time while the backend filters appointments using UTC. How can I fix this so appointments always appear under the correct local date?

### ChatGPT — Favicon

> Create dog paw favicon.svg for me. It need to be in .svg extension.

### ChatGPT — README Preparation

> Use the same structure as my Mountain Explorer README to prepare the PetCare README. Include both authors and documented project features, and use placeholders for information that has not been verified. Include the AI prompts used during development.

### ChatGPT — Appointments Sample Data

> Attached are the users collection, the pets collection and the services collection data file. The pets is linked to the user through the pets.user_id, which should match to the users._id. Help me to create 1200 of appointments for the appointments collection. The appointments collection will have the fields: user_id (This user_id can get from pets.user_id), pet_id (This can get from pets._id),  service_id (this can get from services._id), startTime, status (Scheduled, Completed, Cancelled), notes (Optional, but try to put in something that relevant to the appointment or the pet).Use realistic appointment dates between January 1, 2026, and December 31, 2027 and the business hours between 8:00 AM and 6:00 PM. Distribute appointments across different dates, times, customers, pets and services. Include a realistic mixture of appointment statuses such as scheduled, completed and cancelled but only if these match the application's supported status values. Ensure the selected pet belongs to the selected customer. Ensure the selected service exists in the MongoDB services collection. Use the existing customer, pet, and service IDs. Do not invent IDs or create invalid references. Avoid duplicate appointments and overlapping appointments for the same pet. Do not include _id, because MongoDB will generate it automatically. Save the results as a valid JSON file named petcare_appointments_1200.json.

### Claude — Pet Sample Data Update
> I want to assign each pet entry in MOCK_DATA_PETS.json an _id from a random user in MOCK_DATA_USERS.json. Each pet should only have one user id and the field should be called "user_id" in the pet entry. Do not make any changes to the user data nor the ID itself extracted from the users data. Show me a preview of the first 10 entries in the pets file before I tell you to edit all the entries and produce a new file.

### Claude — Express Configuration for Render Deployment
> How do I configure Express so that I can deploy a web service with Render? It is not working as it is currently configured.

## License

This project is licensed under the MIT License.

See the [LICENSE](LICENSE) file for the full license terms.
