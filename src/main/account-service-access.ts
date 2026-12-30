import { join } from "node:path";
import { sourceText } from "@openbot/i18n/source";
import { app } from "electron";
import { CentralAuthManager, readCentralAuthApiUrl, readMobileConnectApiUrl } from "./central-auth-manager";
import type { CompanySignInBrowser } from "./company-sign-in-browser";
import { SavedAccounts } from "./saved-accounts";
import {
  createSecretStorage,
  SECRET_STORAGE_KEY_FILE,
  type SecretStorage,
  type SecretStorageCipher,
} from "./secret-storage-cipher";
import { readSavedServerConfig, SERVER_URL_PREFERENCE_FILE } from "./server-url-store";
import { sessionFetch } from "./session-fetch";

const CENTRAL_AUTH_FILE = "openbot-central-auth-v1.bin";
const SAVED_ACCOUNTS_FILE = "openbot-saved-accounts-v1.bin";

let userDataSecretStorage: SecretStorage | null = null;

function secretStorage(): SecretStorage {
  userDataSecretStorage ??= createSecretStorage({
    keyPath: join(app.getPath("userData"), SECRET_STORAGE_KEY_FILE),
  });
  return userDataSecretStorage;
}

export function safeStorageCipher(
  unavailableKey: "error.app.secretStorageUnavailable" | "error.app.macSecureStorageUnavailable",
): SecretStorageCipher {
  return secretStorage().cipher(() => sourceText(unavailableKey));
}

export function centralAuthApiUrl(savedUrl?: string | null): string {
  const saved =
    savedUrl === undefined
      ? readSavedServerConfig(join(app.getPath("userData"), SERVER_URL_PREFERENCE_FILE)).url
      : savedUrl;
  return readCentralAuthApiUrl(
    process.env.OPENBOT_AUTH_API_URL,
    saved ?? (app.isPackaged ? "https://api.openbot.run" : "http://127.0.0.1:3100"),
  );
}

export function createCentralAuthManager(options: {
  /** The account service to sign in to, as read from the saved server choice of this fork. */
  apiUrl?: string;
  companySignInBrowser?: CompanySignInBrowser;
  confirmSessionAtStart: boolean;
  selfHostedServer?: boolean;
  keepsSessionInMemory?: boolean;
}): CentralAuthManager {
  const apiUrl = options.apiUrl ?? centralAuthApiUrl();
  return new CentralAuthManager({
    apiUrl,
    mobileConnectApiUrl: readMobileConnectApiUrl(process.env.OPENBOT_MOBILE_AUTH_API_URL, apiUrl),
    storagePath: join(app.getPath("userData"), CENTRAL_AUTH_FILE),
    fetch: sessionFetch,
    ...safeStorageCipher("error.app.macSecureStorageUnavailable"),
    keyringChanged: (encrypted) =>
      options.selfHostedServer ? encrypted.subarray(0, 3).toString("latin1") === "v11" : secretStorage().madeKeyFile(),
    ...(options.companySignInBrowser ? { companySignInBrowser: options.companySignInBrowser } : {}),
    confirmSessionAtStart: options.confirmSessionAtStart,
    keepsSessionInMemory: options.keepsSessionInMemory ?? false,
  });
}

export function createSavedAccounts(
  centralAuth: CentralAuthManager,
  companySignInBrowser: CompanySignInBrowser,
): SavedAccounts {
  return new SavedAccounts({
    centralAuth,
    createSignIn: () =>
      createCentralAuthManager({ companySignInBrowser, confirmSessionAtStart: false, keepsSessionInMemory: true }),
    storagePath: join(app.getPath("userData"), SAVED_ACCOUNTS_FILE),
    ...safeStorageCipher("error.app.macSecureStorageUnavailable"),
  });
}
