const { mkdirSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");
const { AndroidConfig, withAndroidManifest, withDangerousMod } = require("expo/config-plugins");

// Trust user-installed CA certificates alongside the Android system store so
// self-hosted tailnet endpoints using a private CA (e.g. *.ts.internal) work
// without disabling TLS. Keeps cleartextTrafficPermitted="true" to match
// expo-build-properties' usesCleartextTraffic setting.
const NETWORK_SECURITY_CONFIG_XML = `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
  <base-config cleartextTrafficPermitted="true">
    <trust-anchors>
      <certificates src="system" />
      <certificates src="user" />
    </trust-anchors>
  </base-config>
</network-security-config>
`;

/** @type {import('expo/config-plugins').ConfigPlugin} */
module.exports = (config) => {
  config = withAndroidManifest(config, (mod) => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults);
    app.$["android:networkSecurityConfig"] = "@xml/network_security_config";
    return mod;
  });

  return withDangerousMod(config, [
    "android",
    (mod) => {
      const xmlDir = join(mod.modRequest.platformProjectRoot, "app", "src", "main", "res", "xml");
      mkdirSync(xmlDir, { recursive: true });
      writeFileSync(join(xmlDir, "network_security_config.xml"), NETWORK_SECURITY_CONFIG_XML);
      return mod;
    },
  ]);
};
