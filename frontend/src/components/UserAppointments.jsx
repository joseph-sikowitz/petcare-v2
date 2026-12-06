/*
  Author: Joseph Sikowitz
  November 2026

  UserAppointments component
*/

import { useState, useEffect } from "react";

import { useUser } from "../context/UserContext.jsx";
import AppointmentSearch from "./AppointmentSearch.jsx";

import "./UserAppointments.css";

export default function UserAppointments() {
  const user = useUser();
  const [appointments, setAppointments] = useState([]);
  const [appointmentSearch, setAppointmentSearch] = useState("");
  const APPOINTMENTS_API = "/api/business/appointments/customers";

  useEffect(() => {
    if (!user?._id) return;

    const fetchAppointments = async () => {
      try {
        const res = await fetch(`${APPOINTMENTS_API}/${user._id}`);
        if (!res.ok) throw new Error("Bad response");
        const data = await res.json();
        setAppointments(data);
      } catch (error) {
        console.error("Failed to fetch appointments: ", error);
      }
    };

    fetchAppointments();
  }, [user?._id]);

  const visibleAppointments = appointments.filter((p) =>
    p.pet?.name?.toLowerCase().includes(appointmentSearch?.toLowerCase()),
  );

  function getStatusHTML(status) {
    return (<td className={`appt-status appt-status-${status}`}>{status}</td>)
  }

  return (
    <div className="appt-table-card">
      <h2>Appointments</h2>
      <div className="appt-table-heading">
        <AppointmentSearch appointmentSearch={appointmentSearch} setAppointmentSearch={setAppointmentSearch} />
      </div>
      <div className="appt-table-wrapper">
        <table className="appt-table">
          <thead>
            <tr>
              <th>Pet Name</th>
              <th>Service</th>
              <th>Time</th>
              <th>Status</th>
              <th>Notes</th>
            </tr>
          </thead>

          <tbody>
            {appointments.length === 0 ? (
              <tr>
                <td colSpan="5" className="appt-empty">
                  No appointments found for your account.
                </td>
              </tr>
            ) : (
              visibleAppointments.map((appt) => (
                <tr key={appt._id} className="petcare-card">
                  <td>{appt.pet.name}</td>
                  <td>{appt.service.name}</td>
                  <td>
                    {appt.startTime
                      ? new Date(appt.startTime).toLocaleDateString(undefined, {
                          timeZone: "UTC",
                        })
                      : "Unknown"}
                    <br />
                    {appt.startTime
                      ? new Date(appt.startTime).toLocaleTimeString(undefined, {
                          timeZone: "UTC",
                        })
                      : "Unknown"}
                  </td>
                  { getStatusHTML(appt.status) }
                  <td>{appt.notes}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

UserAppointments.propTypes = {};
