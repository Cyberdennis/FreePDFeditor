import { randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { NextResponse } from "next/server";
import { MAX_UPLOAD_BYTES } from "@/lib/constants";

const execFileAsync = promisify(execFile);

const officeInputExtensions = new Set([
  "docx",
  "doc",
  "pptx",
  "ppt",
  "xlsx",
  "xls",
  "rtf",
  "odt",
  "ods",
  "odp"
]);

async function findLibreOffice() {
  const candidates = ["libreoffice", "soffice", "/Applications/LibreOffice.app/Contents/MacOS/soffice"];
  for (const candidate of candidates) {
    try {
      await execFileAsync(candidate, ["--version"], { timeout: 5000 });
      return candidate;
    } catch {
      continue;
    }
  }
  return null;
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");
  const target = String(formData.get("target") ?? "pdf");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "File exceeds 100 MB limit." }, { status: 413 });
  }

  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (target !== "pdf" || !officeInputExtensions.has(extension)) {
    return NextResponse.json({ error: "This conversion is handled in the browser." }, { status: 400 });
  }

  const office = await findLibreOffice();
  if (!office) {
    return NextResponse.json(
      {
        error:
          "LibreOffice is required for DOC/DOCX/PPT/PPTX/XLS/XLSX/ODF server conversion. Install it in the deployment image or use TXT/image browser conversion."
      },
      { status: 501 }
    );
  }

  const workingDir = path.join(tmpdir(), `freepdfeditor-${randomUUID()}`);
  await mkdir(workingDir, { recursive: true });
  const inputPath = path.join(workingDir, file.name.replace(/[/\\]/g, "-"));

  try {
    await writeFile(inputPath, Buffer.from(await file.arrayBuffer()));
    await execFileAsync(
      office,
      ["--headless", "--convert-to", "pdf", "--outdir", workingDir, inputPath],
      { timeout: 90000 }
    );
    const outputs = await readdir(workingDir);
    const pdfName = outputs.find((name) => name.toLowerCase().endsWith(".pdf"));
    if (!pdfName) {
      return NextResponse.json({ error: "Conversion completed without a PDF output." }, { status: 500 });
    }
    const bytes = await readFile(path.join(workingDir, pdfName));
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${path.parse(file.name).name}.pdf"`,
        "Cache-Control": "no-store"
      }
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Conversion failed." },
      { status: 500 }
    );
  } finally {
    await rm(workingDir, { recursive: true, force: true });
  }
}
