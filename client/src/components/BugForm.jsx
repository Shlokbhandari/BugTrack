import { useState } from 'react';
import { priorities, statuses } from './Dashboard.jsx';

export default function BugForm({ bug, busy, onSave, onCancel }) {
  const [unchanged, setUnchanged] = useState(false);

  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    for (const name of ['title', 'description']) {
      fields[name] = fields[name].trim();
      if (!fields[name]) {
        const input = form.elements.namedItem(name);
        input.setCustomValidity('Enter a ' + name + ' with more than spaces.');
        input.reportValidity();
        return;
      }
    }
    if (bug) {
      for (const name of Object.keys(fields)) {
        const original = name === 'title' || name === 'description'
          ? bug[name].trim().replace(/\r\n?/g, '\n')
          : bug[name];
        if (fields[name] === original) delete fields[name];
      }
      if (!Object.keys(fields).length) {
        setUnchanged(true);
        return;
      }
    }
    onSave(fields);
  }

  return (
    <form onSubmit={submit} onInput={event => {
      setUnchanged(false);
      event.target.setCustomValidity('');
    }}>
      <fieldset disabled={busy} className="grid gap-5">
        <label>Title
          <input name="title" required maxLength={100} defaultValue={bug?.title}
            placeholder="Summarize the issue" />
        </label>
        <label>Description
          <textarea name="description" required maxLength={2000} rows={5}
            defaultValue={bug?.description} placeholder="What happened? Include steps to reproduce." />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>Priority
            <select name="priority" defaultValue={bug?.priority ?? 'Medium'}>
              {bug && !priorities.includes(bug.priority) && <option value={bug.priority} disabled>Unknown priority</option>}
              {priorities.map(value => <option key={value}>{value}</option>)}
            </select>
          </label>
          <label>Status
            <select name="status" defaultValue={bug?.status ?? 'Open'}>
              {bug && !statuses.includes(bug.status) && <option value={bug.status} disabled>Unknown status</option>}
              {statuses.map(value => <option key={value}>{value}</option>)}
            </select>
          </label>
        </div>
        {unchanged && <p role="status">No changes to save.</p>}
        <div className="actions">
          <button className="btn" type="button" onClick={onCancel}>Cancel</button>
          <button className="btn primary">{busy ? 'Saving…' : bug ? 'Save changes' : 'Create bug'}</button>
        </div>
      </fieldset>
    </form>
  );
}
