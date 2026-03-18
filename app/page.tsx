"use client";

import { useState, useEffect } from "react";
import { socket } from "./socket";

export default function Home() {
  const [timer, setTimer] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [hasStopped, setHasStopped] = useState(false);
  const [holdList, setHoldList] = useState<string[]>([]);

  function startTimer() {
    setIsHolding(true);
    setHasStopped(false);
    socket.emit("start");
    socket.emit("someone_hold");
  }

  function handleRelease() {
    socket.emit("someone_release");
    setIsHolding(false);
  }

  useEffect(() => {
    if (isHolding) {
      window.addEventListener("mouseup", handleRelease);
      window.addEventListener("touchend", handleRelease);

      return () => {
        window.removeEventListener("mouseup", handleRelease);
        window.removeEventListener("touchend", handleRelease);
      };
    }
  }, [isHolding]);

  useEffect(() => {
    socket.on("connect", () => console.log("Connected to server"));
    socket.on("disconnect", () => console.log("Disconnected from server"));
    socket.on("connect_error", (err) =>
      console.log(`connect_error due to ${err.message}`),
    );
    socket.on("timer", (value) => setTimer(value));
    socket.on("holdList", (holdList) => setHoldList(holdList));
    socket.on("stop", (value) => setHasStopped(value));

    socket.connect();

    return () => {
      socket.disconnect();
      socket.off("timer");
      socket.off("connect");
      socket.off("disconnect");
      socket.off("connect_error");
      socket.off("stop");
      socket.off("holdList");
    };
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      {holdList.length > 1 && (
        <p className="mb-4 text-lg text-green-500">
          "Take a rest. Someone is helping you..."
        </p>
      )}
      {hasStopped && (
        <p className="mb-4 text-lg text-red-500">
          Oh no! The streak ended. Timer stopped at {timer} second(s). Try
          again?
        </p>
      )}
      <p className="mb-4 text-lg">{timer} second(s)...</p>
      <button
        className={`rounded-md px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
          holdList.length > 1
            ? "bg-yellow-500 hover:bg-yellow-400 focus-visible:outline-yellow-500"
            : "bg-indigo-600 hover:bg-indigo-500 focus-visible:outline-indigo-600"
        }`}
        onMouseDown={startTimer}
        onTouchStart={startTimer}
        onContextMenu={(e) => e.preventDefault()}
      >
        Hold On
      </button>
    </main>
  );
}
