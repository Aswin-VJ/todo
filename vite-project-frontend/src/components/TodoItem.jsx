// TodoItem.jsx
import React from "react";

function TodoItem({
  todo = {},
  deleteTodo = () => { },
  editTodo = () => { },
  cnt = 0,
  readOnly = false,
}) {
  return (
    <tr>
      <td>{todo.title}</td>
      <td>{todo.description}</td>

      {!readOnly && cnt === 0 && (
        <>
          <td>
            <button
              onClick={() => deleteTodo(todo.id || todo.todo_id)}
              style={{ backgroundColor: "red", color: "white" }}
            >
              DELETE
            </button>
          </td>

          <td>
            <button
              onClick={() => editTodo(todo.id || todo.todo_id)}
              style={{ backgroundColor: "blue", color: "white" }}
            >
              EDIT
            </button>
          </td>
        </>
      )}
    </tr>
  );
}

export default TodoItem;
