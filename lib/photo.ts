import type { ImagePickerAsset } from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

import { resizeTo } from "./photoSize";

/**
 * Photo réduite avant l'envoi (1600 px au plus, JPEG), comme sur le site : lisible
 * pour l'OCR, et bien plus légère qu'une photo entière du téléphone.
 */
async function reduce(asset: ImagePickerAsset, base64: boolean) {
  const context = ImageManipulator.manipulate(asset.uri);
  const size = resizeTo(asset.width, asset.height);
  if (size) context.resize(size);
  const image = await context.renderAsync();
  return image.saveAsync({ compress: 0.8, format: SaveFormat.JPEG, base64 });
}

/** Prête pour /api/ocr, ou null si la photo est illisible. */
export async function photoDataUrl(asset: ImagePickerAsset): Promise<string | null> {
  try {
    const { base64 } = await reduce(asset, true);
    if (base64) return `data:image/jpeg;base64,${base64}`;
  } catch (e) {
    console.warn("[photo] réduction impossible, envoi de l'original", e);
  }
  try {
    const { readAsStringAsync } = await import("expo-file-system/legacy");
    const base64 = await readAsStringAsync(asset.uri, { encoding: "base64" });
    return `data:${asset.mimeType ?? "image/jpeg"};base64,${base64}`;
  } catch {
    return null;
  }
}

/** Preuve de paiement réduite ; l'original si la réduction échoue. */
export async function reducedAsset(asset: ImagePickerAsset): Promise<ImagePickerAsset> {
  try {
    const { uri, width, height } = await reduce(asset, false);
    const name = (asset.fileName ?? "preuve").replace(/\.[^.]*$/, "");
    return { ...asset, uri, width, height, mimeType: "image/jpeg", fileName: `${name}.jpg`, fileSize: undefined };
  } catch (e) {
    console.warn("[photo] réduction impossible, envoi de l'original", e);
    return asset;
  }
}
