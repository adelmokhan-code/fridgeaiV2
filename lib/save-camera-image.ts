import * as FileSystem from "expo-file-system/legacy";

/**
 * Copy camera image from temporary cache to permanent app storage.
 * This prevents ENOENT errors when the temporary file is deleted.
 *
 * @param tempUri - The temporary URI from camera.takePictureAsync()
 * @returns The permanent file URI that can be safely read later
 *
 * @example
 * const photo = await camera.takePictureAsync();
 * const permanentUri = await saveCameraImage(photo.uri);
 * // permanentUri is now safe to use for API calls
 */
export async function saveCameraImage(tempUri: string): Promise<string> {
  try {
    console.log("[saveCameraImage] Starting image save from temp URI:", tempUri);

    // Generate a unique filename using timestamp and random ID
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 10);
    const filename = `fridge_scan_${timestamp}_${randomId}.jpg`;

    // Use app's cache directory for permanent storage (survives app restart)
    const permanentDir = `${FileSystem.cacheDirectory}fridge_scans/`;
    const permanentUri = `${permanentDir}${filename}`;

    console.log("[saveCameraImage] Creating directory:", permanentDir);
    // Ensure directory exists
    await FileSystem.makeDirectoryAsync(permanentDir, { intermediates: true });

    console.log("[saveCameraImage] Copying image from:", tempUri);
    console.log("[saveCameraImage] Copying image to:", permanentUri);
    // Copy the file from temp location to permanent location
    await FileSystem.copyAsync({
      from: tempUri,
      to: permanentUri,
    });
    console.log("[saveCameraImage] Copy completed");

    // Verify the file exists
    const fileInfo = await FileSystem.getInfoAsync(permanentUri);
    if (!fileInfo.exists) {
      throw new Error(`File copy failed - file does not exist at ${permanentUri}`);
    }

    console.log("[saveCameraImage] ✓ File saved successfully, exists:", fileInfo.exists);
    console.log("[saveCameraImage] File size:", fileInfo.size, "bytes, path:", permanentUri);


    return permanentUri;
  } catch (err) {
    console.error("[saveCameraImage] ❌ Error saving image:", err);
    console.error("[saveCameraImage] Error type:", err instanceof Error ? err.message : String(err));
    throw err;
  }
}
