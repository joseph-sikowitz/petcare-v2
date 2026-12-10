/*
  Author: Thai Ken Yong
  November 2026

  Business Services - Services Table
*/

import PropTypes from "prop-types";
import "./BusinessServiceTable.css";

function BusinessServiceTable({
  services,
  totalServices,
  deletingId,
  onEdit,
  onDelete,
}) {
  return (
    <div className="services-table-card">
      <div className="services-table-heading">
        <h2>All Services</h2>
        <span>
          {services.length === totalServices
            ? `${totalServices} services`
            : `${services.length} of ${totalServices} services`}
        </span>
      </div>

      <div className="services-table-wrapper">
        <table className="services-table">
          <thead>
            <tr>
              <th>Service Name</th>
              <th>Description</th>
              <th>Price</th>
              <th>Duration</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {services.map((service) => (
              <tr key={service._id}>
                <td className="services-name">{service.name}</td>
                <td>{service.description}</td>
                <td>${Number(service.price).toFixed(2)}</td>
                <td>{service.durationMinutes} min</td>
                <td>
                  <span
                    className={
                      service.isActive
                        ? "services-status active"
                        : "services-status inactive"
                    }
                  >
                    {service.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td>
                  <div className="services-row-actions">
                    <button
                      className="services-btn services-btn-edit"
                      type="button"
                      onClick={() => onEdit(service)}
                    >
                      Edit
                    </button>

                    <button
                      className="services-btn services-btn-delete"
                      type="button"
                      onClick={() => onDelete(service)}
                      disabled={deletingId === service._id}
                    >
                      {deletingId === service._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Improvement 6: Mobile service cards */}
      <div className="services-mobile-list">
        {services.map((service) => (
          <article className="services-mobile-card" key={service._id}>
            <div className="services-mobile-header">
              <h3>{service.name}</h3>

              <span
                className={
                  service.isActive
                    ? "services-status active"
                    : "services-status inactive"
                }
              >
                {service.isActive ? "Active" : "Inactive"}
              </span>
            </div>

            <dl className="services-mobile-details">
              <div className="services-mobile-description">
                <dt>Description</dt>
                <dd>{service.description}</dd>
              </div>

              <div>
                <dt>Price</dt>
                <dd>${Number(service.price).toFixed(2)}</dd>
              </div>

              <div>
                <dt>Duration</dt>
                <dd>{service.durationMinutes} min</dd>
              </div>
            </dl>

            <div className="services-mobile-actions">
              <button
                className="services-btn services-btn-edit"
                type="button"
                onClick={() => onEdit(service)}
              >
                Edit
              </button>

              <button
                className="services-btn services-btn-delete"
                type="button"
                onClick={() => onDelete(service)}
                disabled={deletingId === service._id}
              >
                {deletingId === service._id ? "Deleting..." : "Delete"}
              </button>
            </div>
          </article>
        ))}
      </div>

      {services.length === 0 && (
        <p className="services-empty" role="status">
          {totalServices === 0
            ? "No services found. Add your first service!"
            : "No services match your search or filters."}
        </p>
      )}
    </div>
  );
}

BusinessServiceTable.propTypes = {
  totalServices: PropTypes.number.isRequired,
  services: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      description: PropTypes.string.isRequired,
      price: PropTypes.number.isRequired,
      durationMinutes: PropTypes.number.isRequired,
      isActive: PropTypes.bool.isRequired,
    }),
  ).isRequired,
  deletingId: PropTypes.string,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default BusinessServiceTable;
