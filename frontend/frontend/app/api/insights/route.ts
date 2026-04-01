import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    // Resolve paths to the data directory (two levels up from frontend folder)
    const dataDir = path.resolve(process.cwd(), "../../data/processed");
    
    const edaFindingsPath = path.join(dataDir, "eda_findings.json");
    const featureSummaryPath = path.join(dataDir, "feature_summary_by_risk.csv");

    // 1. Read JSON
    let edaFindings = {};
    try {
      const rawEda = fs.readFileSync(edaFindingsPath, "utf-8");
      edaFindings = JSON.parse(rawEda);
    } catch (e) {
      console.warn("Could not read eda_findings.json", e);
    }

    // 2. Read CSV
    let featureSummary = [];
    try {
      const rawCsv = fs.readFileSync(featureSummaryPath, "utf-8");
      const lines = rawCsv.split("\n").filter(line => line.trim() !== "");
      const headers = lines[0].split(",");
      
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",");
        const obj: any = {};
        headers.forEach((header, index) => {
          obj[header.trim()] = header === "risk_level" ? values[index] : parseFloat(values[index]);
        });
        featureSummary.push(obj);
      }
    } catch (e) {
      console.warn("Could not read feature_summary_by_risk.csv", e);
    }

    // 3. List all plots
    let plots: { name: string; path: string; id: string }[] = [];
    try {
      const files = fs.readdirSync(dataDir);
      plots = files.filter(f => f.endsWith(".png")).map(f => ({
        name: f.replace(".png", "").replace(/_/g, " "),
        path: `/api/images/${f}`,
        id: f
      }));
    } catch (e) {
      console.warn("Could not list plots", e);
    }

    return NextResponse.json({
      success: true,
      data: {
        edaFindings,
        featureSummary,
        plots
      }
    });
  } catch (error) {
    console.error("Error fetching insights:", error);
    return NextResponse.json({ success: false, error: "Failed to load insights data" }, { status: 500 });
  }
}
