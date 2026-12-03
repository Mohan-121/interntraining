import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const EMPTY_FORM = { name: "", email: "", age: "", role: "student" };
const EMPTY_AUTH_FORM = { fullName: "", email: "", age: "", password: "" };

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

function getStudentId(student) {
  return student._id ?? student.id;
}

function getStudentName(student) {
  return student.name ?? student.fullName ?? "Unnamed student";
}

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.message ||
    "Something went wrong while contacting the server."
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState(EMPTY_AUTH_FORM);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [students, setStudents] = useState([]);
  const imageInputRef = useRef(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  const isFaculty = user?.role === "faculty";

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const response = await api.get("/auth/me");
        if (isMounted) setUser(response.data.user);
      } catch (sessionError) {
        if (isMounted && sessionError.response?.status !== 401) {
          setError(
            `${getErrorMessage(sessionError)} Make sure the API server is running at ${API_URL}.`,
          );
        }
      } finally {
        if (isMounted) setAuthLoading(false);
      }
    }

    restoreSession();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedImage) return undefined;

    const objectUrl = URL.createObjectURL(selectedImage);
    setImagePreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedImage]);

  useEffect(() => {
    if (!user) {
      setStudents([]);
      setIsLoading(false);
      return undefined;
    }

    let isMounted = true;

    async function loadStudents() {
      setIsLoading(true);
      try {
        const response = await api.get("/users");
        const loadedStudents = Array.isArray(response.data)
          ? response.data
          : response.data?.users;
        if (!Array.isArray(loadedStudents)) {
          throw new Error("The server returned an invalid student list.");
        }
        if (isMounted) setStudents(loadedStudents);
      } catch (loadError) {
        if (isMounted) {
          setError(
            loadError.response?.status === 401
              ? "Your session expired. Please sign in again."
              : getErrorMessage(loadError),
          );
          if (loadError.response?.status === 401) setUser(null);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadStudents();
    return () => {
      isMounted = false;
    };
  }, [user]);

  function handleAuthChange(event) {
    const { name, value } = event.target;
    setAuthForm((current) => ({ ...current, [name]: value }));
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setError("");
    setIsAuthenticating(true);

    const isRegistering = authMode === "register";
    const payload = {
      email: authForm.email.trim(),
      password: authForm.password,
    };
    if (isRegistering) {
      payload.fullName = authForm.fullName.trim();
      payload.age = Number(authForm.age);
    }

    try {
      const response = await api.post(
        isRegistering ? "/auth/register" : "/auth/login",
        payload,
      );
      setUser(response.data.user);
      setAuthForm(EMPTY_AUTH_FORM);
    } catch (authError) {
      setError(getErrorMessage(authError));
    } finally {
      setIsAuthenticating(false);
    }
  }

  async function handleLogout() {
    setError("");
    setIsLoggingOut(true);
    try {
      await api.post("/auth/logout");
      setUser(null);
      setStudents([]);
      resetForm();
    } catch (logoutError) {
      setError(getErrorMessage(logoutError));
    } finally {
      setIsLoggingOut(false);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError("The image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setError("");
    setSelectedImage(file);
  }

  function resetForm() {
    setFormData(EMPTY_FORM);
    setSelectedImage(null);
    setImagePreview("");
    setEditingId(null);
    if (imageInputRef.current) imageInputRef.current.value = "";
  }

  function handleEdit(student) {
    setFormData({
      name: student.name ?? student.fullName ?? "",
      email: student.email ?? "",
      age: student.age == null ? "" : String(student.age),
      role: student.role ?? "student",
    });
    setSelectedImage(null);
    setImagePreview(student.imageUrl ?? "");
    setEditingId(getStudentId(student));
    if (imageInputRef.current) imageInputRef.current.value = "";
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!isFaculty) return;

    setError("");
    setIsSaving(true);

    const payload = new FormData();
    payload.append("name", formData.name.trim());
    payload.append("email", formData.email.trim());
    payload.append("age", formData.age);
    payload.append("role", formData.role);
    if (selectedImage) payload.append("image", selectedImage);

    try {
      const response = editingId
        ? await api.put(`/users/${encodeURIComponent(editingId)}`, payload)
        : await api.post("/users", payload);
      const savedStudent = response.data?.user ?? response.data;

      if (editingId) {
        setStudents((current) =>
          current.map((student) =>
            getStudentId(student) === editingId ? savedStudent : student,
          ),
        );
      } else {
        setStudents((current) => [savedStudent, ...current]);
      }
      resetForm();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
      if (saveError.response?.status === 401) setUser(null);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(student) {
    const id = getStudentId(student);
    if (id == null) {
      setError("This student cannot be deleted because the server did not provide an ID.");
      return;
    }

    setError("");
    setDeletingId(id);
    try {
      await api.delete(`/users/${encodeURIComponent(id)}`);
      setStudents((current) =>
        current.filter((item) => getStudentId(item) !== id),
      );
      if (editingId === id) resetForm();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
      if (deleteError.response?.status === 401) setUser(null);
    } finally {
      setDeletingId(null);
    }
  }

  if (authLoading) {
    return (
      <main className="auth-shell">
        <div className="panel directory-state" role="status">Checking your session...</div>
      </main>
    );
  }

  if (!user) {
    const isRegistering = authMode === "register";
    return (
      <main className="auth-shell">
        <a className="brand auth-brand" href="/" aria-label="Campus directory home">
          <span className="brand-mark" aria-hidden="true">P</span>
          <span>Campus<span className="brand-light">Directory</span></span>
        </a>
        <section className="panel auth-panel" aria-labelledby="auth-title">
          <p className="section-kicker">{isRegistering ? "CREATE YOUR ACCOUNT" : "WELCOME BACK"}</p>
          <h1 id="auth-title">{isRegistering ? "Join your campus." : "Sign in to continue."}</h1>
          <p className="auth-copy">
            {isRegistering
              ? "Create an account to access the campus directory."
              : "Your campus directory is ready when you are."}
          </p>

          <form onSubmit={handleAuthSubmit}>
            {isRegistering && (
              <>
                <label htmlFor="fullName">Full name</label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  minLength="3"
                  value={authForm.fullName}
                  onChange={handleAuthChange}
                  required
                />
                <label htmlFor="age">Age</label>
                <input
                  id="age"
                  name="age"
                  type="number"
                  min="1"
                  max="120"
                  value={authForm.age}
                  onChange={handleAuthChange}
                  required
                />
              </>
            )}
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={authForm.email}
              onChange={handleAuthChange}
              required
            />
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={isRegistering ? "new-password" : "current-password"}
              minLength="8"
              maxLength="72"
              value={authForm.password}
              onChange={handleAuthChange}
              required
            />

            {error && <p className="error-message" role="alert">{error}</p>}
            <button className="primary-button" type="submit" disabled={isAuthenticating}>
              {isAuthenticating
                ? "Please wait..."
                : isRegistering ? "Create account" : "Sign in"}
              {!isAuthenticating && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="auth-switch">
            {isRegistering ? "Already have an account?" : "New to the directory?"}
            {" "}
            <button
              type="button"
              onClick={() => {
                setAuthMode(isRegistering ? "login" : "register");
                setAuthForm(EMPTY_AUTH_FORM);
                setError("");
              }}
            >
              {isRegistering ? "Sign in" : "Create an account"}
            </button>
          </p>
          <p className="form-note">Passwords are hashed before they are stored.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Campus directory home">
          <span className="brand-mark" aria-hidden="true">P</span>
          <span>Campus<span className="brand-light">Directory</span></span>
        </a>
        <div className="account-controls">
          <span className="account-name">
            {user.fullName}
            <span className={`role-badge ${isFaculty ? "faculty-badge" : "student-badge"}`}>
              {user.role}
            </span>
          </span>
          <button
            className="logout-button"
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </header>

      <section className="intro" aria-labelledby="page-title">
        <p className="eyebrow">STUDENT DIRECTORY</p>
        <h1 id="page-title">People make a campus.</h1>
        <p className="intro-copy">
          {isFaculty
            ? "Create, update, and manage student profiles in one place."
            : "Browse the campus directory using your secure account."}
        </p>
      </section>

      <div className="content-grid">
        {isFaculty ? (
          <section className="panel form-panel" aria-labelledby="form-title">
            <div className="panel-heading">
              <div>
                <p className="section-kicker">{editingId ? "UPDATE PROFILE" : "GET STARTED"}</p>
                <h2 id="form-title">{editingId ? "Edit student" : "Add a student"}</h2>
              </div>
              <span className="heading-icon" aria-hidden="true">{editingId ? "E" : "+"}</span>
            </div>

            <form onSubmit={handleSubmit}>
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter student's name"
                autoComplete="name"
                minLength="3"
                value={formData.name}
                onChange={handleChange}
                required
              />
              <label htmlFor="student-email">Email address</label>
              <input
                id="student-email"
                name="email"
                type="email"
                placeholder="Enter student's email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <label htmlFor="student-age">Age</label>
              <input
                id="student-age"
                name="age"
                type="number"
                min="1"
                max="120"
                placeholder="Enter age"
                value={formData.age}
                onChange={handleChange}
                required
              />
              <label htmlFor="image">Profile image</label>
              <input
                id="image"
                className="image-input"
                ref={imageInputRef}
                name="image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
              {imagePreview && (
                <div className="image-preview">
                  <img src={imagePreview} alt="Student profile preview" />
                  <span>{selectedImage ? selectedImage.name : "Current profile image"}</span>
                </div>
              )}
              {error && <p className="error-message" role="alert">{error}</p>}
              <button className="primary-button" type="submit" disabled={isSaving}>
                {isSaving
                  ? editingId ? "Saving changes..." : "Adding student..."
                  : editingId ? "Save changes" : "Add student"}
                {!isSaving && <span aria-hidden="true">→</span>}
              </button>
              {editingId && (
                <button
                  className="cancel-button"
                  type="button"
                  onClick={resetForm}
                  disabled={isSaving}
                >
                  Cancel editing
                </button>
              )}
              <p className="form-note">
                Images must be 5 MB or smaller. Directory changes require faculty access.
              </p>
            </form>
          </section>
        ) : (
          <section className="panel access-panel">
            <span className="heading-icon" aria-hidden="true">✓</span>
            <h2>Read-only access</h2>
            <p>Faculty accounts can add, edit, or remove directory profiles.</p>
          </section>
        )}

        <section className="panel users-panel" aria-labelledby="students-title">
          <div className="panel-heading users-heading">
            <div>
              <p className="section-kicker">YOUR DIRECTORY</p>
              <h2 id="students-title">All students</h2>
            </div>
            <span className="user-count">
              {students.length} {students.length === 1 ? "STUDENT" : "STUDENTS"}
            </span>
          </div>

          {error && !isFaculty && <p className="error-message" role="alert">{error}</p>}
          {isLoading ? (
            <div className="directory-state" role="status">Loading students...</div>
          ) : students.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">○</span>
              <h3>No students yet</h3>
              <p>Add your first student profile using the faculty account.</p>
            </div>
          ) : (
            <ul className="user-list">
              {students.map((student, index) => {
                const id = getStudentId(student);
                const name = getStudentName(student);
                const role = student.role ?? "student";
                return (
                  <li
                    className="user-card"
                    key={id ?? student.email ?? `${name}-${index}`}
                  >
                    {student.imageUrl ? (
                      <img className="avatar profile-image" src={student.imageUrl} alt={`${name}'s profile`} />
                    ) : (
                      <span className="avatar" aria-hidden="true">
                        {name.trim().charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div className="user-details">
                      <h3>{name}</h3>
                      <p>{student.email}</p>
                      <div className="user-meta">
                        {student.age != null && <span>{student.age} years</span>}
                        <span className={`role-badge ${role === "faculty" ? "faculty-badge" : "student-badge"}`}>
                          {role}
                        </span>
                      </div>
                    </div>
                    {isFaculty && (
                      <div className="card-actions">
                        <button
                          className="edit-button"
                          type="button"
                          onClick={() => handleEdit(student)}
                          aria-label={`Edit ${name}`}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-button"
                          type="button"
                          onClick={() => handleDelete(student)}
                          disabled={deletingId === id}
                          aria-label={`Delete ${name}`}
                        >
                          {deletingId === id ? "..." : "Delete"}
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <footer className="page-footer">
        <span>Campus Directory</span>
        <span>Connected to the secure user service.</span>
      </footer>
    </main>
  );
}

export default App;
