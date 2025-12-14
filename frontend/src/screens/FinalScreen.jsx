import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function FinalScreen() {
  const nav = useNavigate();

  useEffect(() => {
    // Main window should never be used again
    // Redirect to ghost route to keep window empty
    nav("/overlay-ghost", { replace: true });
  }, [nav]);

  return null;
}