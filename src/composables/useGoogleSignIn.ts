import { onMounted, ref, type Ref } from "vue";

const GIS_SRC = "https://accounts.google.com/gsi/client";

type GoogleCredentialResponse = {
  credential?: string;
};

type GoogleAccountsId = {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    cancel_on_tap_outside?: boolean;
    use_fedcm_for_prompt?: boolean;
    auto_select?: boolean;
    itp_support?: boolean;
  }) => void;
  renderButton: (parent: HTMLElement, options: Record<string, string>) => void;
};

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

let scriptPromise: Promise<void> | null = null;
let initializedClientId: string | null = null;

export function getGoogleClientId() {
  return (import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "").trim();
}

function loadGisScript(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GIS_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Failed to load Google Sign-In")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = GIS_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Failed to load Google Sign-In"));
    };
    document.head.appendChild(script);
  });

  return scriptPromise;
}

async function ensureInitialized(clientId: string, onCredential: (idToken: string) => void) {
  await loadGisScript();
  const gis = window.google?.accounts?.id;
  if (!gis) throw new Error("Google sign-in is unavailable");

  if (initializedClientId !== clientId) {
    gis.initialize({
      client_id: clientId,
      callback: (response) => {
        if (response.credential) onCredential(response.credential);
      },
      auto_select: false,
      cancel_on_tap_outside: true,
      use_fedcm_for_prompt: false,
      itp_support: true,
    });
    initializedClientId = clientId;
  }
}

export interface GoogleButtonRenderOptions {
  type?: "standard" | "icon";
  theme?: "outline" | "filled_blue" | "filled_black";
  size?: "large" | "medium" | "small";
  text?: "signin_with" | "signup_with" | "continue_with" | "signin";
  shape?: "rectangular" | "pill" | "circle" | "square";
  logo_alignment?: "left" | "center";
  width?: string | number;
  locale?: string;
}

export async function mountGoogleSignInButton(
  host: HTMLElement,
  onCredential: (idToken: string) => void,
  options?: GoogleButtonRenderOptions,
): Promise<boolean> {
  const clientId = getGoogleClientId();
  if (!clientId) return false;

  await ensureInitialized(clientId, onCredential);
  const gis = window.google?.accounts?.id;
  if (!gis) return false;

  host.innerHTML = "";
  gis.renderButton(host, {
    type: "icon",
    shape: "circle",
    theme: "filled_black",
    size: "medium",
    ...(options as Record<string, string | number | boolean> | undefined),
  });
  return true;
}

/** Mount official Google button into `hostRef` (avoids FedCM prompt / status 403 loop). */
export function useGoogleSignInButton(
  hostRef: Ref<HTMLElement | null>,
  onCredential: (idToken: string) => void | Promise<void>,
  options?: GoogleButtonRenderOptions,
) {
  const clientId = getGoogleClientId();
  const available = ref(Boolean(clientId));
  const mountError = ref<string | null>(null);

  onMounted(async () => {
    if (!hostRef.value || !clientId) return;
    try {
      const ok = await mountGoogleSignInButton(
        hostRef.value,
        (token) => {
          void Promise.resolve(onCredential(token));
        },
        options,
      );
      if (!ok) mountError.value = "Google sign-in is not configured";
    } catch (e) {
      mountError.value = e instanceof Error ? e.message : "Google sign-in failed to load";
    }
  });

  return { available, mountError };
}

