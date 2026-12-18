import { useEffect, useState } from 'react';
import { listBugs } from './api/bugs.js';
import Dashboard from './components/Dashboard.jsx';
import BugList from './components/BugList.jsx';
import BugDetails from './components/BugDetails.jsx';
import BugFilters, { emptyFilters, filterBugs } from './components/BugFilters.jsx';
import Icon from './components/Icon.jsx';

export default function App() {
  const [bugs, setBugs] = useState(null);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState('');
  const [filters, setFilters] = useState(emptyFilters);
  const visibleBugs = filterBugs(bugs ?? [], filters);
  const filtering = Object.values(filters).some(Boolean);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    listBugs(signal).then(data => {
      if (!signal.aborted) setBugs(data);
    }).catch(err => {
      if (!signal.aborted) setError(err.message);
    });
    return () => controller.abort();
  }, [reload]);

  function refresh() {
    setNotice('');
    setBugs(null);
    setError('');
    setReload(value => value + 1);
  }

  function saveBug(saved) {
    if (dialog.id) {
      setBugs(current => current.map(bug => bug._id === saved._id ? saved : bug));
      setNotice('Bug updated');
    } else {
      setBugs(current => [saved, ...current]);
      setNotice('Bug created');
    }
  }

  function removeBug(id) {
    setBugs(current => current.filter(bug => bug._id !== id));
    setNotice('Bug deleted');
  }

  return (
    <>
      <header className="site-header">
        <div className="wrap flex items-center justify-between">
          <div className="brand"><span><Icon name="bug" size={23} /></span>BugTrack</div>
          <button className="btn" onClick={refresh} disabled={!bugs && !error}>
            <Icon name="refresh" />Refresh
          </button>
        </div>
      </header>
      <main className="wrap py-7 sm:py-10">
        <div className="mb-6 flex items-center justify-between">
          <h1>Dashboard</h1>
          <button className="btn primary" disabled={!bugs} onClick={() => setDialog({})}>
            <Icon name="plus" />New bug
          </button>
        </div>
        <Dashboard bugs={bugs} />
        <section className="panel mt-7" aria-label="Bug reports">
          <div className="toolbar">
            <div className="flex items-center gap-3">
              <h2>Bug reports</h2>
              {bugs && <span className="count" role="status">{visibleBugs.length}<span className="sr-only"> results</span></span>}
              {filtering && <button className="reset" onClick={() => setFilters(emptyFilters)}>Clear filters</button>}
            </div>
            <BugFilters filters={filters} onChange={setFilters} />
          </div>
          {error ? (
            <div className="state" role="alert">
              <h3>Couldn't load bugs</h3><p>{error}</p>
              <button className="btn" onClick={refresh}>Try again</button>
            </div>
          ) : bugs?.length && !visibleBugs.length ? (
            <div className="state">
              <Icon name="search" size={32} />
              <h3>No matching bugs</h3>
              <p>Try a different search or clear the filters.</p>
            </div>
          ) : bugs ? (
            <BugList bugs={visibleBugs} onSelect={id => setDialog({ id })} />
          ) : <div className="state" role="status">Loading bugs…</div>}
        </section>
      </main>
      <div role="status">
        {notice && (
          <div className="fixed bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm whitespace-nowrap text-white shadow-lg">
            <Icon name="resolved" />{notice}
          </div>
        )}
      </div>
      {dialog && (
        <BugDetails id={dialog.id} onClose={() => setDialog(null)}
          onSaved={saveBug} onDeleted={removeBug} />
      )}
    </>
  );
}
