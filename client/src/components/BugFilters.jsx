import { priorities, statuses } from './Dashboard.jsx';
import Icon from './Icon.jsx';

export const emptyFilters = { search: '', status: '', priority: '' };

export function filterBugs(bugs, filters) {
  const query = filters.search.trim().toLowerCase();
  return bugs.filter(bug =>
    (!filters.status || filters.status === bug.status) &&
    (!filters.priority || filters.priority === bug.priority) &&
    (bug.title.toLowerCase().includes(query) || bug.description.toLowerCase().includes(query))
  );
}

export default function BugFilters({ filters, onChange }) {
  function update(event) {
    onChange({ ...filters, [event.target.name]: event.target.value });
  }

  return (
    <div className="filters" role="search" aria-label="Filter bugs">
      <label className="search">
        <Icon name="search" />
        <input type="search" name="search" placeholder="Search bugs…" aria-label="Search title and description"
          value={filters.search} onChange={update} />
      </label>
      <select name="status" aria-label="Filter by status" value={filters.status} onChange={update}>
        <option value="">All statuses</option>
        {statuses.map(value => <option key={value}>{value}</option>)}
      </select>
      <select name="priority" aria-label="Filter by priority" value={filters.priority} onChange={update}>
        <option value="">All priorities</option>
        {priorities.map(value => <option key={value}>{value}</option>)}
      </select>
    </div>
  );
}
