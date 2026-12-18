import Icon from './Icon.jsx';

export const statuses = ['Open', 'In Progress', 'Resolved'];
export const priorities = ['Low', 'Medium', 'High'];

const metrics = [
  ['Total bugs', 'bug'],
  ['Open', 'open'],
  ['In Progress', 'progress'],
  ['Resolved', 'resolved'],
];

export default function Dashboard({ bugs }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {metrics.map(([label, icon]) => (
        <div className="metric panel" key={label}>
          <dt>
            <span className={'tile ' + icon}><Icon name={icon} size={22} /></span>
            {label}
          </dt>
          <dd>{!bugs ? '—' : icon === 'bug' ? bugs.length :
            bugs.filter(bug => bug.status === label).length}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Status({ value }) {
  if (!statuses.includes(value)) return <span className="badge">Unknown status</span>;
  const icon = metrics.find(([label]) => label === value)[1];
  return <span className={'badge ' + icon}><Icon name={icon} size={15} />{value}</span>;
}

export function Priority({ value }) {
  if (!priorities.includes(value)) return <span className="priority">Unknown priority</span>;
  return (
    <span className={'priority ' + value.toLowerCase()}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        {[1, 2, 3].map(level => (
          <rect key={level} x={level * 5 - 4} y={15 - level * 4} width="3.5" height={level * 4}
            rx="1" fill={level <= priorities.indexOf(value) + 1 ? 'currentColor' : '#d9dce6'} />
        ))}
      </svg>
      {value}
    </span>
  );
}
