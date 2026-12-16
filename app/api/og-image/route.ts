
import sharp from "sharp";

export const runtime = "nodejs";

const ALLOWED_HOST = "lightyellow-echidna-411021.hostingersite.com";
const MAX_INPUT_SIZE = 12 * 1024 * 1024;
const MAX_OUTPUT_SIZE = 580 * 1024;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const source = searchParams.get("src");

    if (!source) {
      return new Response("Missing image URL", {
        status: 400,
      });
    }

    const imageUrl = new URL(source);

    // Only allow images from your WordPress uploads.
    if (
      imageUrl.protocol !== "https:" ||
      imageUrl.hostname !== ALLOWED_HOST ||
      !imageUrl.pathname.startsWith("/wp-content/uploads/") ||
      !/\.(webp|gif)$/i.test(imageUrl.pathname)
    ) {
      return new Response("Invalid image URL", {
        status: 400,
      });
    }

    // Fetch the original WordPress WebP.
    const response = await fetch(imageUrl.toString(), {
      cache: "force-cache",
      redirect: "error",
    });

    if (!response.ok) {
      return new Response("Unable to fetch image", {
        status: 502,
      });
    }

    const contentType = response.headers.get("content-type") || "";

    const isWebP = contentType.toLowerCase().startsWith("image/webp");
const isGIF = contentType.toLowerCase().startsWith("image/gif");

if (!isWebP && !isGIF) {
  return new Response("Source must be WebP or GIF", { status: 415 });
}

    const declaredSize = Number(
      response.headers.get("content-length") || 0
    );

    if (declaredSize > MAX_INPUT_SIZE) {
      return new Response("Image too large", {
        status: 413,
      });
    }

    const input = Buffer.from(
      await response.arrayBuffer()
    );

    if (input.length > MAX_INPUT_SIZE) {
      return new Response("Image too large", {
        status: 413,
      });
    }

    // Resize and convert WebP to JPG.
    // Transparent backgrounds become white.
    const processor = sharp(input, {
      limitInputPixels: 40000000,
      failOn: "error",
    })
      .rotate()
      .resize({
        width: 1200,
        height: 630,
        fit: "contain",
        background: "#ffffff",
      })
      .flatten({
        background: "#ffffff",
      });

    let output: Buffer | null = null;

    // Reduce quality if necessary to stay under 580 KB.
    for (const quality of [82, 75, 68, 60]) {
      output = await processor
        .clone()
        .jpeg({
          quality,
          mozjpeg: true,
          progressive: true,
        })
        .toBuffer();

      if (output.length <= MAX_OUTPUT_SIZE) {
        break;
      }
    }

    if (!output || output.length > MAX_OUTPUT_SIZE) {
      return new Response("Unable to optimize image", {
        status: 413,
      });
    }

    return new Response(new Uint8Array(output), {
      status: 200,
      headers: {
        "Content-Type": "image/jpeg",
        "Content-Length": String(output.length),
        "Cache-Control":
          "public, max-age=86400, s-maxage=2592000, stale-while-revalidate=604800",
        "X-Content-Type-Options": "nosniff",
      },
    });

  } catch (error) {
    console.error("OG image conversion failed:", error);

    return new Response("Image conversion failed", {
      status: 500,
    });
  }
}
