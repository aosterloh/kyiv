import sharp from "sharp";

/**
 * Computes a high-precision 256-bit perceptual difference hash (17x16 dHash)
 * for an image buffer (64 hex chars).
 * Robust against resizing (1800px vs 2000px) and JPEG re-encoding, while
 * distinguishing rapid classroom burst shots and similar backdrops.
 */
export async function computeDHash(buffer: Buffer): Promise<string> {
  const { data } = await sharp(buffer)
    .rotate()
    .grayscale()
    .resize(17, 16, { fit: "fill" })
    .raw()
    .toBuffer({ resolveWithObject: true });

  let hashBits = 0n;
  for (let row = 0; row < 16; row++) {
    for (let col = 0; col < 16; col++) {
      const left = data[row * 17 + col];
      const right = data[row * 17 + col + 1];
      hashBits = (hashBits << 1n) | (left > right ? 1n : 0n);
    }
  }

  return hashBits.toString(16).padStart(64, "0");
}

/**
 * Computes the Hamming distance (number of differing bits) between two 256-bit hex hashes.
 */
export function hammingDistance(hashA: string, hashB: string): number {
  if (!hashA || !hashB || hashA.length !== 64 || hashB.length !== 64) {
    return 256;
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
 * Returns true only if candidateHash is >98.4% visually identical to an existing 256-bit hash
 * (<= 4 differing bits out of 256). Prevents false positives on classroom burst shots.
 */
export function isDuplicateHash(
  candidateHash: string,
  existingHashes: Iterable<string>,
  threshold = 4
): boolean {
  if (!candidateHash || candidateHash.length !== 64) return false;
  for (const h of existingHashes) {
    if (h && h.length === 64 && hammingDistance(candidateHash, h) <= threshold) {
      return true;
    }
  }
  return false;
}
