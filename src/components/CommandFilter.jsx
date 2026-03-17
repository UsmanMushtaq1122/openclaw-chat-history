import React from "react";
import { Filter } from "lucide-react";

const CommandFilter = ({ filter, onFilterChange }) => {
  return (
    <div className="filter-wrapper">
      <Filter size={16} color="#94a3b8" />
      <select
        className="filter-select"
        value={filter}
        onChange={(e) => onFilterChange(e.target.value)}
      >
        <option value="all">All Records</option>
        <option value="with-response">Commands with Response</option>
        <option value="without-response">Commands Without Response</option>
      </select>
    </div>
  );
};

export default CommandFilter;
