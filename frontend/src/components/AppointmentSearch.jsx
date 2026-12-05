/*
  Author: Joseph Sikowitz
  December 2026

  User dashboard
*/

import PropTypes from "prop-types";

export default function AppointmentSearch({ appointmentSearch, setAppointmentSearch }) {
  return (
    <input
      type="search"
      placeholder="Search appointments by name..."
      value={appointmentSearch}
      onChange={(event) => setAppointmentSearch(event.target.value)}
      aria-label="Search appointments"
    />
  );
}

AppointmentSearch.propTypes = {
  petSearch: PropTypes.string.isRequired,
  setPetSearch: PropTypes.func.isRequired,
};