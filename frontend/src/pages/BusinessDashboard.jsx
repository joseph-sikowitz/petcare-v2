/*
  Author: Thai Ken Yong
  November 2026

  Business Dashboard - Business after login landing page
*/

import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router";
import { useUser } from "../context/UserContext.jsx";
import "./BusinessDashboard.css";

function BusinessDashboard() {
  const user = useUser();

  // Ken Yong: Store dashboard data and track loading or API errors.
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Ken Yong: Fetch all appointments and services to calculate dashboard statistics.
  useEffect(() => {
    if (!user || user.owner !== true) {
      return;
    }

    const controller = new AbortController();

    async function loadDashboardData() {
      try {
        setLoading(true);
        setError("");

        const [appointmentsResponse, servicesResponse] = await Promise.all([
          fetch("/api/business/appointments?allDates=true", {
            signal: controller.signal,
          }),
          fetch("/api/business/services", {
            signal: controller.signal,
          }),
        ]);

        if (!appointmentsResponse.ok || !servicesResponse.ok) {
          throw new Error("Failed to load dashboard data.");
        }

        const [appointmentsData, servicesData] = await Promise.all([
          appointmentsResponse.json(),
          servicesResponse.json(),
        ]);

        if (!Array.isArray(appointmentsData) || !Array.isArray(servicesData)) {
          throw new Error("Unexpected dashboard data response.");
        }

        if (!controller.signal.aborted) {
          setAppointments(appointmentsData);
          setServices(servicesData);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDashboardData();

    return () => controller.abort();
  }, [user]);

  // Ken Yong: Use local calendar boundaries so "Today" matches the user's date.
  const now = new Date();

  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );

  const startOfTomorrow = new Date(startOfToday);
  startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);

  const endOfNextSevenDays = new Date(startOfToday);
  endOfNextSevenDays.setDate(endOfNextSevenDays.getDate() + 7);

  // Ken Yong: Calculate summary counts from real appointment and service data.
  const todaysAppointments = appointments.filter((appointment) => {
    const appointmentDate = new Date(appointment.startTime);

    return (
      appointmentDate >= startOfToday &&
      appointmentDate < startOfTomorrow &&
      appointment.status === "scheduled"
    );
  });

  const nextSevenDaysAppointments = appointments.filter((appointment) => {
    const appointmentDate = new Date(appointment.startTime);

    return (
      appointmentDate >= startOfToday &&
      appointmentDate < endOfNextSevenDays &&
      appointment.status === "scheduled"
    );
  });

  const completedToday = appointments.filter((appointment) => {
    const appointmentDate = new Date(appointment.startTime);

    return (
      appointmentDate >= startOfToday &&
      appointmentDate < startOfTomorrow &&
      appointment.status === "completed"
    );
  });

  const activeServices = services.filter((service) => service.isActive);

  // Ken Yong: Show only the next three future scheduled appointments.
  const upcomingAppointments = appointments
    .filter(
      (appointment) =>
        appointment.status === "scheduled" &&
        new Date(appointment.startTime) >= now,
    )
    .sort(
      (first, second) =>
        new Date(first.startTime) - new Date(second.startTime),
    )
    .slice(0, 3);

  function formatAppointmentDateTime(startTime) {
    return new Date(startTime).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  if (user === undefined) {
    return <p>Checking authentication...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.owner !== true) {
    return <Navigate to="/" replace />;
  }

  return (
    <section className="business-dashboard">
      <header className="dashboard-header">
        <h1>Business Dashboard</h1>
        <p>
          View your business activity, upcoming appointments, and services.
        </p>
      </header>

      {/* Ken Yong: Summary cards navigate to the relevant filtered management page. */}
      <section
        className="dashboard-overview"
        aria-labelledby="dashboard-overview-title"
      >
        <h2 id="dashboard-overview-title">Business Overview</h2>

        {loading ? (
          <p role="status">Loading dashboard...</p>
        ) : error ? (
          <p className="dashboard-error" role="alert">
            {error}
          </p>
        ) : (
          <div className="dashboard-stats">
            <Link
              to="/business/appointments?view=today"
              className="dashboard-stat-card"
            >
              <span className="dashboard-stat-label">
                Today&apos;s Appointments
              </span>

              <strong className="dashboard-stat-number">
                {todaysAppointments.length}
              </strong>

              <span className="dashboard-stat-description">
                Scheduled for today
              </span>
            </Link>

            <Link
              to="/business/appointments?view=next7"
              className="dashboard-stat-card"
            >
              <span className="dashboard-stat-label">
                Next 7 Days
              </span>

              <strong className="dashboard-stat-number">
                {nextSevenDaysAppointments.length}
              </strong>

              <span className="dashboard-stat-description">
                Scheduled appointments
              </span>
            </Link>

            <Link
              to="/business/appointments?view=completedToday"
              className="dashboard-stat-card"
            >
              <span className="dashboard-stat-label">
                Completed Today
              </span>

              <strong className="dashboard-stat-number">
                {completedToday.length}
              </strong>

              <span className="dashboard-stat-description">
                Completed appointments dated today
              </span>
            </Link>

            <Link
              to="/business/services?status=active"
              className="dashboard-stat-card"
            >
              <span className="dashboard-stat-label">
                Active Services
              </span>

              <strong className="dashboard-stat-number">
                {activeServices.length}
              </strong>

              <span className="dashboard-stat-description">
                Currently available services
              </span>
            </Link>
          </div>
        )}
      </section>

      <section
        className="dashboard-management"
        aria-labelledby="dashboard-management-title"
      >
        <h2 id="dashboard-management-title">Quick Access</h2>

        <div className="dashboard-actions">
          <Link
            to="/business/appointments"
            className="dashboard-action-card"
          >
            <span className="dashboard-action-title">
              Manage Appointments
            </span>

            <span className="dashboard-action-description">
              Create, search, edit, and manage customer appointments.
            </span>

            <span className="dashboard-action-link">
              Go to Appointments →
            </span>
          </Link>

          <Link
            to="/business/services"
            className="dashboard-action-card"
          >
            <span className="dashboard-action-title">
              Manage Services
            </span>

            <span className="dashboard-action-description">
              Add, update, search, and manage your business services.
            </span>

            <span className="dashboard-action-link">
              Go to Services →
            </span>
          </Link>
        </div>
      </section>

      <section
        className="dashboard-upcoming"
        aria-labelledby="dashboard-upcoming-title"
      >
        <div className="dashboard-section-header">
          <div>
            <h2 id="dashboard-upcoming-title">
              Upcoming Appointments
            </h2>

            <p>Your next three scheduled appointments.</p>
          </div>

          <Link
            to="/business/appointments?view=all"
            className="dashboard-view-all"
          >
            View all appointments →
          </Link>
        </div>

        {loading ? (
          <p role="status">Loading upcoming appointments...</p>
        ) : error ? (
          <p className="dashboard-error" role="alert">
            Unable to display upcoming appointments.
          </p>
        ) : upcomingAppointments.length === 0 ? (
          <p className="dashboard-empty">
            No upcoming appointments scheduled.
          </p>
        ) : (
          <div className="dashboard-upcoming-list">
            {upcomingAppointments.map((appointment) => (
              <Link
                key={appointment._id}
                to={`/business/appointments?view=all&appointmentId=${encodeURIComponent(appointment._id)}`}
                className="dashboard-appointment-card"
                aria-label={`Edit appointment for ${
                  appointment.customerName || "Unknown customer"
                } on ${formatAppointmentDateTime(appointment.startTime)}`}
              >
                <div className="dashboard-appointment-main">
                  <strong>
                    {appointment.customerName || "Unknown customer"}
                  </strong>

                  <span>
                    {formatAppointmentDateTime(appointment.startTime)}
                  </span>
                </div>

                <div className="dashboard-appointment-details">
                  <span>
                    <strong>Pet:</strong>{" "}
                    {appointment.petName || "Unknown pet"}
                  </span>

                  <span>
                    <strong>Service:</strong>{" "}
                    {appointment.serviceName || "Unknown service"}
                  </span>
                </div>

                <span className="dashboard-appointment-action">
                  Edit Appointment →
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

BusinessDashboard.propTypes = {};

export default BusinessDashboard;
