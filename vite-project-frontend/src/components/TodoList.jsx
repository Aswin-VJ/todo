// TodoList.jsx
import React from "react";
import TodoItem from "./TodoItem";

function TodoList({ todos, deleteTodo, editTodo, readOnly }) {
  return (
    <div id="table">
      <h2>To-Do List</h2>

      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Description</th>
            <th>DELETE</th>
            <th>EDIT</th>
          </tr>
        </thead>

        <tbody>
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              deleteTodo={deleteTodo}
              editTodo={editTodo}
              readOnly={readOnly}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TodoList;
