function normalizeBug(bug) {
  if (typeof bug?._id !== 'string' || !/^[a-f\d]{24}$/i.test(bug._id)) {
    throw new Error('Received a bug with an invalid ID. Please refresh.');
  }
  const result = { ...bug };
  for (const field of ['title', 'description', 'priority', 'status']) {
    if (typeof result[field] !== 'string') result[field] = '';
  }
  for (const field of ['createdAt', 'updatedAt']) {
    const value = result[field];
    if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) {
      result[field] = null;
    }
  }
  return result;
}

async function request(path, method = 'GET', body, signal) {
  let response;
  try {
    response = await fetch('/api/bugs' + path, {
      method,
      signal,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error('Could not reach BugTrack. Check your connection and try again.');
  }

  if (method === 'DELETE' && response.status === 204) return;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || 'The server could not complete the request. Please try again.');
  }
  const isList = method === 'GET' && !path;
  if (isList ? !Array.isArray(data) : !data?._id) {
    throw new Error('Unexpected response from BugTrack. Please try again.');
  }
  return isList ? data.map(normalizeBug) : normalizeBug(data);
}

export const listBugs = signal => request('', 'GET', undefined, signal);
export const getBug = (id, signal) => request('/' + id, 'GET', undefined, signal);
export const createBug = fields => request('', 'POST', fields);
export const updateBug = (id, fields) => request('/' + id, 'PATCH', fields);
export const deleteBug = id => request('/' + id, 'DELETE');
