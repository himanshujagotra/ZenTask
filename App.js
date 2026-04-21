import { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

function App() {
  const [page, setPage] = useState("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loggedUser, setLoggedUser] = useState("");

  const [tasks, setTasks] = useState([]);

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [deadline, setDeadline] = useState("");

  // 🔐 SIGNUP (store name + email)
  const signup = () => {
    const userData = {
      name,
      email,
      password
    };

    localStorage.setItem(email, JSON.stringify(userData));

    alert("Signup successful");
    setPage("login");
  };

  // 🔐 LOGIN (fetch name)
  const login = () => {
    const data = localStorage.getItem(email);

    if (!data) {
      alert("User not found");
      return;
    }

    const userData = JSON.parse(data);

    if (userData.password === password) {
      setLoggedUser(userData.name); // 👈 THIS IS IMPORTANT
      setPage("dashboard");
    } else {
      alert("Invalid password");
    }
  };

  // ➕ ADD TASK
  const addTask = () => {
    const newTask = {
      title,
      desc,
      deadline,
      done: false
    };

    setTasks([...tasks, newTask]);
    setTitle("");
    setDesc("");
    setDeadline("");
  };

  const toggleTask = (index) => {
    const newTasks = [...tasks];
    newTasks[index].done = !newTasks[index].done;
    setTasks(newTasks);
  };

  const deleteTask = (index) => {
    setTasks(tasks.filter((_, i) => i !== index));
  };

  // 🔐 LOGIN UI
  if (page === "login") {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2>Login</h2>

          <input
            placeholder="Email"
            style={styles.input}
            onChange={e => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            style={styles.input}
            onChange={e => setPassword(e.target.value)}
          />

          <button style={styles.button} onClick={login}>Login</button>

          <p style={styles.link} onClick={() => setPage("signup")}>
            Create account
          </p>
        </div>
      </div>
    );
  }

  // 🔐 SIGNUP UI
  if (page === "signup") {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2>Signup</h2>

          <input
            placeholder="Full Name"
            style={styles.input}
            onChange={e => setName(e.target.value)}
          />

          <input
            placeholder="Email"
            style={styles.input}
            onChange={e => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            style={styles.input}
            onChange={e => setPassword(e.target.value)}
          />

          <button style={styles.button} onClick={signup}>Signup</button>

          <p style={styles.link} onClick={() => setPage("login")}>
            Back to login
          </p>
        </div>
      </div>
    );
  }

  // 📊 DASHBOARD
  return (
    <div style={styles.dashboard}>
      <h2>Welcome, {loggedUser} 👋</h2>

      <div style={styles.taskBox}>
        <input
          placeholder="Task Title"
          style={styles.input}
          value={title}
          onChange={e => setTitle(e.target.value)}
        />

        <textarea
          placeholder="Task Description"
          style={styles.input}
          value={desc}
          onChange={e => setDesc(e.target.value)}
        />

        <input
          type="datetime-local"
          style={styles.input}
          value={deadline}
          onChange={e => setDeadline(e.target.value)}
        />

        <button style={styles.button} onClick={addTask}>Add Task</button>
      </div>

      {tasks.map((t, i) => (
        <div key={i} style={styles.taskCard}>
          <h4 style={{ textDecoration: t.done ? "line-through" : "none" }}>
            {t.title}
          </h4>
          <p>{t.desc}</p>
          <small>⏰ {t.deadline}</small>

          <div style={{ marginTop: 10 }}>
            <button onClick={() => toggleTask(i)} style={styles.smallBtn}>
              {t.done ? "Undo" : "Complete"}
            </button>

            <button onClick={() => deleteTask(i)} style={styles.deleteBtn}>
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// 🎨 DARK STYLES
const styles = {
  container: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#0f172a"
  },
  card: {
    background: "#1e293b",
    padding: 30,
    borderRadius: 10,
    width: 300,
    color: "white",
    boxShadow: "0 0 20px rgba(0,0,0,0.5)"
  },
  input: {
    width: "100%",
    margin: "10px 0",
    padding: 10,
    borderRadius: 5,
    border: "none",
    background: "#334155",
    color: "white"
  },
  button: {
    width: "100%",
    padding: 10,
    background: "#3b82f6",
    border: "none",
    color: "white",
    borderRadius: 5
  },
  link: {
    marginTop: 10,
    color: "#38bdf8",
    cursor: "pointer"
  },
  dashboard: {
    padding: 30,
    background: "#0f172a",
    minHeight: "100vh",
    color: "white"
  },
  taskBox: {
    background: "#1e293b",
    padding: 20,
    borderRadius: 10,
    marginBottom: 20
  },
  taskCard: {
    background: "#1e293b",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10
  },
  smallBtn: {
    marginRight: 10,
    padding: "5px 10px",
    background: "#22c55e",
    border: "none",
    color: "white",
    borderRadius: 5
  },
  deleteBtn: {
    padding: "5px 10px",
    background: "#ef4444",
    border: "none",
    color: "white",
    borderRadius: 5
  }
};

export default App;