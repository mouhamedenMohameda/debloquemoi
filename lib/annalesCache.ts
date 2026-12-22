/** Listes d'annales gardées sur le téléphone (lib/cacheLocal.ts, branché sur AsyncStorage et le site). */
import AsyncStorage from "@react-native-async-storage/async-storage";

import { api } from "@/lib/api";
import { createLocalCache } from "@/lib/cacheLocal";

export const loadAnnales = createLocalCache({
  store: AsyncStorage,
  fetcher: (path, etag) => api.getIfChanged<unknown>(path, etag),
});
