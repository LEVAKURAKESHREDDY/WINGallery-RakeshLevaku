// src/Components/Upload.test.js
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import Upload from "../Components/Upload";  

describe("Upload Component", () => {
  const testToken = "test-token";
  const showMsg = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
    jest.useFakeTimers();
  });

  test("shows error when wrong file type is uploaded", () => {
    const { container } = render(
      <Upload token={testToken} setMessage={showMsg} />
    );

    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();

    const wrongFile = new File(["dummy"], "file.pdf", {
      type: "application/pdf",
    });

    fireEvent.change(fileInput, { target: { files: [wrongFile] } });

    expect(screen.getByText(/invalid file format/i)).toBeInTheDocument();
  });

  test("accepts valid file and clears previous errors", () => {
    const { container } = render(
      <Upload token={testToken} setMessage={showMsg} />
    );

    const fileInput = container.querySelector('input[type="file"]');

    const wrongFile = new File(["dummy"], "file.pdf", {
      type: "application/pdf",
    });
    fireEvent.change(fileInput, { target: { files: [wrongFile] } });
    expect(screen.getByText(/invalid file format/i)).toBeInTheDocument();

    const validFile = new File(["img"], "photo.jpg", {
      type: "image/jpeg",
    });
    fireEvent.change(fileInput, { target: { files: [validFile] } });

    expect(screen.queryByText(/invalid file format/i)).not.toBeInTheDocument();
  });

  test("uploads file successfully", async () => {
    const { container } = render(
      <Upload token={testToken} setMessage={showMsg} />
    );

    const fileInput = container.querySelector('input[type="file"]');
    const goodFile = new File(["dummy"], "photo.jpg", { type: "image/jpeg" });

    fireEvent.change(fileInput, { target: { files: [goodFile] } });

    global.fetch.mockResolvedValueOnce({
      ok: true,
      text: async () => "",
    });

    fireEvent.click(screen.getByRole("button", { name: /upload/i }));

    await waitFor(() =>
      expect(showMsg).toHaveBeenCalledWith("File uploaded successfully")
    );
  });

  test("shows server error when upload fails", async () => {
    const { container } = render(
      <Upload token={testToken} setMessage={showMsg} />
    );

    const fileInput = container.querySelector('input[type="file"]');
    const file = new File(["dummy"], "photo.jpg", { type: "image/jpeg" });

    fireEvent.change(fileInput, { target: { files: [file] } });

    global.fetch.mockResolvedValueOnce({
      ok: false,
      text: async () => "Server error occurred",
    });

    fireEvent.click(screen.getByRole("button", { name: /upload/i }));

    await waitFor(() =>
      expect(showMsg).toHaveBeenCalledWith("Server error occurred")
    );
  });

  test("reloads the page after clicking Upload", () => {
    const { container } = render(
      <Upload token={testToken} setMessage={showMsg} />
    );

    const fileInput = container.querySelector('input[type="file"]');
    const file = new File(["dummy"], "photo.jpg", { type: "image/jpeg" });

    fireEvent.change(fileInput, { target: { files: [file] } });

    delete window.location;
    window.location = { reload: jest.fn() };

    fireEvent.click(screen.getByRole("button", { name: /upload/i }));

    jest.advanceTimersByTime(1000);

    expect(window.location.reload).toHaveBeenCalled();
  });
});
