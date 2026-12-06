import sharp from "sharp";

/**
 * Computes a 64-bit perceptual difference hash (dHash) for an image buffer.
 * Robust against resizing (e.g. 1800px vs 2000px), JPEG re-encoding, and minor
 * compression artifacts (WhatsApp, iOS, Google Photos).
 */
export async function computeDHash(buffer: Buffer): Promise<string> {
  const { data } = await sharp(buffer)
    .rotate()
    .grayscale()
    .resize(9, 8, { fit: "fill" })
    .raw()
    .toBuffer({ resolveWithObject: true });

  let hashBits = 0n;
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const left = data[row * 9 + col];
      const right = data[row * 9 + col + 1];
      hashBits = (hashBits << 1n) | (left > right ? 1n : 0n);
    }
  }

  return hashBits.toString(16).padStart(16, "0");
}

/**
 * Computes the Hamming distance (number of differing bits) between two 64-bit hex hashes.
 */
export function hammingDistance(hashA: string, hashB: string): number {
  if (!hashA || !hashB || hashA.length !== 16 || hashB.length !== 16) {
    return 64;
  }
  let xor = BigInt(`0x${hashA}`) ^ BigInt(`0x${hashB}`);
  let dist = 0;
  while (xor > 0n) {
    dist += Number(xor & 1n);
    xor >>= 1n;
  }
  return dist;
}

/**
 * Returns true if candidateHash is visually identical/near-identical to any hash in existingHashes.
 * Threshold of 5 out of 64 bits reliably catches re-encoded/resized duplicates without false positives.
 */
export function isDuplicateHash(
  candidateHash: string,
  existingHashes: Iterable<string>,
  threshold = 5
): boolean {
  for (const h of existingHashes) {
    if (hammingDistance(candidateHash, h) <= threshold) {
      return true;
    }
  }
  return false;
}
