// RegisterPage.jsx
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function RegisterPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    // Debugging: Log the username and password before making the request
    console.log("Username:", username);
    console.log("Password:", password);

    // Log the data being sent in the POST request
    const requestData = { username, password };
    console.log("Sending registration data:", requestData);

    axios
      .post("http://localhost:5000/api/register", requestData)
      .then((response) => {
        // Log success response
        console.log("Registration successful:", response.data);
        navigate("/login"); // Navigate to login page after successful registration
      })
      .catch((error) => {
        // Log error response
        console.error("Register error:", error);
        alert("Registration failed");
      });
  };

  return (
    <div>
      <h2>Register</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">Register</button>
      </form>
    </div>
  );
}

export default RegisterPage;
