/*
  Author: Thai Ken Yong
  November 2026

  Business Services - Business Services Page
*/

// Improvement 1: Modal focus management
import { useEffect, useRef, useState } from "react";
import { Navigate, useSearchParams } from "react-router";
import { useUser } from "../context/UserContext.jsx";
import BusinessServiceForm from "../components/BusinessServiceForm.jsx";
import BusinessServiceTable from "../components/BusinessServiceTable.jsx";
import "./BusinessServices.css";

const API_URL = "/api/business/services";
const emptyForm = {
  name: "",
  description: "",
  price: "",
  durationMinutes: "",
  isActive: true,
};

function BusinessServices() {
  const user = useUser();
  const [searchParams, setSearchParams] = useSearchParams();
  // Ken Yong: Start at the top when opening Manage Services.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const [services, setServices] = useState([]);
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
  const [editingServiceName, setEditingServiceName] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  // Improvement 4: Service filters and autocomplete
  const [serviceSearch, setServiceSearch] = useState("");
  // Ken Yong: Automatically select Active when navigating from the dashboard.
  const [serviceStatus, setServiceStatus] = useState(() =>
    searchParams.get("status") === "active" ? "active" : "all",
  );
  const [serviceSort, setServiceSort] = useState("name-asc");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  // Improvement 1: References for modal accessibility
  const modalRef = useRef(null);
  const nameInputRef = useRef(null);
  const editButtonRef = useRef(null);
  const suggestionsListRef = useRef(null);

  async function fetchServices() {
    try {
      setError("");
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error("Failed to fetch services");
      }
      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error("Unexpected services response");
      }
      setServices([...data].sort((a, b) => a.name.localeCompare(b.name)));
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }

  // Fetch services from the backend API when the component mounts
  useEffect(() => {
    async function loadServices() {
      await fetchServices();
    }

    loadServices();
  }, []);

  // Improvement 1: Manage keyboard focus and page scrolling
  useEffect(() => {
    if (!showForm || editingId === null) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Improvement 1: Focus the Service Name input only on modal opening
    if (!modalRef.current?.contains(document.activeElement)) {
      nameInputRef.current?.focus();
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
      );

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
  }, [showForm, editingId, saving]);

  // Improvement 1: Restore focus after the Edit modal closes
  useEffect(() => {
    if (!showForm && editButtonRef.current) {
      editButtonRef.current.focus();
      editButtonRef.current = null;
    }
  }, [showForm]);

  function handleAdd() {
    setEditingId(null);
    setFormData({ ...emptyForm });
    setShowForm(true);
    setError("");
    setMessage("");
  }

  function handleEdit(service) {
    // Improvement 1: Remember the Edit button for focus restoration
    editButtonRef.current = document.activeElement;

    setEditingId(service._id);
    setEditingServiceName(service.name);

    setFormData({
      name: service.name,
      description: service.description,
      price: String(service.price),
      durationMinutes: String(service.durationMinutes),
      isActive: service.isActive,
    });

    setShowForm(true);
    setError("");
    setMessage("");
  }

  function handleCancel() {
    setShowForm(false);
    setEditingId(null);
    setEditingServiceName("");
    setFormData({ ...emptyForm });
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const serviceData = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: Number(formData.price),
      durationMinutes: Number(formData.durationMinutes),
      isActive: formData.isActive,
    };

    if (!serviceData.name || !serviceData.description) {
      setError("Please enter a name and description.");
      return;
    }
    if (
      formData.price === "" ||
      !Number.isFinite(serviceData.price) ||
      serviceData.price < 0
    ) {
      setError("Please enter a valid price.");
      return;
    }
    if (
      formData.durationMinutes === "" ||
      !Number.isInteger(serviceData.durationMinutes) ||
      serviceData.durationMinutes <= 0
    ) {
      setError("Please enter a positive whole number of minutes.");
      return;
    }

    const isEditing = editingId !== null;
    try {
      setSaving(true);
      setError("");
      setMessage("");
      const response = await fetch(
        isEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(serviceData),
        },
      );
      if (!response.ok) {
        throw new Error(
          isEditing ? "Failed to update service." : "Failed to create service.",
        );
      }
      handleCancel();
      const refreshed = await fetchServices();
      if (refreshed) {
        setMessage(
          isEditing
            ? "Service updated successfully."
            : "Service created successfully.",
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(service) {
    if (!window.confirm(`Are you sure you want to delete "${service.name}"?`)) {
      return;
    }
    try {
      setDeletingId(service._id);
      setError("");
      setMessage("");
      const response = await fetch(`${API_URL}/${service._id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Failed to delete service.");
      }
      const refreshed = await fetchServices();
      if (refreshed) {
        setMessage("Service deleted successfully.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  // Improvement 4: Autocomplete suggestions from existing services
  const normalizedSearch = serviceSearch.trim().toLowerCase();

  const serviceSuggestions = normalizedSearch
    ? [
        ...new Set(
          services
            .filter((service) =>
              service.name.toLowerCase().includes(normalizedSearch),
            )
            .map((service) => service.name),
        ),
      ]
        .sort((a, b) => a.localeCompare(b))
        .slice(0, 10)
    : [];

  // Improvement 4: Filter and sort without changing original services
  const filteredServices = services
    .filter((service) => {
      const matchesName = service.name.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        serviceStatus === "all" ||
        (serviceStatus === "active" && service.isActive) ||
        (serviceStatus === "inactive" && !service.isActive);

      return matchesName && matchesStatus;
    })
    .sort((a, b) => {
      switch (serviceSort) {
        case "name-desc":
          return b.name.localeCompare(a.name);
        case "price-asc":
          return a.price - b.price || a.name.localeCompare(b.name);
        case "price-desc":
          return b.price - a.price || a.name.localeCompare(b.name);
        default:
          return a.name.localeCompare(b.name);
      }
    });

  function handleSelectServiceSuggestion(name) {
    setServiceSearch(name);
    setShowSuggestions(false);
    setActiveSuggestion(-1);
  }

  function handleServiceSearchKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      setShowSuggestions(false);
      setActiveSuggestion(-1);
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();

      if (!showSuggestions) {
        setShowSuggestions(true);
      }

      if (serviceSuggestions.length === 0) {
        return;
      }

      setActiveSuggestion((previous) => {
        if (event.key === "ArrowDown") {
          return (previous + 1) % serviceSuggestions.length;
        }

        return previous <= 0 ? serviceSuggestions.length - 1 : previous - 1;
      });

      return;
    }

    if (
      event.key === "Enter" &&
      showSuggestions &&
      activeSuggestion >= 0 &&
      activeSuggestion < serviceSuggestions.length
    ) {
      event.preventDefault();
      handleSelectServiceSuggestion(serviceSuggestions[activeSuggestion]);
    }
  }

  useEffect(() => {
    if (!showSuggestions || activeSuggestion < 0) {
      return;
    }

    const selectedOption =
      suggestionsListRef.current?.children[activeSuggestion];

    selectedOption?.scrollIntoView({
      block: "nearest",
      behavior: "instant",
    });
  }, [activeSuggestion, showSuggestions]);

  function handleResetServiceFilters() {
    // Ken Yong: Clear dashboard URL filters when resetting service filters.
    setSearchParams({}, { replace: true });
    setServiceSearch("");
    setServiceStatus("all");
    setServiceSort("name-asc");
    setShowSuggestions(false);
    setActiveSuggestion(-1);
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
    return (
      <section className="business-services business-services-loading">
        <p role="status">Loading services...</p>
      </section>
    );
  }

  return (
    <section className="business-services">
      <div className="services-header">
        <div>
          <h1>Manage Services</h1>
          <p>Add, update, and manage the services offered by your business.</p>
        </div>
        <button
          className="services-btn services-btn-primary"
          type="button"
          onClick={handleAdd}
        >
          + Add Service
        </button>
      </div>

      {/* Improvement 1: Show errors outside the modal only */}
      {error && editingId === null && (
        <p className="services-alert services-error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="services-alert services-success" role="status">
          {message}
        </p>
      )}

      {/* Improvement 1: Add Service stays inline */}
      {showForm && editingId === null && (
        <BusinessServiceForm
          editingId={editingId}
          formData={formData}
          saving={saving}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      )}

      {/* Improvement 4: Service search, filter, sort, and autocomplete */}
      <div
        className="services-filters"
        role="group"
        aria-label="Service filters"
      >
        <div className="services-filter-field services-search-field">
          <label htmlFor="services-search">Search Service Name</label>

          <div className="services-autocomplete">
            <input
              id="services-search"
              type="search"
              placeholder="Enter service name"
              value={serviceSearch}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={showSuggestions && serviceSuggestions.length > 0}
              aria-controls={
                showSuggestions && serviceSuggestions.length > 0
                  ? "services-suggestions"
                  : undefined
              }
              aria-activedescendant={
                showSuggestions && activeSuggestion >= 0
                  ? `service-suggestion-${activeSuggestion}`
                  : undefined
              }
              onChange={(event) => {
                setServiceSearch(event.target.value);
                setShowSuggestions(true);
                setActiveSuggestion(-1);
              }}
              onFocus={() => {
                if (serviceSearch.trim()) {
                  setShowSuggestions(true);
                }
              }}
              onBlur={(event) => {
                if (
                  !event.relatedTarget ||
                  !event.currentTarget.parentElement.contains(
                    event.relatedTarget,
                  )
                ) {
                  setShowSuggestions(false);
                  setActiveSuggestion(-1);
                }
              }}
              onKeyDown={handleServiceSearchKeyDown}
              autoComplete="off"
            />

            {showSuggestions && normalizedSearch && (
              <div className="services-suggestions-panel" tabIndex={-1}>
                {serviceSuggestions.length > 0 ? (
                  <ul
                    ref={suggestionsListRef}
                    id="services-suggestions"
                    className="services-suggestions-list"
                    role="listbox"
                    aria-label="Matching services"
                  >
                    {serviceSuggestions.map((name, index) => (
                      <li
                        id={`service-suggestion-${index}`}
                        key={name}
                        role="option"
                        aria-selected={activeSuggestion === index}
                        className={
                          activeSuggestion === index
                            ? "services-suggestion-active"
                            : ""
                        }
                      >
                        <button
                          type="button"
                          tabIndex={-1}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => handleSelectServiceSuggestion(name)}
                        >
                          <span>{name}</span>
                          <span className="services-suggestion-type">
                            Service
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="services-suggestions-empty">
                    No matching services
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="services-filter-field services-status-field">
          <label htmlFor="services-status-filter">Status</label>
          <select
            id="services-status-filter"
            value={serviceStatus}
            onChange={(event) => {
              setSearchParams({}, { replace: true });
              setServiceStatus(event.target.value);
            }}
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div className="services-filter-field services-sort-field">
          <label htmlFor="services-sort">Sort By</label>
          <select
            id="services-sort"
            value={serviceSort}
            onChange={(event) => setServiceSort(event.target.value)}
          >
            <option value="name-asc">Name: A to Z</option>
            <option value="name-desc">Name: Z to A</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <button
          className="services-btn services-btn-secondary services-reset-btn"
          type="button"
          onClick={handleResetServiceFilters}
        >
          Reset Filters
        </button>
      </div>

      {/* Improvement 1: Accessible Edit Service modal */}
      {showForm && editingId !== null && (
        <div className="services-modal-backdrop">
          <div
            ref={modalRef}
            className="services-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-service-title"
            tabIndex={-1}
          >
            <BusinessServiceForm
              ref={nameInputRef}
              editingId={editingId}
              editingServiceName={editingServiceName}
              formData={formData}
              saving={saving}
              onChange={handleChange}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
            />

            {/* Improvement 1: Display validation and server errors inside modal */}
            {error && (
              <p className="services-alert services-error" role="alert">
                {error}
              </p>
            )}
          </div>
        </div>
      )}

      <BusinessServiceTable
        services={filteredServices}
        totalServices={services.length}
        deletingId={deletingId}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </section>
  );
}

BusinessServices.propTypes = {};

export default BusinessServices;
