import React, { useCallback, useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api/users";
const INITIAL_FORM = { name: "", email: "", age: "", role: "student" };

function getErrorMessage(error) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

async function readResponse(response) {
  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    try {
      const body = await response.json();
      if (typeof body.message === "string" && body.message.trim()) {
        message = body.message;
      }
    } catch {
      // Keep the HTTP status message when the server does not return JSON.
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  const body = await response.text();
  if (!body) return null;
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="8" r="4" />
    </svg>
  );
}

function App() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await readResponse(await fetch(API_URL));
      const list = Array.isArray(data) ? data : data?.users;
      if (!Array.isArray(list)) {
        throw new Error("The server returned an invalid users list.");
      }
      setUsers(list);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function createUser(event) {
    event.preventDefault();
    setError("");
    setIsCreating(true);
    try {
      await readResponse(
        await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, age: Number(form.age) }),
        }),
      );
      setForm(INITIAL_FORM);
      await loadUsers();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsCreating(false);
    }
  }

  async function deleteUser(user) {
    const userId = user.id ?? user._id;
    if (userId == null) {
      setError("This user cannot be deleted because it has no ID.");
      return;
    }
    setError("");
    setDeletingId(userId);
    try {
      await readResponse(
        await fetch(`${API_URL}/${encodeURIComponent(userId)}`, {
          method: "DELETE",
        }),
      );
      setUsers((current) =>
        current.filter((item) => (item.id ?? item._id) !== userId),
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Pulseworks home">
          <span className="brand-mark">
            <span />
            <span />
            <span />
          </span>
          <span>pulseworks</span>
        </a>
        <div className="topbar-context">
          <span className="context-dot" />
          Admin workspace
        </div>
      </header>

      <div className="page-content">
        <section className="page-heading" aria-labelledby="page-title">
          <div>
            <p className="eyebrow">PEOPLE &amp; ACCESS</p>
            <h1 id="page-title">User management</h1>
            <p className="page-description">
              Create and manage the people in your learning community.
            </p>
          </div>
          <div className="heading-badge">
            <span className="heading-icon">
              <UserIcon />
            </span>
            <span>
              <strong>{users.length}</strong>
              <small>{users.length === 1 ? "user" : "users"} total</small>
            </span>
          </div>
        </section>

        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            {!isLoading && users.length === 0 && (
              <button type="button" className="retry-button" onClick={loadUsers}>
                Try again
              </button>
            )}
          </div>
        )}

        <div className="dashboard-grid">
          <section className="panel form-panel" aria-labelledby="create-title">
            <div className="panel-heading">
              <div className="panel-icon add-icon" aria-hidden="true">
                +
              </div>
              <div>
                <h2 id="create-title">Add new user</h2>
                <p>Enter the details to create a user profile.</p>
              </div>
            </div>

            <form className="user-form" onSubmit={createUser}>
              <label className="field">
                <span>Full name</span>
                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Alex Morgan"
                  autoComplete="name"
                  value={form.name}
                  onChange={updateForm}
                  required
                />
              </label>

              <label className="field">
                <span>Email address</span>
                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={form.email}
                  onChange={updateForm}
                  required
                />
              </label>

              <div className="field-row">
                <label className="field">
                  <span>Age</span>
                  <input
                    type="number"
                    name="age"
                    placeholder="e.g. 21"
                    min="1"
                    max="120"
                    value={form.age}
                    onChange={updateForm}
                    required
                  />
                </label>

                <label className="field">
                  <span>Role</span>
                  <select name="role" value={form.role} onChange={updateForm}>
                    <option value="student">Student</option>
                  </select>
                </label>
              </div>

              <button className="submit-button" type="submit" disabled={isCreating}>
                {isCreating ? "Creating user…" : "Create user"}
                {!isCreating && <span aria-hidden="true">→</span>}
              </button>
            </form>
            <p className="form-note">
              <span aria-hidden="true">✦</span> User details are only shared
              with your workspace.
            </p>
          </section>

          <section className="panel users-panel" aria-labelledby="users-title">
            <div className="users-panel-heading">
              <div className="panel-heading">
                <div className="panel-icon list-icon" aria-hidden="true">
                  <UserIcon />
                </div>
                <div>
                  <h2 id="users-title">All users</h2>
                  <p>Your workspace directory</p>
                </div>
              </div>
              <span className="count-pill">{users.length}</span>
            </div>

            {isLoading ? (
              <div className="list-state" role="status">
                <span className="spinner" />
                Loading users…
              </div>
            ) : users.length === 0 ? (
              <div className="empty-state">
                <div className="empty-art" aria-hidden="true">
                  <UserIcon />
                  <span>+</span>
                </div>
                <h3>No users yet</h3>
                <p>Create your first user with the form to get started.</p>
              </div>
            ) : (
              <div className="user-list">
                {users.map((user, index) => {
                  const userId = user.id ?? user._id ?? `${user.email}-${index}`;
                  const displayName = user.name ?? user.fullName ?? "Unnamed user";
                  const initial = displayName.trim().charAt(0).toUpperCase() || "?";
                  return (
                    <article className="user-row" key={userId}>
                      <div className={`avatar avatar-${index % 5}`}>{initial}</div>
                      <div className="user-details">
                        <h3>{displayName}</h3>
                        <p>{user.email}</p>
                      </div>
                      <div className="user-meta">
                        <span className="role-pill">{user.role ?? "student"}</span>
                        {user.age != null && <span className="user-age">{user.age} yrs</span>}
                      </div>
                      <button
                        type="button"
                        className="delete-button"
                        onClick={() => deleteUser(user)}
                        disabled={deletingId === (user.id ?? user._id)}
                        aria-label={`Delete ${displayName}`}
                        title={`Delete ${displayName}`}
                      >
                        {deletingId === (user.id ?? user._id) ? (
                          <span className="spinner small-spinner" />
                        ) : (
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" />
                          </svg>
                        )}
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <footer className="page-footer">
          <span>Pulseworks</span>
          <span>Simple tools for a thriving community.</span>
        </footer>
      </div>
    </main>
  );
}

export default App;
