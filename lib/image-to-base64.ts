import * as FileSystem from "expo-file-system/legacy";

/**
 * Convert a camera image URI to base64 string on the client.
 * This eliminates file path dependencies and works reliably on real devices.
 *
 * @param imageUri - The URI from camera.takePictureAsync() or saved file
 * @returns Base64 string prefixed with data URI scheme (e.g., "data:image/jpeg;base64,...")
 *
 * @example
 * const photo = await camera.takePictureAsync();
 * const base64 = await imageToBase64(photo.uri);
 * // Send base64 directly to API
 */
export async function imageToBase64(imageUri: string): Promise<string> {
  try {
    console.log("[imageToBase64] Starting conversion from URI:", imageUri);

    // Check if file exists before reading
    console.log("[imageToBase64] Checking if file exists...");
    const fileInfo = await FileSystem.getInfoAsync(imageUri);

    if (!fileInfo.exists) {
      throw new Error(`File does not exist at URI: ${imageUri}`);
    }

    console.log("[imageToBase64] ✓ File exists");
    console.log("[imageToBase64] File size:", fileInfo.size, "bytes");

    // Read file as base64
    console.log("[imageToBase64] Reading file as base64...");
    const base64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    console.log("[imageToBase64] ✓ Conversion successful");
    console.log("[imageToBase64] Base64 length:", base64.length);

    // Return with data URI prefix so it can be used directly with OpenAI
    const dataUri = `data:image/jpeg;base64,${base64}`;
    console.log("[imageToBase64] Data URI prefix added");

    return dataUri;
  } catch (err) {
    console.error("[imageToBase64] ❌ Conversion failed:", err);
    console.error(
      "[imageToBase64] Error type:",
      err instanceof Error ? err.message : String(err)
    );
    throw err;
  }
}
