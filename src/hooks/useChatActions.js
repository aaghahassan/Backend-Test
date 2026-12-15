import { useNavigate } from "react-router-dom";

/**
 * Turns an action from the AI into navigation.
 * "focus_component" opens the phone's 3D page with ?focus=<part id>, e.g. /3d?focus=camTele.
 * The 3D page then scrolls the phone open, flies the camera to the part and shows its info card.
 */
export function useChatActions() {
  const navigate = useNavigate();

  return function handleAction(action) {
    if (action?.type === "focus_component" && action.route) {
      const part = action.mesh_name || String(action.component_id || "").split(":").pop();
      if (part) navigate(`${action.route}?focus=${encodeURIComponent(part)}`);
    }
  };
}
