/*
  Author: Thai Ken Yong
  November 2026

  Business Services - Business Services Page
*/

// Improvement 1: Modal focus management
import { useEffect, useRef, useState } from "react";
import { Navigate } from "react-router";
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
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [formData, setFormData] = useState({ ...emptyForm });
  const [editingId, setEditingId] = useState(null);
  const [editingServiceName, setEditingServiceName] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  // Improvement 1: References for modal accessibility
  const modalRef = useRef(null);
  const nameInputRef = useRef(null);
  const editButtonRef = useRef(null);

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
    return <p>Loading services...</p>;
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
        services={services}
        deletingId={deletingId}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </section>
  );
}

BusinessServices.propTypes = {};

export default BusinessServices;
