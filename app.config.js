/**
 * Réglages App Store ajoutés par-dessus app.json.
 *
 * app.json garde le nom, les icônes, les couleurs et les textes de permission
 * de base ; ce fichier n'ajoute que ce dont Apple a besoin pour la revue :
 * - pas de micro (l'app ne fait que des photos) : sinon iOS déclare
 *   NSMicrophoneUsageDescription avec un texte anglais générique ;
 * - pas de chiffrement propriétaire (question d'export répondue d'office) ;
 * - manifeste de confidentialité (API « required reason » de React Native) ;
 * - textes de permission en arabe et en français ;
 * - iPhone seulement (évite les captures iPad et la revue sur iPad) ;
 * - version d'exécution et URL des mises à jour OTA (expo-updates).
 *
 * Et pour Google Play : le manifeste d'expo-camera ajoute RECORD_AUDIO même
 * avec recordAudioAndroid: false ; on le bloque (l'app n'enregistre aucun son).
 *
 * APK posé sur bac.radar-mr.com/telecharger (profils `apk` et `apk-32` d'eas.json) :
 * BACUP_APK_ABI ne garde que l'architecture du téléphone visé (arm64-v8a pour
 * presque tous les téléphones, armeabi-v7a pour les anciens) et réduit le code
 * Java (R8) : l'APK passe d'environ 124 Mo à une quarantaine. Sans cette
 * variable (production, Google Play), rien ne change : Play découpe déjà le
 * bundle par téléphone.
 *
 * Après `eas init`, l'identifiant du projet va dans app.json :
 *   "extra": { "eas": { "projectId": "…" } }
 */
module.exports = ({ config }) => {
  const plugins = (config.plugins ?? []).map((entry) => {
    const [name, options] = Array.isArray(entry) ? entry : [entry, {}];
    if (name === "expo-camera") {
      return [name, { ...options, microphonePermission: false, recordAudioAndroid: false }];
    }
    if (name === "expo-image-picker") {
      return [name, { ...options, microphonePermission: false }];
    }
    if (name === "expo-secure-store") {
      // L'app ne demande jamais Face ID : on retire le texte anglais par défaut.
      return [name, { ...options, faceIDPermission: false }];
    }
    return entry;
  });

  const abiApk = process.env.BACUP_APK_ABI?.trim();
  if (abiApk) {
    plugins.push([
      "expo-build-properties",
      {
        android: {
          buildArchs: [abiApk],
          enableMinifyInReleaseBuilds: true,
          enableShrinkResourcesInReleaseBuilds: true,
        },
      },
    ]);
  }

  const projectId = config.extra?.eas?.projectId;

  return {
    ...config,
    plugins,
    runtimeVersion: config.runtimeVersion ?? { policy: "appVersion" },
    updates: {
      ...config.updates,
      ...(projectId && !config.updates?.url ? { url: `https://u.expo.dev/${projectId}` } : {}),
    },
    locales: {
      fr: "./locales/fr.json",
      ar: "./locales/ar.json",
      ...config.locales,
    },
    android: {
      ...config.android,
      blockedPermissions: [
        ...(config.android?.blockedPermissions ?? []),
        "android.permission.RECORD_AUDIO",
      ],
    },
    ios: {
      ...config.ios,
      supportsTablet: false,
      config: { ...config.ios?.config, usesNonExemptEncryption: false },
      infoPlist: {
        CFBundleDevelopmentRegion: "fr",
        ...config.ios?.infoPlist,
      },
      privacyManifests: config.ios?.privacyManifests ?? {
        NSPrivacyTracking: false,
        NSPrivacyAccessedAPITypes: [
          {
            NSPrivacyAccessedAPIType: "NSPrivacyAccessedAPICategoryUserDefaults",
            NSPrivacyAccessedAPITypeReasons: ["CA92.1"],
          },
          {
            NSPrivacyAccessedAPIType: "NSPrivacyAccessedAPICategoryFileTimestamp",
            NSPrivacyAccessedAPITypeReasons: ["C617.1", "0A2A.1", "3B52.1"],
          },
          {
            NSPrivacyAccessedAPIType: "NSPrivacyAccessedAPICategorySystemBootTime",
            NSPrivacyAccessedAPITypeReasons: ["35F9.1"],
          },
          {
            NSPrivacyAccessedAPIType: "NSPrivacyAccessedAPICategoryDiskSpace",
            NSPrivacyAccessedAPITypeReasons: ["E174.1", "85F4.1"],
          },
        ],
      },
    },
  };
};
