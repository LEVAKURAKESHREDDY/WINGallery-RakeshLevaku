// Simple Gallery test
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Gallery from "../Components/Gallery";

describe("Gallery Component", () => {

  const testToken = "test-token";
  const showMessage = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
    localStorage.setItem("token", testToken);
  });

  test("loads and displays file names", async () => {
    const mockFiles = [
      {
        id: 1,
        fileName: "photo1.jpg",
        contentType: "image/jpeg",
        uploadedBy: "alice",
        uploadedOn: "2025-01-01",
      }
    ];

    // Mock API response
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockFiles
    });

    render(
      <Gallery
        token={testToken}
        role="User"
        userName="alice"
        setMessage={showMessage}
      />
    );

    // Check if file name appears on screen
    expect(await screen.findByText("photo1.jpg")).toBeInTheDocument();
  });
});
