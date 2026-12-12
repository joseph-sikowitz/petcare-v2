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
_Axe result for User Profile page (Joe)_

![User Profile - Lighthouse](frontend/public/users-lighthouse-results.png)
_Lighthouse result for User Profile page (Joe)_

![Business Manage Appointment - Axe](frontend/public/AXE%20Manage%20Appointment.png)
_Axe result for Business Manage Appointment page (Ken)_

![Business Manage Appointment - Lighthouse](frontend/public/LHManageAppointment.png)
_Lighthouse result for Business Manage Appointment page (Ken)_

### Usability

Two usability studies were conducted between the original version of the PetCare application and this one. The results of those studies led to the following usability changes. The full studies are not in this repo for privacy reasons but were submitted as part of CS 5610.

1. Appointments were made more transparent to regular users. In version 1 of the application, users had no ability to see the appointments that businesses had booked for them. Using a React component, user appointments were added to the user dashboard. (Joe)
2. The distinction between regular users and business users was made more clear. This was accomplished by adding a user type to the user registration form and removing the option to change between the two types from the user edit panel. When the owner type is selected in the user registration form, another field appears that allows the user to add the name of their business. (Joe)
3. The species list in the pet add and edit forms was changed to a controlled list. The free text box for the species field confused users so it was turned into a drop down list with common pet species and an option for "other." (Joe)
4. In the pet add and edit forms, if a user did not enter a birthday, the system would default to the current date. Users found this confusing, so this was updated to display "none provided" if no birthday was entered. (Joe)
5. The business dashboard was improved to provide a clearer overview of appointments and services. Business users can now see today's appointments, upcoming appointments for the next seven days, completed appointments and active services. These summaries also link to the relevant management pages allowing users to access the information more easily. (Ken)
6. The Manage Services page was improved by adding search, status filtering and sorting options. Business users can search for services by name, filter between active and inactive services and sort services by name or price. Autocomplete suggestions were also added to help users find services more efficiently. (Ken)
7. The Manage Appointments page was improved by adding search and filtering options. Business users can search for appointments by customer or pet name, filter appointments by date and status and reset the filters when needed. Autocomplete suggestions were also added to make searching easier. (Ken)
8. The accessibility of the service and appointment edit forms was improved. The edit forms now open in modal dialogs with better keyboard focus management. Users can navigate the forms using the keyboard, close them using the Escape key and return to the previous Edit button after closing the modal. (Ken)
9. The Manage Services and Manage Appointments pages were improved for mobile devices. The forms, search filters and management lists now adjust to smaller screens, making it easier for business users to manage services and appointments on mobile devices. (Ken)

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
5. Add a pet using the "+ Add Pet" button.
6. Search through existing pets by name using the search bar.
7. Edit or delete pets using the buttons in each row in the pet table.
8. Delete a user using the "Delete" button in the Profile or log out using the "Logout" button in the navbar.
9. Use **Services** to browse available services.

**Sample client credentials (Demo Account):**

- Username: **testuser**
- Password: **testuser**

Use these credentials to simulate a client's access to their account to add and manage pets and their profile.

## Accessing and Using the Business Owner Interface (Thai Ken Yong)

1. Open the application and log in using a business owner account.
2. After login, the owner is directed to the Business Dashboard at `/business/dashboard`. The dashboard provides an overview of today's appointments, upcoming appointments for the next seven days, completed appointments and active services. Click any summary card to view the corresponding records.
3. Choose **Manage Services** to create, view, edit or delete services. Use the search bar to find services by name, filter by active or inactive status and sort by name or price. Click Reset Filters to restore the default view.
4. Choose **Manage Appointments** to create, view, edit, cancel or delete appointments. Search by customer or pet name, filter by date or status and use All Dates to view appointments across all dates. Click Reset Filters to restore the default view.
5. Use **Profile** in the navigation bar to access the owner's account information. Use **Dashboard** to return to the business landing page.

**Sample Business Owner Credentials (Demo Account):**

- **Username:** `ken`
- **Password:** `ken`

Use these credentials to log in as a business owner and test the Business Dashboard, Manage Services and Manage Appointments features.

## Technologies Used

