import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import FileCard from "../Components/Filecard";

describe("FileCard Tests", () => {
  const testFile = {
    id: 123,
    fileName: "image.jpg",
    contentType: "image/jpeg",
    uploadedBy: "alice",
    uploadedOn: "2025-01-01T00:00:00Z",
  };

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
    localStorage.setItem("token", "test-token");
  });

  test("shows file information on screen", () => {
    render(<FileCard file={testFile} role="User" onDelete={() => {}} />);

    expect(screen.getByText("image.jpg")).toBeInTheDocument();
    expect(screen.getByText(/type:/i)).toBeInTheDocument();

    expect(screen.getByText(/by:\s*alice/i)).toBeInTheDocument();
  });

  test("runs onDelete when delete is clicked", () => {
    const deleteFn = jest.fn();

    render(<FileCard file={testFile} role="User" onDelete={deleteFn} />);

    fireEvent.click(screen.getByText(/delete/i));

    expect(deleteFn).toHaveBeenCalledWith(123);
  });
});
