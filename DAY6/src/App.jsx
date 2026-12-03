import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/users";
const EMPTY_FORM = { fullName: "", email: "", age: "" };

function getUserId(user) {
  return user.id ?? user._id;
}

function getUserName(user) {
  return user.fullName ?? user.name ?? "Unnamed user";
}

async function readUsers(response) {
  if (!response.ok) {
    throw new Error(`Could not load users (${response.status}).`);
  }

  const data = await response.json();
  const users = Array.isArray(data) ? data : data.users;
  if (!Array.isArray(users)) {
    throw new Error("The server returned an invalid user list.");
  }
  return users;
}

function App() {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadUsers() {
      try {
        const response = await fetch(API_URL);
        const loadedUsers = await readUsers(response);
        if (isMounted) setUsers(loadedUsers);
      } catch (loadError) {
        if (isMounted) {
          setError(
            `${loadError.message} Make sure the API server is running at ${API_URL}.`,
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadUsers();
    return () => {
      isMounted = false;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsCreating(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          age: Number(formData.age),
          role: "student",
        }),
      });

      if (!response.ok) {
        throw new Error(`Could not create user (${response.status}).`);
      }

      const createdUser = await response.json();
      const newUser = createdUser.user ?? createdUser;
      setUsers((current) => [newUser, ...current]);
      setFormData(EMPTY_FORM);
    } catch (createError) {
      setError(createError.message);
    } finally {
      setIsCreating(false);
    }
  }

  async function handleDelete(user) {
    const id = getUserId(user);
    if (id == null) {
      setError("This user cannot be deleted because the server did not provide an ID.");
      return;
    }

    setError("");
    setDeletingId(id);
    try {
      const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error(`Could not delete user (${response.status}).`);
      }
      setUsers((current) => current.filter((item) => getUserId(item) !== id));
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Campus directory home">
          <span className="brand-mark" aria-hidden="true">P</span>
          <span>Campus<span className="brand-light">Directory</span></span>
        </a>
        <span className="topbar-label">USER MANAGEMENT</span>
      </header>

      <section className="intro" aria-labelledby="page-title">
        <p className="eyebrow">STUDENT DIRECTORY</p>
        <h1 id="page-title">People make a campus.</h1>
        <p className="intro-copy">
          Add students to your directory and keep everyone’s details in one place.
        </p>
      </section>

      <div className="content-grid">
        <section className="panel form-panel" aria-labelledby="form-title">
          <div className="panel-heading">
            <div>
              <p className="section-kicker">GET STARTED</p>
              <h2 id="form-title">Add a new user</h2>
            </div>
            <span className="heading-icon" aria-hidden="true">＋</span>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="fullName">Full name</label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="Enter your name"
              autoComplete="name"
              value={formData.fullName}
              onChange={handleChange}
              required
            />

            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <div className="field-row">
              <div>
                <label htmlFor="age">Age</label>
                <input
                  id="age"
                  name="age"
                  type="number"
                  min="1"
                  max="120"
                  placeholder="Enter age"
                  value={formData.age}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label htmlFor="role">Role</label>
                <div className="role-field" id="role">
                  <span className="role-dot" aria-hidden="true" />
                  Student
                  <span className="role-lock" aria-label="Role is fixed">FIXED</span>
                </div>
              </div>
            </div>

            {error && <p className="error-message" role="alert">{error}</p>}

            <button className="primary-button" type="submit" disabled={isCreating}>
              {isCreating ? "Creating user…" : "Create user"}
              {!isCreating && <span aria-hidden="true">→</span>}
            </button>
            <p className="form-note">Your details will be added to the student directory.</p>
          </form>
        </section>

        <section className="panel users-panel" aria-labelledby="users-title">
          <div className="panel-heading users-heading">
            <div>
              <p className="section-kicker">YOUR DIRECTORY</p>
              <h2 id="users-title">All users</h2>
            </div>
            <span className="user-count">{users.length} {users.length === 1 ? "USER" : "USERS"}</span>
          </div>

          {isLoading ? (
            <div className="directory-state" role="status">Loading users…</div>
          ) : users.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">◎</span>
              <h3>No users yet</h3>
              <p>Create your first student profile using the form.</p>
            </div>
          ) : (
            <ul className="user-list">
              {users.map((user, index) => {
                const id = getUserId(user);
                return (
                  <li className="user-card" key={id ?? user.email ?? `${getUserName(user)}-${index}`}>
                    <span className="avatar" aria-hidden="true">
                      {getUserName(user).trim().charAt(0).toUpperCase()}
                    </span>
                    <div className="user-details">
                      <h3>{getUserName(user)}</h3>
                      <p>{user.email}</p>
                      <div className="user-meta">
                        <span>{user.age} years</span>
                        <span className="student-badge">Student</span>
                      </div>
                    </div>
                    <button
                      className="delete-button"
                      type="button"
                      onClick={() => handleDelete(user)}
                      disabled={deletingId === id}
                      aria-label={`Delete ${getUserName(user)}`}
                    >
                      {deletingId === id ? "…" : "Delete"}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <footer className="page-footer">
        <span>Campus Directory</span>
        <span>Built for better connections.</span>
      </footer>
    </main>
  );
}

export default App;