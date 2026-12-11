/*
  Author: Joseph Sikowitz
  November 2026

  User dashboard
*/

import "./UserDashboard.css";

import { useUser } from "../context/UserContext.jsx";

import UserProfileData from "../components/UserProfileData.jsx";
import PetTable from "../components/PetTable.jsx";
import UserAppointments from "../components/UserAppointments.jsx";

export default function UserDashboard() {
  const user = useUser();

  return (
    <main className="petcare-page">
      <div className="dashboard-page">
        <h1>User Profile</h1>
        <nav className="profile-nav">
          <a href="#user-data">Data</a>
          <a href="#user-pets">Pets</a>
          <a href="#user-appointments">Appointments</a>
        </nav>
        <div id="user-data">
          {user ? <UserProfileData /> : <p>Not logged in</p>}
        </div>
        <div id="user-pets">{user ? <PetTable /> : null}</div>
        <div id="user-appointments">{user ? <UserAppointments /> : null}</div>
      </div>
    </main>
  );
}

UserDashboard.propTypes = {};
