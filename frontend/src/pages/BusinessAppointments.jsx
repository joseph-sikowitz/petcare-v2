/*
  Author: Thai Ken Yong
  November 2026

  Business Appointments - Manage Appointments Page
*/

// Improvement 2: Add refs for modal accessibility
import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, useSearchParams } from "react-router";
import { useUser } from "../context/UserContext.jsx";
import BusinessAppointmentForm from "../components/BusinessAppointmentForm.jsx";
import BusinessAppointmentTable from "../components/BusinessAppointmentTable.jsx";
import "./BusinessAppointments.css";

const API_URL = "/api/business/appointments";
const SERVICES_URL = "/api/business/services";

// Improvement 3: Build appointment queries using independent filters.
function buildAppointmentParams(
  date,
  status,
  search,
  allDates,
  dashboardView = "",
) {
  const params = new URLSearchParams();

  if (allDates) {
    params.set("allDates", "true");
  } else if (dashboardView === "next7") {
    // Ken Yong: Match the dashboard's seven local calendar days.
    const start = new Date(`${date}T00:00:00`);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);

    params.set("date", date);
    params.set("startTime", start.toISOString());
    params.set("endTime", end.toISOString());
  } else {
    params.set("date", date);

    const range = getDateRange(date);
    params.set("startTime", range.startTime);
    params.set("endTime", range.endTime);
  }

  if (status) {
    params.set("status", status);
  }

  if (search.trim()) {
    params.set("search", search.trim());
  }

  return params;
}

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Calculate the selected day's boundaries in local time.
function getDateRange(date) {
  const start = new Date(`${date}T00:00:00`);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return {
    startTime: start.toISOString(),
    endTime: end.toISOString(),
  };
}

const emptyForm = {
  user_id: "",
  pet_id: "",
  service_id: "",
  date: getToday(),
  time: "",
  status: "scheduled",
  notes: "",
};

