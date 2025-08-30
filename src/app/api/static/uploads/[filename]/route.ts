import { NextRequest } from "next/server";
import path from "path";
import fs from "fs/promises";

export async function GET(
  req: NextRequest,
  { params }: { params: { filename: string } }
) {
  try {
    const { filename } = params;
    const filePath = path.join(process.cwd(), "public", "uploads", filename);

    const fileBuffer = await fs.readFile(filePath);

    // Figure out MIME type from extension
    const ext = path.extname(filename).toLowerCase();
    let contentType = "application/octet-stream";

    if (ext === ".jpg" || ext === ".jpeg") contentType = "image/jpeg";
    if (ext === ".png") contentType = "image/png";
    if (ext === ".gif") contentType = "image/gif";
    if (ext === ".pdf") contentType = "application/pdf";
    if (ext === ".txt") contentType = "text/plain";

    return new Response(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
      },
    });
  } catch (error) {
    console.error("Error serving file:", error);
    return new Response("File not found or error reading file.", {
      status: 500,
    });
  }
}