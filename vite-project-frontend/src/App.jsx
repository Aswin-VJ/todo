import React, { useState, useEffect } from "react";
import axios from "axios";
import TodoMain from "./components/TodoMain";
import LoginPage from "./components/LoginPage";
import RegisterPage from "./components/RegisterPage";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import "./App.css";

/* ---------------- AUTH CHECK ---------------- */
const isAuthenticated = () => {
  return Boolean(localStorage.getItem("authToken"));
};

function App() {
  /* ---------------- STATE ---------------- */
  const [popup, setPopup] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    id: null, // ✅ frontend id (mapped from todo_id)
  });
  const [data, setData] = useState([]);

  /* ---------------- FETCH TODOS ---------------- */
  useEffect(() => {
    if (!isAuthenticated()) return;

    axios
      .get("http://localhost:5000/api/todos", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      })
      .then((response) => {
        // ✅ Normalize backend todo_id → frontend id
        const todos = response.data.map((todo) => ({
          id: todo.todo_id,
          title: todo.title,
          description: todo.description,
        }));
        console.log("Fetched todos:", todos);
        setData(todos);
      })
      .catch((error) => {
        console.error("Error fetching todos:", error);
      });
  }, []);

  /* ---------------- FORM HANDLING ---------------- */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  /* ---------------- SAVE (CREATE / UPDATE) ---------------- */
  const saveTodo = () => {
    const { title, description, id } = formData;

    if (!title || !description) {
      alert("Please enter both title and description");
      return;
    }

    const todoData = { title, description };

    // 🔹 UPDATE
    if (id) {
      axios
        .put(`http://localhost:5000/api/todos/${id}`, todoData, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        })
        .then(() => {
          setData((prev) =>
            prev.map((todo) =>
              todo.id === id ? { ...todo, ...todoData } : todo
            )
          );
          closePopup();
        })
        .catch((error) => {
          console.error("Error updating todo:", error);
          alert("Error updating todo");
        });
    }
    // 🔹 CREATE
    else {
      axios
        .post("http://localhost:5000/api/todos", todoData, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        })
        .then((response) => {
          setData((prev) => [
            ...prev,
            { id: response.data.todoId, ...todoData },
          ]);
          closePopup();
        })
        .catch((error) => {
          console.error("Error creating todo:", error);
          alert("Error creating todo");
        });
    }
  };

  /* ---------------- POPUP ---------------- */
  const closePopup = () => {
    setPopup(false);
    setFormData({ title: "", description: "", id: null });
  };

  /* ---------------- DELETE ---------------- */
  const deleteTodo = (id) => {
    axios
      .delete(`http://localhost:5000/api/todos/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      })
      .then(() => {
        setData((prev) => prev.filter((todo) => todo.id !== id));
      })
      .catch((error) => {
        console.error("Error deleting todo:", error);
        alert("Error deleting todo");
      });
  };

  /* ---------------- FRIENDS ---------------- */
  const friendsRequest = () => {
    axios.put("http://localhost:5000/api/friends", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
    });
    
  }
  /* ---------------- EDIT ---------------- */
  const editTodo = (id) => {
    const todo = data.find((t) => t.id === id);
    if (!todo) {
      console.error("Todo not found");
      return;
    }
    setFormData(todo);
    setPopup(true);
  };

  /* ---------------- ROUTES ---------------- */
  return (
    <Router>
      <Routes>
        <Route
          path="/todos"
          element={
            isAuthenticated() ? (
              <TodoMain
                data={data}
                popup={popup}
                setPopup={setPopup}
                formData={formData}
                handleInputChange={handleInputChange}
                saveTodo={saveTodo}
                closePopup={closePopup}
                deleteTodo={deleteTodo}
                editTodo={editTodo}
              />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route path="/" element={
            isAuthenticated() ? (
              <TodoMain
                data={data}
                popup={popup}
                setPopup={setPopup}
                formData={formData}
                handleInputChange={handleInputChange}
                saveTodo={saveTodo}
                closePopup={closePopup}
                deleteTodo={deleteTodo}
                editTodo={editTodo}
              />
            ) : (
              <Navigate to="/login" />
            )
          } />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Routes>
    </Router>
  );
}

export default App;