function BusinessAppointments() {
  const user = useUser();
  const [searchParams, setSearchParams] = useSearchParams();

  // Ken Yong: Initialize filters from the dashboard navigation links.
  const dashboardView = searchParams.get("view") || "";
  const requestedAppointmentId = searchParams.get("appointmentId");
  const handledAppointmentId = useRef(null);

  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedDate, setSelectedDate] = useState(getToday());
  // Ken Yong: Initialize appointment filters from dashboard URL parameters.
  const [selectedStatus, setSelectedStatus] = useState(() => {
    if (dashboardView === "today" || dashboardView === "next7") {
      return "scheduled";
    }

    if (dashboardView === "completedToday") {
      return "completed";
    }

    return "";
  });

  const [searchTerm, setSearchTerm] = useState("");
  // Ken Yong: Track the appointment search dropdown for keyboard scrolling.
  const appointmentSuggestionsRef = useRef(null);

  const [allDates, setAllDates] = useState(
    dashboardView === "all" || Boolean(requestedAppointmentId),
  );
  // Improvement 3: Customer and pet autocomplete.
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionError, setSuggestionError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Automatically dismiss success messages after 5 seconds.
  useEffect(() => {
    if (!message) {
      return;
    }

    const timer = setTimeout(() => {
      setMessage("");
    }, 5000);

    return () => clearTimeout(timer);
  }, [message]);

  const [formData, setFormData] = useState({ ...emptyForm });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  // Improvement 2: Modal heading and keyboard focus references
  const [editingCustomerName, setEditingCustomerName] = useState("");
  const modalRef = useRef(null);
  const editButtonRef = useRef(null);

  // Improvement 3: Refresh appointments using the current filters.
  async function fetchAppointments() {
    try {
      setError("");

      const params = buildAppointmentParams(
        selectedDate,
        selectedStatus,
        searchTerm,
        allDates,
        dashboardView,
      );

      const response = await fetch(`${API_URL}?${params}`);

      if (!response.ok) {
        throw new Error("Failed to fetch appointments.");
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Unexpected appointments response.");
      }

      setAppointments(data);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }

  async function fetchServices() {
    try {
      const response = await fetch(SERVICES_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch services.");
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Unexpected services response.");
      }

      setServices(data);
    } catch (err) {
      setError(err.message);
    }
  }

  // Improvement 3: Fetch whenever search, date or status changes.
  useEffect(() => {
    const controller = new AbortController();

    async function loadAppointments() {
      try {
        const params = buildAppointmentParams(
          selectedDate,
          selectedStatus,
          searchTerm,
          allDates,
          dashboardView,
        );

        const response = await fetch(`${API_URL}?${params}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to fetch appointments.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Unexpected appointments response.");
        }

        setAppointments(data);
        setError("");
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

    loadAppointments();

    // Prevent outdated search results from replacing newer results.
    return () => controller.abort();
  }, [selectedDate, selectedStatus, searchTerm, allDates, dashboardView]);

  // Improvement 3: Retrieve autocomplete suggestions after typing pauses.
  useEffect(() => {
    if (!searchTerm.trim()) {
      return;
    }

    const controller = new AbortController();

    const timeout = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          search: searchTerm.trim(),
        });

        const response = await fetch(`${API_URL}/suggestions?${params}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to load suggestions.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid suggestions response.");
        }

        setSuggestions(data);
        setSuggestionError(false);
      } catch {
        if (!controller.signal.aborted) {
          setSuggestions([]);
          setSuggestionError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSuggestionsLoading(false);
        }
      }
    }, 250);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [searchTerm]);

  // Load available services when the page opens.
  useEffect(() => {
    async function loadServices() {
      await fetchServices();
    }

    loadServices();
  }, []);

  // Ken Yong: Close the Edit modal and remove its dashboard deep link.
  // Keep this handler outside useEffect so other functions can reuse it.
  const handleCancel = useCallback(() => {
    if (requestedAppointmentId) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("appointmentId");
      setSearchParams(nextParams, { replace: true });
    }

    setShowForm(false);
    setEditingId(null);
    setEditingCustomerName("");
    setFormData({ ...emptyForm });
  }, [requestedAppointmentId, searchParams, setSearchParams]);

  // Improvement 2: Manage modal keyboard focus and page scrolling
  useEffect(() => {
    if (!showForm || editingId === null) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Improvement 2: Focus the modal heading when it opens.
    if (!modalRef.current?.contains(document.activeElement)) {
      modalRef.current?.querySelector("#edit-appointment-title")?.focus();
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();

        if (!saving) {
          handleCancel();
        }

        return;
      }

      if (event.key !== "Tab" || !modalRef.current) {
        return;
      }

      const focusableElements = Array.from(
        modalRef.current.querySelectorAll(
          "button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href]",
        ),
      ).filter((element) => element.getClientRects().length > 0);

      if (focusableElements.length === 0) {
        event.preventDefault();
        modalRef.current.focus();
        return;
      }

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];

      if (!modalRef.current.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showForm, editingId, saving, handleCancel]);

  // Improvement 2: Return focus to the original Edit button
  useEffect(() => {
    if (!showForm && editButtonRef.current) {
      if (editButtonRef.current.isConnected) {
        editButtonRef.current.focus();
      }
      editButtonRef.current = null;
    }
  }, [showForm]);

  // Improvement 3: Choose an autocomplete suggestion.
  function handleSelectSuggestion(suggestion) {
    setSearchTerm(suggestion.name);
    setSuggestions([]);
    setShowSuggestions(false);
    setActiveSuggestion(-1);
    setSuggestionError(false);
  }

  // Ken Yong: Keep the active customer or pet suggestion visible
  // while navigating the dropdown with the arrow keys.
  useEffect(() => {
    if (!showSuggestions || activeSuggestion < 0) {
      return;
    }

    const activeOption = appointmentSuggestionsRef.current?.querySelector(
      `#appointment-suggestion-${activeSuggestion}`,
    );

    activeOption?.scrollIntoView({
      block: "nearest",
      behavior: "instant",
    });
  }, [activeSuggestion, showSuggestions]);

  // Improvement 3: Support keyboard navigation in autocomplete.
  function handleSearchKeyDown(event) {
    if (event.key === "Escape") {
      setShowSuggestions(false);
      setActiveSuggestion(-1);
      return;
    }

    if (!showSuggestions || suggestions.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setActiveSuggestion((previous) =>
        previous < suggestions.length - 1 ? previous + 1 : 0,
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();

      setActiveSuggestion((previous) =>
        previous > 0 ? previous - 1 : suggestions.length - 1,
      );
    } else if (event.key === "Enter" && activeSuggestion >= 0) {
      event.preventDefault();
      handleSelectSuggestion(suggestions[activeSuggestion]);
    }
  }

  // Improvement 3: Restore the default appointment filters.
  function handleResetFilters() {
    // Ken Yong: Remove dashboard-specific URL filters when resetting.
    setSearchParams({}, { replace: true });
    setSearchTerm("");
    setSelectedDate(getToday());
    setSelectedStatus("");
    setAllDates(false);

    // Improvement 3: Also reset autocomplete.
    setSuggestions([]);
    setShowSuggestions(false);
    setActiveSuggestion(-1);
    setSuggestionsLoading(false);
    setSuggestionError(false);
  }

  function handleAdd() {
    setEditingId(null);
    setFormData({
      ...emptyForm,
      date: selectedDate,
    });
    setShowForm(true);
    setError("");
    setMessage("");
  }

  const handleEdit = useCallback((appointment) => {
    // Improvement 2: Remember the Edit button and original customer name
    editButtonRef.current = document.activeElement;
    setEditingCustomerName(appointment.customerName || "Unknown customer");

    const startTime = new Date(appointment.startTime);
    const year = startTime.getFullYear();
    const month = String(startTime.getMonth() + 1).padStart(2, "0");
    const day = String(startTime.getDate()).padStart(2, "0");
    const hours = String(startTime.getHours()).padStart(2, "0");
    const minutes = String(startTime.getMinutes()).padStart(2, "0");

    setEditingId(appointment._id);
    setFormData({
      user_id: appointment.user_id,
      pet_id: appointment.pet_id,
      service_id: appointment.service_id,
      date: `${year}-${month}-${day}`,
      time: `${hours}:${minutes}`,
      status: appointment.status,
      notes: appointment.notes || "",
    });

    setShowForm(true);
    setError("");
    setMessage("");
  }, []);

  // Ken Yong: Defer opening the existing Edit modal until after the
  // effect, avoiding synchronous React state updates inside useEffect.
  useEffect(() => {
    if (
      !requestedAppointmentId ||
      loading ||
      error ||
      handledAppointmentId.current === requestedAppointmentId
    ) {
      return;
    }

    const selectedAppointment = appointments.find(
      (appointment) => String(appointment._id) === requestedAppointmentId,
    );

    let cancelled = false;

    Promise.resolve().then(() => {
      if (cancelled) {
        return;
      }

      if (selectedAppointment) {
        handledAppointmentId.current = requestedAppointmentId;
        handleEdit(selectedAppointment);
      } else {
        setError("The selected appointment could not be found.");
      }
    });

    return () => {
      cancelled = true;
    };
  }, [requestedAppointmentId, appointments, loading, error, handleEdit]);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      !formData.user_id ||
      !formData.pet_id ||
      !formData.service_id ||
      !formData.date ||
      !formData.time
    ) {
      setError("Please complete all required appointment fields.");
      return;
    }

    const startTime = new Date(
      `${formData.date}T${formData.time}:00`,
    ).toISOString();

    const appointmentData = {
      user_id: formData.user_id,
      pet_id: formData.pet_id,
      service_id: formData.service_id,
      startTime,
      notes: formData.notes.trim(),
    };

    const isEditing = editingId !== null;

    if (isEditing) {
      appointmentData.status = formData.status;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch(
        isEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(appointmentData),
        },
      );

      if (!response.ok) {
        throw new Error(
          isEditing
            ? "Failed to update appointment."
            : "Failed to create appointment.",
        );
      }

      handleCancel();

      const refreshed = await fetchAppointments();

      if (refreshed) {
        setMessage(
          isEditing
            ? "Appointment updated successfully."
            : "Appointment created successfully.",
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleCancelAppointment(appointment) {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) {
      return;
    }

    try {
      setUpdatingId(appointment._id);
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/${appointment._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: appointment.user_id,
          pet_id: appointment.pet_id,
          service_id: appointment.service_id,
          startTime: appointment.startTime,
          status: "cancelled",
          notes: appointment.notes || "",
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to cancel appointment.");
      }

      const refreshed = await fetchAppointments();

      if (refreshed) {
        setMessage("Appointment cancelled successfully.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDelete(appointment) {
    if (
      !window.confirm(
        "Are you sure you want to permanently delete this appointment?",
      )
    ) {
      return;
    }

    try {
      setDeletingId(appointment._id);
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/${appointment._id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete appointment.");
      }

      const refreshed = await fetchAppointments();

      if (refreshed) {
        setMessage("Appointment deleted successfully.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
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

  if (loading) {
    return <p>Loading appointments...</p>;
  }

  return (
    <section className="business-appointments">
      <div className="appointments-header">
        <div>
          <h1>Manage Appointments</h1>
          <p>Create, update, and manage customer appointments.</p>
        </div>

        <button
          className="appointments-btn appointments-btn-primary"
          type="button"
          onClick={handleAdd}
        >
          + New Appointment
        </button>
      </div>

      {/* Improvement 2: Show page errors outside the Edit modal */}
      {error && editingId === null && (
        <p className="appointments-alert appointments-error" role="alert">
          {error}
        </p>
      )}

      {message && (
        <p className="appointments-alert appointments-success" role="status">
          {message}
        </p>
      )}

      {/* Improvement 2: New Appointment remains inline */}
      {showForm && editingId === null && (
        <BusinessAppointmentForm
          key="new"
          editingId={editingId}
          formData={formData}
          customerName=""
          services={services}
          saving={saving}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      )}

      {/* Improvement 2: Accessible Edit Appointment modal */}
      {showForm && editingId !== null && (
        <div className="appointments-modal-backdrop">
          <div
            ref={modalRef}
            className="appointments-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-appointment-title"
            tabIndex={-1}
          >
            <BusinessAppointmentForm
              key={editingId}
              editingId={editingId}
              formData={formData}
              customerName={editingCustomerName}
              services={services}
              saving={saving}
              onChange={handleChange}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
            />

            {/* Improvement 2: Display editing errors inside the modal */}
            {error && (
              <p className="appointments-alert appointments-error" role="alert">
                {error}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Improvement 3: Search appointments with independent filters */}
      {dashboardView === "next7" && (
        <p className="appointments-filter-notice" role="status">
          Showing scheduled appointments for the next 7 calendar days including
          today. Change a filter or select Reset Filters to return to the
          standard view.
        </p>
      )}

      <div className="appointments-filters">
        {/* Improvement 3: Customer and pet autocomplete */}
        <div className="appointments-field appointments-search-field">
          <label htmlFor="appointments-filter-search">
            Search Customer or Pet
          </label>

          <div
            className="appointments-autocomplete"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setShowSuggestions(false);
                setActiveSuggestion(-1);
              }
            }}
          >
            <input
              id="appointments-filter-search"
              type="search"
              placeholder="Enter customer or pet name"
              value={searchTerm}
              maxLength={100}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={showSuggestions && suggestions.length > 0}
              aria-controls="appointments-suggestions"
              aria-activedescendant={
                showSuggestions && activeSuggestion >= 0
                  ? `appointment-suggestion-${activeSuggestion}`
                  : undefined
              }
              onFocus={() => setShowSuggestions(true)}
              onChange={(event) => {
                const value = event.target.value;

                if (dashboardView) {
                  setSearchParams({}, { replace: true });
                }

                setSearchTerm(value);
                setSuggestions([]);
                setShowSuggestions(true);
                setActiveSuggestion(-1);
                setSuggestionsLoading(Boolean(value.trim()));
                setSuggestionError(false);
              }}
              onKeyDown={handleSearchKeyDown}
            />

            {showSuggestions && searchTerm.trim() && (
              <div
                ref={appointmentSuggestionsRef}
                className="appointments-suggestions-panel"
                tabIndex={-1}
              >
                {suggestionsLoading ? (
                  <p className="appointments-suggestions-message">
                    Searching...
                  </p>
                ) : suggestionError ? (
                  <p className="appointments-suggestions-message" role="status">
                    Suggestions unavailable. You can still search by typing.
                  </p>
                ) : suggestions.length > 0 ? (
                  <ul
                    id="appointments-suggestions"
                    className="appointments-suggestions-list"
                    role="listbox"
                    aria-label="Customer and pet suggestions"
                  >
                    {suggestions.map((suggestion, index) => (
                      <li
                        key={suggestion.id}
                        id={`appointment-suggestion-${index}`}
                        role="option"
                        aria-selected={activeSuggestion === index}
                        className={
                          activeSuggestion === index
                            ? "appointments-suggestion-active"
                            : ""
                        }
                      >
                        <button
                          type="button"
                          tabIndex={-1}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => handleSelectSuggestion(suggestion)}
                        >
                          <span>{suggestion.name}</span>
                          <span className="appointments-suggestion-type">
                            {suggestion.type}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="appointments-suggestions-message">
                    No matching customers or pets.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="appointments-field appointments-date-field">
          <label htmlFor="appointments-filter-date">Date</label>

          {allDates ? (
            <input
              id="appointments-filter-date"
              type="text"
              value="All Dates"
              disabled
            />
          ) : (
            <input
              id="appointments-filter-date"
              type="date"
              value={selectedDate}
              onChange={(event) => {
                if (event.target.value) {
                  if (dashboardView) {
                    setSearchParams({}, { replace: true });
                  }

                  setSelectedDate(event.target.value);
                }
              }}
            />
          )}

          <label className="appointments-all-dates">
            <input
              type="checkbox"
              checked={allDates}
              onChange={(event) => {
                if (dashboardView) {
                  setSearchParams({}, { replace: true });
                }

                setAllDates(event.target.checked);
              }}
            />
            <span>All Dates</span>
          </label>
        </div>

        <div className="appointments-field appointments-status-field">
          <label htmlFor="appointments-filter-status">Status</label>
          <select
            id="appointments-filter-status"
            value={selectedStatus}
            onChange={(event) => {
              if (dashboardView) {
                setSearchParams({}, { replace: true });
              }

              setSelectedStatus(event.target.value);
            }}
          >
            <option value="">All Statuses</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <button
          className="appointments-btn appointments-btn-secondary appointments-reset-btn"
          type="button"
          onClick={handleResetFilters}
        >
          Reset Filters
        </button>
      </div>

      <BusinessAppointmentTable
        appointments={appointments}
        deletingId={deletingId}
        updatingId={updatingId}
        onEdit={handleEdit}
        onCancelAppointment={handleCancelAppointment}
        onDelete={handleDelete}
      />
    </section>
  );
}

BusinessAppointments.propTypes = {};

export default BusinessAppointments;
