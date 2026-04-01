import fs from "fs";
import path from "path";

export async function GET(
  request: Request,
  { params }: { params: any }
) {
  try {
    const resolvedParams = await params;
    const name = resolvedParams.name;
    const dataDir = path.resolve(process.cwd(), "../../data/processed");
    const imagePath = path.join(dataDir, name);

    if (!fs.existsSync(imagePath)) {
       return new Response("Not Found", { status: 404 });
    }

    const imageBuffer = fs.readFileSync(imagePath);
    
    return new Response(imageBuffer, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-store, must-revalidate",
        "Content-Length": imageBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("Error in images API:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
