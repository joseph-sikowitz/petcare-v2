/*
  Author: Thai Ken Yong
  November 2026

  Business Appointments - Create and Edit Form
*/

// Improvement 2: Modal heading receives initial focus
import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import "./BusinessAppointmentForm.css";

// Improvement 2: Appointment form with a focusable modal heading
function BusinessAppointmentForm({
  editingId,
  formData,
  customerName,
  services,
  saving,
  onChange,
  onSubmit,
  onCancel,
}) {
  const [customerSearch, setCustomerSearch] = useState(customerName || "");
  const [customers, setCustomers] = useState([]);
  const [pets, setPets] = useState([]);
  const [searching, setSearching] = useState(false);
  const [loadingPets, setLoadingPets] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [activeCustomerIndex, setActiveCustomerIndex] = useState(-1);
  const [lookupError, setLookupError] = useState("");

  // Ken Yong: Reference the customer dropdown for keyboard scrolling.
  const customerResultsRef = useRef(null);

  // Search customers when the employee types a name.
  useEffect(() => {
    if (!customerSearch.trim() || !showResults) {
      return;
    }

    const controller = new AbortController();

    async function searchCustomers() {
      try {
        setSearching(true);
        setLookupError("");

        const response = await fetch(
          `/api/business/appointments/customers?search=${encodeURIComponent(customerSearch.trim())}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error("Failed to search customers.");
        }

        const data = await response.json();
        setCustomers(data);
      } catch (error) {
        if (error.name !== "AbortError") {
          setLookupError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }

    const timeout = setTimeout(searchCustomers, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [customerSearch, showResults]);

  // Load only pets belonging to the selected customer.
  useEffect(() => {
    if (!formData.user_id) {
      return;
    }

    const controller = new AbortController();

    async function fetchPets() {
      try {
        setLoadingPets(true);
        setLookupError("");

        const response = await fetch(
          `/api/business/appointments/customers/${formData.user_id}/pets`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error("Failed to load customer pets.");
        }

        const data = await response.json();
        setPets(data);
      } catch (error) {
        if (error.name !== "AbortError") {
          setLookupError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingPets(false);
        }
      }
    }

    fetchPets();

    return () => controller.abort();
  }, [formData.user_id]);

  function handleCustomerSearch(event) {
    const value = event.target.value;

    setCustomerSearch(value);
    setCustomers([]);
    setPets([]);
    setShowResults(true);
    setActiveCustomerIndex(-1);

    // Clear the previous customer and pet selections.
    onChange({ target: { name: "user_id", value: "" } });
    onChange({ target: { name: "pet_id", value: "" } });
  }

  function handleSelectCustomer(customer) {
    const name = `${customer.firstName} ${customer.lastName}`;

    setCustomerSearch(name);
    setShowResults(false);
    setCustomers([]);
    setPets([]);
    setActiveCustomerIndex(-1);

    onChange({ target: { name: "user_id", value: customer._id } });
    onChange({ target: { name: "pet_id", value: "" } });
  }

  // Ken Yong: Keep the highlighted customer visible when navigating
  // with Arrow Up and Arrow Down.
  useEffect(() => {
    if (!showResults || activeCustomerIndex < 0) {
      return;
    }

    const activeOption = customerResultsRef.current?.querySelector(
      `#appointment-customer-option-${activeCustomerIndex}`,
    );

    activeOption?.scrollIntoView({
      block: "nearest",
      behavior: "instant",
    });
  }, [activeCustomerIndex, showResults]);

  // Support keyboard navigation for customer autocomplete.
  function handleCustomerKeyDown(event) {
    if (event.key === "Escape") {
      setShowResults(false);
      setActiveCustomerIndex(-1);
      return;
    }

    if (!showResults || searching || customers.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setActiveCustomerIndex((previous) =>
        previous < customers.length - 1 ? previous + 1 : 0,
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();

      setActiveCustomerIndex((previous) =>
        previous > 0 ? previous - 1 : customers.length - 1,
      );
    } else if (
      (event.key === "Enter" || event.key === "Tab") &&
      activeCustomerIndex >= 0
    ) {
      // Ken Yong: Select the highlighted customer using Enter or Tab.
      if (event.key === "Enter") {
        event.preventDefault();
      }

      if (event.key === "Tab") {
        event.preventDefault();
      }

      handleSelectCustomer(customers[activeCustomerIndex]);
    }
  }

  // Ken Yong: Sort available services alphabetically while preserving
  // the selected service when editing an appointment.
  const activeServices = services
    .filter(
      (service) => service.isActive || service._id === formData.service_id,
    )
    .sort((a, b) =>
      (a.name || "").localeCompare(b.name || "", undefined, {
        sensitivity: "base",
      }),
    );

  return (
    <div className="appointments-form-card">
      {/* Improvement 2: Make modal heading programmatically focusable */}
      <h2
        id={editingId ? "edit-appointment-title" : undefined}
        tabIndex={editingId ? -1 : undefined}
      >
        {editingId ? `Edit Appointment: ${customerName}` : "New Appointment"}
      </h2>

      <form onSubmit={onSubmit}>
        <div className="appointments-form-grid">
          <div className="appointments-field">
            <label htmlFor="appointment-customer">Customer</label>
            {/* Improvement 2: Prevent changing the customer when editing */}
            <input
              id="appointment-customer"
              type="text"
              value={customerSearch}
              onChange={handleCustomerSearch}
              onKeyDown={handleCustomerKeyDown}
              onBlur={() => {
                // Ken Yong: Require a customer selected from the database.
                // Clear unconfirmed search text when leaving the field.
                if (!formData.user_id) {
                  setCustomerSearch("");
                  setCustomers([]);
                }

                setShowResults(false);
                setActiveCustomerIndex(-1);
              }}
              onFocus={() => {
                if (!editingId && !formData.user_id && customerSearch.trim()) {
                  setShowResults(true);
                }
              }}
              placeholder="Search by customer name"
              autoComplete="off"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={showResults && customers.length > 0}
              aria-controls={
                showResults ? "appointment-customer-results" : undefined
              }
              aria-activedescendant={
                showResults && activeCustomerIndex >= 0
                  ? `appointment-customer-option-${activeCustomerIndex}`
                  : undefined
              }
              readOnly={Boolean(editingId)}
              required
            />

            {showResults && customerSearch.trim() && (
              <div
                ref={customerResultsRef}
                id="appointment-customer-results"
                className="appointments-search-results"
                role="listbox"
                aria-label="Customer suggestions"
              >
                {searching && <p role="status">Searching...</p>}

                {!searching && customers.length === 0 && (
                  <p role="status">No matching customers.</p>
                )}

                {!searching &&
                  customers.map((customer, index) => (
                    <div
                      id={`appointment-customer-option-${index}`}
                      key={customer._id}
                      role="option"
                      aria-selected={activeCustomerIndex === index}
                    >
                      <button
                        className={
                          activeCustomerIndex === index
                            ? "appointments-search-option appointments-search-option-active"
                            : "appointments-search-option"
                        }
                        type="button"
                        tabIndex={-1}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => handleSelectCustomer(customer)}
                      >
                        {customer.firstName} {customer.lastName}
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>

          <div className="appointments-field">
            <label htmlFor="appointment-pet">Pet</label>
            <select
              id="appointment-pet"
              name="pet_id"
              value={formData.pet_id}
              onChange={onChange}
              disabled={!formData.user_id || loadingPets}
              required
            >
              <option value="">
                {loadingPets ? "Loading pets..." : "Select a pet"}
              </option>
              {pets.map((pet) => (
                <option key={pet._id} value={pet._id}>
                  {pet.name}
                </option>
              ))}
            </select>
          </div>

          <div className="appointments-field">
            <label htmlFor="appointment-service">Service</label>
            <select
              id="appointment-service"
              name="service_id"
              value={formData.service_id}
              onChange={onChange}
              required
            >
              <option value="">Select a service</option>
              {activeServices.map((service) => (
                <option key={service._id} value={service._id}>
                  {service.name} ({service.durationMinutes} min)
                </option>
              ))}
            </select>
          </div>

          <div className="appointments-field">
            <label htmlFor="appointment-date">Date</label>
            <input
              id="appointment-date"
              type="date"
              name="date"
              value={formData.date}
              onChange={onChange}
              required
            />
          </div>

          <div className="appointments-field">
            <label htmlFor="appointment-time">Time</label>
            <input
              id="appointment-time"
              type="time"
              name="time"
              value={formData.time}
              onChange={onChange}
              required
            />
          </div>

          {editingId && (
            <div className="appointments-field">
              <label htmlFor="appointment-status">Status</label>
              <select
                id="appointment-status"
                name="status"
                value={formData.status}
                onChange={onChange}
                required
              >
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          )}

          <div className="appointments-field appointments-full-width">
            <label htmlFor="appointment-notes">Notes (Optional)</label>
            <textarea
              id="appointment-notes"
              name="notes"
              value={formData.notes}
              onChange={onChange}
              rows="3"
              placeholder="Additional appointment details"
            />
          </div>
        </div>

        {lookupError && (
          <p className="appointments-alert appointments-error" role="alert">
            {lookupError}
          </p>
        )}

        <div className="appointments-form-actions">
          <button
            className="appointments-btn appointments-btn-secondary"
            type="button"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            className="appointments-btn appointments-btn-primary"
            type="submit"
            disabled={saving || !formData.user_id || !formData.pet_id}
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Appointment"
                : "Create Appointment"}
          </button>
        </div>
      </form>
    </div>
  );
}

BusinessAppointmentForm.propTypes = {
  editingId: PropTypes.string,
  customerName: PropTypes.string,
  formData: PropTypes.shape({
    user_id: PropTypes.string.isRequired,
    pet_id: PropTypes.string.isRequired,
    service_id: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    time: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
    notes: PropTypes.string.isRequired,
  }).isRequired,
  services: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      durationMinutes: PropTypes.number.isRequired,
      isActive: PropTypes.bool.isRequired,
    }),
  ).isRequired,
  saving: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

export default BusinessAppointmentForm;
