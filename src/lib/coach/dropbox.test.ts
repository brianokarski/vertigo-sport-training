import { describe, it, expect, vi, beforeEach } from "vitest";
import { CoachDropbox } from "./dropbox";

const mockFilesDownload = vi.fn();
const mockFilesUpload = vi.fn();
const mockFilesListFolder = vi.fn();
vi.mock("dropbox", () => ({
  Dropbox: vi.fn(function () {
    return {
      filesDownload: mockFilesDownload,
      filesUpload: mockFilesUpload,
      filesListFolder: mockFilesListFolder,
    };
  }),
}));

describe("CoachDropbox", () => {
  beforeEach(() => {
    mockFilesDownload.mockReset();
    mockFilesUpload.mockReset();
    mockFilesListFolder.mockReset();
  });

  const env = {
    dropboxRefreshToken: "rt",
    dropboxAppKey: "ak",
    dropboxAppSecret: "as",
    coachRoot: "/Coach",
  };

  it("download returns string content for text file", async () => {
    mockFilesDownload.mockResolvedValue({
      result: { fileBlob: new Blob(["hello world"], { type: "text/plain" }) },
    });
    const dbx = new CoachDropbox(env);
    const text = await dbx.download("/Coach/profile.md");
    expect(text).toBe("hello world");
    expect(mockFilesDownload).toHaveBeenCalledWith({ path: "/Coach/profile.md" });
  });

  it("upload sends contents with overwrite mode", async () => {
    mockFilesUpload.mockResolvedValue({ result: {} });
    const dbx = new CoachDropbox(env);
    await dbx.upload("/Coach/profile.md", "new content");
    expect(mockFilesUpload).toHaveBeenCalledWith({
      path: "/Coach/profile.md",
      contents: "new content",
      mode: { ".tag": "overwrite" },
      autorename: false,
      mute: true,
    });
  });

  it("append concatenates existing content with separator", async () => {
    mockFilesDownload.mockResolvedValue({
      result: { fileBlob: new Blob(["line one\n"]) },
    });
    mockFilesUpload.mockResolvedValue({ result: {} });
    const dbx = new CoachDropbox(env);
    await dbx.append("/Coach/data/log.jsonl", "line two\n");
    expect(mockFilesUpload).toHaveBeenCalledWith(
      expect.objectContaining({
        path: "/Coach/data/log.jsonl",
        contents: "line one\nline two\n",
      })
    );
  });

  it("append creates file if it does not exist", async () => {
    mockFilesDownload.mockRejectedValue({ status: 409, error: { error_summary: "path/not_found" } });
    mockFilesUpload.mockResolvedValue({ result: {} });
    const dbx = new CoachDropbox(env);
    await dbx.append("/Coach/data/new.jsonl", "first line\n");
    expect(mockFilesUpload).toHaveBeenCalledWith(
      expect.objectContaining({ contents: "first line\n" })
    );
  });

  it("listFolder returns names only", async () => {
    mockFilesListFolder.mockResolvedValue({
      result: {
        entries: [
          { name: "a.csv", ".tag": "file" },
          { name: "b.csv", ".tag": "file" },
          { name: "subdir", ".tag": "folder" },
        ],
        has_more: false,
      },
    });
    const dbx = new CoachDropbox(env);
    const names = await dbx.listFolder("/Coach/lifting");
    expect(names).toEqual(["a.csv", "b.csv"]);
  });
});
