import { useEffect, useRef, useState } from 'react';
import { createBug, deleteBug, getBug, updateBug } from '../api/bugs.js';
import BugForm from './BugForm.jsx';
import { Priority, Status } from './Dashboard.jsx';
import Icon from './Icon.jsx';

const headings = { create: 'New bug', view: 'Bug details', edit: 'Edit bug', delete: 'Delete bug?' };

export default function BugDetails({ id, onClose, onSaved, onDeleted }) {
  const dialog = useRef(null);
  const [mode, setMode] = useState(id ? 'view' : 'create');
  const [bug, setBug] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    const { signal } = controller;
    getBug(id, signal).then(data => {
      if (!signal.aborted) setBug(data);
    }).catch(err => {
      if (!signal.aborted) setError(err.message);
    });
    return () => controller.abort();
  }, [id]);

  function changeMode(next) {
    setError('');
    setMode(next);
    dialog.current.focus();
  }

  async function save(fields) {
    setBusy(true);
    setError('');
    try {
      if (mode === 'delete') {
        await deleteBug(id);
        onDeleted(id);
      } else {
        const saved = id ? await updateBug(id, fields) : await createBug(fields);
        onSaved(saved);
      }
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={event => {
      event.preventDefault();
      if (!busy) onClose();
    }}>
      <div className="mb-6 flex items-center justify-between">
        <h2 id="dialog-title">{headings[mode]}</h2>
        <button className="icon-btn" aria-label="Close" disabled={busy} onClick={onClose}>
          <Icon name="close" size={21} />
        </button>
      </div>
      {error && <p className="alert" role="alert">{error}</p>}
      {mode === 'create' || mode === 'edit' ? (
        <BugForm bug={bug} busy={busy} onSave={save}
          onCancel={() => id ? changeMode('view') : onClose()} />
      ) : mode === 'delete' ? (
        <>
          <p>Delete <strong>“{bug.title.trim() || 'Untitled bug'}”</strong>? This action cannot be undone.</p>
          <div className="actions">
            <button className="btn" disabled={busy} onClick={() => changeMode('view')}>Cancel</button>
            <button className="btn danger" disabled={busy} onClick={() => save()}>
              {busy ? 'Deleting…' : 'Delete bug'}
            </button>
          </div>
        </>
      ) : bug ? (
        <>
          <h3 className="text-xl">{bug.title.trim() || 'Untitled bug'}</h3>
          <div className="my-4 flex items-center gap-5">
            <Status value={bug.status} /><Priority value={bug.priority} />
          </div>
          <p className="whitespace-pre-wrap text-slate-700">{bug.description.trim() || 'No description'}</p>
          <div className="mt-6 grid gap-1 text-sm text-slate-500">
            <p>Created {bug.createdAt ? new Date(bug.createdAt).toLocaleString() : '—'}</p>
            <p>Updated {bug.updatedAt ? new Date(bug.updatedAt).toLocaleString() : '—'}</p>
          </div>
          <div className="actions">
            <button className="btn text-red-700" onClick={() => changeMode('delete')}>
              <Icon name="trash" />Delete
            </button>
            <button className="btn primary" onClick={() => changeMode('edit')}>
              <Icon name="edit" />Edit bug
            </button>
          </div>
        </>
      ) : !error && <p role="status">Loading bug…</p>}
    </dialog>
  );
}
