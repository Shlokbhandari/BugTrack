import { Priority, Status } from './Dashboard.jsx';
import Icon from './Icon.jsx';

const date = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export default function BugList({ bugs, onSelect }) {
  if (!bugs.length) {
    return (
      <div className="state">
        <Icon name="bug" size={36} />
        <h3>No bugs yet</h3>
        <p>Use New bug to report your first issue.</p>
      </div>
    );
  }

  return (
    <>
      <div className="bug-grid labels" aria-hidden="true">
        <span>Bug title</span><span>Status</span><span>Priority</span><span>Created</span>
      </div>
      <ul>
        {bugs.map(bug => (
          <li key={bug._id}>
            <button className="bug-grid row" onClick={() => onSelect(bug._id)}>
              <span className="min-w-0">
                <span className="block truncate font-semibold text-slate-900">{bug.title.trim() || 'Untitled bug'}</span>
                <span className="mt-1 block truncate text-sm text-slate-500">{bug.description.trim() || 'No description'}</span>
              </span>
              <Status value={bug.status} />
              <Priority value={bug.priority} />
              <time dateTime={bug.createdAt} className="text-sm text-slate-500">
                <span className="sr-only">Created </span>{bug.createdAt ? date.format(new Date(bug.createdAt)) : 'Unknown date'}
              </time>
              <Icon name="arrow" size={16} />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
