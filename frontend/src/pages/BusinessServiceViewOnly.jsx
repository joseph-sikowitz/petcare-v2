/*
  Author: Thai Ken Yong
  November 2026

  Business Service View Only - Client Services Page
*/

import { useEffect, useRef, useState } from "react";
import "./BusinessServiceViewOnly.css";

function BusinessServiceViewOnly() {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  // Improvement 4: Customer-facing service filters and autocomplete
  const [durationFilter, setDurationFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name-asc");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const suggestionsListRef = useRef(null);

  useEffect(() => {
    async function fetchServices() {
      try {
        const response = await fetch("/api/business/services");

        if (!response.ok) {
          throw new Error("Failed to load services.");
        }

        const data = await response.json();
        setServices(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchServices();
  }, []);

  const normalizedSearch = search.trim().toLowerCase();

  // Suggest existing service names as the customer types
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

  // Apply search, duration filter, and sorting to the service cards
  const filteredServices = services
    .filter((service) => {
      const matchesName = service.name
        .toLowerCase()
        .includes(normalizedSearch);

      const duration = Number(service.durationMinutes);

      const matchesDuration =
        durationFilter === "all" ||
        (durationFilter === "short" && duration <= 30) ||
        (durationFilter === "medium" && duration > 30 && duration <= 60) ||
        (durationFilter === "long" && duration > 60);

      return matchesName && matchesDuration;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name-desc":
          return b.name.localeCompare(a.name);
        case "price-asc":
          return Number(a.price) - Number(b.price) ||
            a.name.localeCompare(b.name);
        case "price-desc":
          return Number(b.price) - Number(a.price) ||
            a.name.localeCompare(b.name);
        default:
          return a.name.localeCompare(b.name);
      }
    });

  function handleSelectSuggestion(name) {
    setSearch(name);
    setShowSuggestions(false);
    setActiveSuggestion(-1);
  }

  function handleSearchKeyDown(event) {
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

        return previous <= 0
          ? serviceSuggestions.length - 1
          : previous - 1;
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
      handleSelectSuggestion(serviceSuggestions[activeSuggestion]);
    }
  }

  function handleResetFilters() {
    setSearch("");
    setDurationFilter("all");
    setSortBy("name-asc");
    setShowSuggestions(false);
    setActiveSuggestion(-1);
  }

  // Keep the highlighted suggestion visible when using arrow keys
  useEffect(() => {
    if (!showSuggestions || activeSuggestion < 0) {
      return;
    }

    suggestionsListRef.current?.children[
      activeSuggestion
    ]?.scrollIntoView({ block: "nearest" });
  }, [activeSuggestion, showSuggestions]);

  return (
    <main className="petcare-page service-view-page">
      <h1>Our Pet Care Services</h1>
      <p>Explore the services we offer for your pets.</p>

      {/* Improvement 4: Customer-facing service filters */}
      <div
        className="service-view-filters"
        role="group"
        aria-label="Service filters"
      >
        <div className="service-view-filter-field service-view-search-field">
          <label htmlFor="service-view-search">Search Service Name</label>

          <div className="service-view-autocomplete">
            <input
              id="service-view-search"
              type="search"
              placeholder="Enter service name"
              value={search}
              autoComplete="off"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={
                showSuggestions && serviceSuggestions.length > 0
              }
              aria-controls={
                showSuggestions && serviceSuggestions.length > 0
                  ? "service-view-suggestions"
                  : undefined
              }
              aria-activedescendant={
                showSuggestions && activeSuggestion >= 0
                  ? `service-view-suggestion-${activeSuggestion}`
                  : undefined
              }
              onChange={(event) => {
                setSearch(event.target.value);
                setShowSuggestions(true);
                setActiveSuggestion(-1);
              }}
              onFocus={() => {
                if (search.trim()) {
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
              onKeyDown={handleSearchKeyDown}
            />

            {showSuggestions && normalizedSearch && (
              <div
                className="service-view-suggestions-panel"
                tabIndex={-1}
              >
                {serviceSuggestions.length > 0 ? (
                  <ul
                    ref={suggestionsListRef}
                    id="service-view-suggestions"
                    className="service-view-suggestions-list"
                    role="listbox"
                    aria-label="Matching services"
                  >
                    {serviceSuggestions.map((name, index) => (
                      <li
                        key={name}
                        id={`service-view-suggestion-${index}`}
                        role="option"
                        aria-selected={activeSuggestion === index}
                        className={
                          activeSuggestion === index
                            ? "service-view-suggestion-active"
                            : ""
                        }
                      >
                        <button
                          type="button"
                          tabIndex={-1}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => handleSelectSuggestion(name)}
                        >
                          <span>{name}</span>
                          <span className="service-view-suggestion-type">
                            Service
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="service-view-suggestions-empty">
                    No matching services
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="service-view-filter-field">
          <label htmlFor="service-view-duration">Duration</label>
          <select
            id="service-view-duration"
            value={durationFilter}
            onChange={(event) => setDurationFilter(event.target.value)}
          >
            <option value="all">All Durations</option>
            <option value="short">30 Minutes or Less</option>
            <option value="medium">31 to 60 Minutes</option>
            <option value="long">Over 60 Minutes</option>
          </select>
        </div>

        <div className="service-view-filter-field">
          <label htmlFor="service-view-sort">Sort By</label>
          <select
            id="service-view-sort"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
          >
            <option value="name-asc">Name: A to Z</option>
            <option value="name-desc">Name: Z to A</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <button
          className="service-view-reset-btn"
          type="button"
          onClick={handleResetFilters}
        >
          Reset Filters
        </button>
      </div>

      {loading && (
        <p className="service-view-empty" role="status">
          Loading services...
        </p>
      )}

      {error && <p className="petcare-error">{error}</p>}

      {!loading && !error && (
        <div className="service-view-grid">
        {filteredServices.map((service) => (
          <article className="petcare-card" key={service._id}>
            <h2>{service.name}</h2>
            <p>{service.description}</p>
            <p>Duration: {service.durationMinutes} minutes</p>
            <p>Price: ${Number(service.price).toFixed(2)}</p>
          </article>
        ))}
        </div>
      )}

      {!loading && !error && filteredServices.length === 0 && (
        <p className="service-view-empty" role="status">
          {services.length === 0
            ? "No services available."
            : "No services match your search or filters."}
        </p>
      )}
    </main>
  );
}

BusinessServiceViewOnly.propTypes = {};

export default BusinessServiceViewOnly;
