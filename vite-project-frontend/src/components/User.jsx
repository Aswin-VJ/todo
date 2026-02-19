import axios from "axios";
import React, { useEffect, useState } from "react";
import TodoItem from "./TodoItem";

const User = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/user", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      })
      .then((response) => {
        console.log("User data:", response.data);
        setData(response.data);
      })
      .catch((error) => {
        console.error("Error fetching user data:", error);
      });
  }, []);

  return (
    <div id="table">
      <h2>all users To-Do List</h2>

      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Description</th>

          </tr>
        </thead>

        <tbody>
          {data.map((todo) => (
            <TodoItem
              key={todo.id || todo.todo_id}
              todo={todo}
              cnt={1}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default User;
