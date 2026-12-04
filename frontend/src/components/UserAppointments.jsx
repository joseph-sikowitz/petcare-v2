/*
  Author: Joseph Sikowitz
  November 2026

  UserAppointments component
*/

import { useState, useEffect } from "react";

import { useUser } from "../context/UserContext.jsx";

export default function UserAppointments() {
  const user = useUser();
  const [appointments, setAppointments] = useState([]);
  const APPOINTMENTS_API = "/api/business/appointments/customers";

  useEffect(() => {
      if (!user?._id) return;

      const fetchAppointments = async () => {
        try {
          const res = await fetch(`${APPOINTMENTS_API}/${user._id}`);
          if (!res.ok) throw new Error("Bad response");
          const data = await res.json();
          console.log(data);
          setAppointments(data);
        } catch (error) {
          console.error("Failed to fetch appointments: ", error);
        }
      }

      fetchAppointments();
  }, [user?._id]); 

  return (
    <>
    <h2>Appointments</h2>
    <div>{appointments.length > 0 ? appointments[0].pet_name : "No appointments found"}</div>
    </>
  );
}