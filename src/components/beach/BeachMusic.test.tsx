import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BeachMusic } from "./BeachMusic";
import song from "@/assets/khaid-for-you.mp3.asset.json";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("Beach soundtrack", () => {
  it("attempts playback on each arrival using the uploaded song on repeat", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    const first = render(<BeachMusic />);
    const audio = first.container.querySelector("audio");
    expect(audio?.getAttribute("src")).toBe(song.url);
    expect(audio?.loop).toBe(true);
    await waitFor(() => expect(play).toHaveBeenCalledTimes(1));
    first.unmount();
    render(<BeachMusic />);
    await waitFor(() => expect(play).toHaveBeenCalledTimes(2));
  });

  it("retries blocked autoplay on the visitor's first interaction", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play")
      .mockRejectedValueOnce(new DOMException("Blocked", "NotAllowedError"))
      .mockResolvedValue();
    render(<BeachMusic />);
    await waitFor(() => expect(play).toHaveBeenCalledTimes(1));
    fireEvent.pointerDown(window);
    await waitFor(() => expect(play).toHaveBeenCalledTimes(2));
  });

  it("lets guests pause without unrelated taps restarting the music, then resume without seeking", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    const view = render(<BeachMusic />);
    const audio = view.container.querySelector("audio");
    if (!audio) throw new Error("Missing audio");
    await waitFor(() => expect(play).toHaveBeenCalledTimes(1));
    audio.currentTime = 35;
    fireEvent.play(audio);
    fireEvent.click(view.getByRole("button", { name: "Pause music" }));
    expect(pause).toHaveBeenCalledTimes(1);
    fireEvent.pause(audio);
    fireEvent.pointerDown(window);
    expect(play).toHaveBeenCalledTimes(1);
    fireEvent.click(view.getByRole("button", { name: "Play For You by Khaid" }));
    await waitFor(() => expect(play).toHaveBeenCalledTimes(2));
    expect(audio.currentTime).toBe(35);
  });

  it("advances to the next uploaded track and wraps to the first", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    const view = render(<BeachMusic tracks={[
      { title: "For You", artist: "Khaid", url: "/first.mp3" },
      { title: "Second", artist: "Guest", url: "/second.mp3" },
    ]} />);
    const audio = view.container.querySelector("audio");
    if (!audio) throw new Error("Missing audio");
    fireEvent.click(view.getByRole("button", { name: "Next song" }));
    expect(audio.getAttribute("src")).toBe("/second.mp3");
    fireEvent.click(view.getByRole("button", { name: "Next song" }));
    expect(audio.getAttribute("src")).toBe("/first.mp3");
  });

  it("moves to the next song automatically when a track finishes", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    const view = render(<BeachMusic tracks={[
      { title: "For You", artist: "Khaid", url: "/first.mp3" },
      { title: "Second", artist: "Guest", url: "/second.mp3" },
    ]} />);
    const audio = view.container.querySelector("audio");
    if (!audio) throw new Error("Missing audio");
    await waitFor(() => expect(play).toHaveBeenCalledTimes(1));
    expect(audio.loop).toBe(false);
    fireEvent.ended(audio);
    expect(audio.getAttribute("src")).toBe("/second.mp3");
    await waitFor(() => expect(play).toHaveBeenCalledTimes(2));
  });
});