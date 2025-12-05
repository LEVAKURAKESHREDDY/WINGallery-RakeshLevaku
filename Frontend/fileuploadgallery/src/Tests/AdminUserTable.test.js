// src/Tests/AdminUserTable.test.js
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import AdminUserTable from "../Components/AdminUserTable";

describe("AdminUserTable Simple Tests", () => {
  const token = "test-token";
  const showMsg = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test("loads and shows users", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        { id: 1, userName: "alice", email: "a@test.com", password: "p1", role: "User" },
        { id: 2, userName: "bob", email: "b@test.com", password: "p2", role: "Admin" },
      ],
    });

    render(<AdminUserTable token={token} setMessage={showMsg} />);

    expect(await screen.findByText("alice")).toBeInTheDocument();
    expect(screen.getByText("bob")).toBeInTheDocument();
  });

  test("search filters users", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        { id: 1, userName: "alice", email: "a@test.com", password: "p1", role: "User" },
        { id: 2, userName: "bob", email: "b@test.com", password: "p2", role: "Admin" },
      ],
    });

    render(<AdminUserTable token={token} setMessage={showMsg} />);
    await screen.findByText("alice");

    fireEvent.change(screen.getByPlaceholderText(/search by username/i), {
      target: { value: "ali" },
    });

    expect(screen.getByText("alice")).toBeInTheDocument();
    expect(screen.queryByText("bob")).not.toBeInTheDocument();
  });

  test("shows uploads when clicking view", async () => {
    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          { id: 1, userName: "alice", email: "a@test.com", password: "p1", role: "User" },
        ],
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          photos: [{ id: 10, fileName: "photo1.jpg" }],
        }),
      });

    render(<AdminUserTable token={token} setMessage={showMsg} />);
    await screen.findByText("alice");

    fireEvent.click(screen.getByRole("button", { name: /view/i }));

    expect(await screen.findByText(/photo1\.jpg/i)).toBeInTheDocument();
  });

  test("updates user info", async () => {
    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          {
            id: 1,
            userName: "alice",
            email: "a@test.com",
            password: "p1",
            role: "User",
          },
        ],
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          id: 1,
          userName: "newname",
          email: "new@test.com",
          password: "p1",
          role: "User",
        }),
      });

    render(<AdminUserTable token={token} setMessage={showMsg} />);
    await screen.findByText("alice");

    fireEvent.click(screen.getByRole("button", { name: /update/i }));

    await screen.findByText(/edit user/i);
    const allInputs = screen.getAllByRole("textbox");
    const usernameInput = allInputs[1];
    fireEvent.change(usernameInput, { target: { value: "newname" } });

    // click Save
    fireEvent.click(screen.getByRole("button", { name: /save/i }));

    await waitFor(() =>
      expect(showMsg).toHaveBeenCalledWith("User updated successfully")
    );

  });

  test("deletes a user", async () => {
    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          { id: 1, userName: "alice", email: "a@test.com", password: "p1", role: "User" },
        ],
      })
      .mockResolvedValueOnce({
        status: 204,
      });

    jest.spyOn(window, "confirm").mockReturnValue(true);

    render(<AdminUserTable token={token} setMessage={showMsg} />);
    await screen.findByText("alice");

    fireEvent.click(screen.getByRole("button", { name: /delete/i }));

    await waitFor(() =>
      expect(showMsg).toHaveBeenCalledWith("User deleted")
    );

    window.confirm.mockRestore();
  });

  test("shows error when user load fails", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
    });

    render(<AdminUserTable token={token} setMessage={showMsg} />);

    await waitFor(() =>
      expect(showMsg).toHaveBeenCalledWith("Failed to load users")
    );
  });
});
