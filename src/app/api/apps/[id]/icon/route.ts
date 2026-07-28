import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore/lite";
import { Buffer } from "node:buffer";

const DATA_IMAGE_PATTERN = /^data:(image\/(?:avif|gif|jpeg|png|svg\+xml|webp));base64,([A-Za-z0-9+/=\s]+)$/;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const appSnapshot = await getDoc(doc(db, "apps", id));

  if (!appSnapshot.exists()) {
    return new Response("Image not found", { status: 404 });
  }

  const iconUrl = appSnapshot.data().iconUrl;
  if (typeof iconUrl !== "string") {
    return new Response("Image not found", { status: 404 });
  }

  const dataImage = DATA_IMAGE_PATTERN.exec(iconUrl);
  if (!dataImage) {
    return new Response("Image not found", { status: 404 });
  }

  const [, contentType, encodedImage] = dataImage;
  const bytes = new Uint8Array(
    Buffer.from(encodedImage.replace(/\s/g, ""), "base64"),
  );

  return new Response(bytes, {
    headers: {
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Type": contentType,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