| Technology                    | Purpose                                                      |
| ----------------------------- | ------------------------------------------------------------ |
| HTML5                         | Semantic page structure and forms                            |
| CSS3                          | Page styling and responsive layouts                          |
| JavaScript ES6+               | Frontend interactions and API requests                       |
| React with Hooks              | Reusable frontend components and state management            |
| React Router                  | Client-side navigation                                       |
| Node.js                       | Server-side JavaScript runtime                               |
| Express                       | REST API endpoints and routing                               |
| MongoDB                       | Stores application data                                      |
| MongoDB Native Node.js Driver | Connects the backend to MongoDB and performs CRUD operations |
| Passport                      | Authentication and session-based access                      |
| dotenv                        | Environment configuration                                    |
| ESLint                        | JavaScript code quality checks                               |
| Prettier                      | Consistent code formatting                                   |
| Git & GitHub                  | Version control and team collaboration                       |
| Mockaroo                      | Sample data generation for testing                           |
| Render                        | Deployment platform for production                           |

## Color Palette and Typography

PetCare uses a consistent color palette and typography system defined in `frontend/src/styles/global.css`. The design focuses on creating a friendly, welcoming and professional appearance suitable for a pet care application.

### Color Palette

| Color         | Hex Code  | Purpose                                    |
| ------------- | --------- | ------------------------------------------ |
| Primary Blue  | `#347BA1` | Primary buttons, links and interactions    |
| Dark Blue     | `#23546F` | Headings and button hover states           |
| Light Blue    | `#E7F3FA` | Secondary buttons and highlights           |
| Coral         | `#F19A78` | Accent color and keyboard focus indicators |
| Warm Cream    | `#FFF6EF` | Main page background                       |
| White         | `#FFFFFF` | Cards, forms and content backgrounds       |
| Dark Slate    | `#263747` | Main text                                  |
| Muted Gray    | `#64748B` | Secondary text                             |
| Success Green | `#287D60` | Success and approval-related states        |
| Danger Red    | `#C53D46` | Delete, error and cancellation states      |

The blue and cream colors establish PetCare's visual identity while coral adds warmth to the interface. Green and red are used as semantic colors to distinguish successful or approved actions from destructive actions and errors.

Colors are defined using CSS variables in `global.css` to promote consistency across the application and simplify future styling updates.

### Typography

PetCare uses two Google Fonts based on the font pairing recommendation from [Fontpair](https://fontpair.co/pairings/gloock-inter):

- **Gloock:** A serif font used for major headings (`h1`, `h2` and `h3`) to create a distinctive and welcoming appearance.
- **Inter:** A sans-serif font used for body text, buttons, labels and form fields to improve readability.

This font pairing creates a clear visual hierarchy while maintaining a consistent appearance across desktop and mobile devices.

### Consistent Interface Styling

PetCare uses shared CSS variables for colors, border radii and card shadows. Primary buttons use blue, secondary buttons use light blue and error messages use red styling. Form inputs and cards follow consistent styling conventions throughout the application.

The application also uses coral-colored keyboard focus indicators to improve visibility when navigating with a keyboard.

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

#### Appointment Management

![Appointment Management](frontend/public/AppointmentManagement.png)

#### Add New Appointment

![New Appointment](frontend/public/NewAppointment.png)

#### Edit Appointment

![Edit Appointment](frontend/public/BusinessEditAppointment.png)

#### Service Management

![Service Management](frontend/public/ServiceManagement.png)

#### Add New Service

![Add New Service](frontend/public/AddService.png)

#### Edit Service

![Edit Service](frontend/public/BusinessEditService.png)

#### Customer Browse Services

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

### ChatGPT 6 — Debugging React State and Data Sync

> In my Business Dashboard displays appointment statistics, including today's appointments, upcoming appointments for the next seven days and completed appointments. The Manage Appointments page also allows business owners to update appointment statuses. I want to understand how React state, API requests and MongoDB data interact when an appointment is updated. What could cause the dashboard statistics to become inconsistent with the appointment records? How should I systematically investigate whether the issue comes from React state, API responses, date calculations or database queries? Please explain.

### ChatGPT 6 — React and Mobile Layout

> The Manage Services and Manage Appointments pages have similar functionality but behave differently on mobile devices. When I open the New Service form, the search filters appear above the form while the New Appointment form appears above its filters. Both pages use separate React form components and CSS files. I initially thought this was caused by responsive CSS but I am not sure whether the actual issue is related to JSX rendering order, CSS Grid or Flexbox. How can I determine which part of the application controls the visual order of these elements?

### ChatGPT 6 — Keyboard Accessibility in React Modal Dialogs

> I noticed in my Manage Appointment modal that keyboard navigation could be confusing because focus did not always move to the modal when it opened or return to the correct button when it closed. I understand that React's useRef and useEffect hooks can help manage focus, help to understand how focus management works. How should I investigate keyboard accessibility issues involving Tab, Shift+Tab and Escape?

## License

This project is licensed under the MIT License.

See the [LICENSE](LICENSE) file for the full license terms.
