"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, CartesianGrid, Cell } from "recharts";
import { motion } from "framer-motion";
import { AlertTriangle, TrendingDown } from "lucide-react";

interface AdvancedRiskReportProps {
  title?: string;
  description?: string;
  data: any[];
  delay?: number;
}

export function AdvancedRiskReport({
  title = "Normalized Risk Anomalies",
  description = "AI detection of significant deviations from average performance baselines.",
  data,
  delay = 0.2
}: AdvancedRiskReportProps) {
  
  // Transform data if needed, assuming data has { risk_level, attendance_percentage, etc }
  // We'll normalize it comparing High/Moderate to Low (baseline)
  const baseline = data.find(d => d.risk_level === "Low") || { attendance_percentage: 80, internal_marks: 80, assignment_submission_rate: 80 };
  const highRisk = data.find(d => d.risk_level === "High") || { attendance_percentage: 40, internal_marks: 40, assignment_submission_rate: 40 };

  const normalizedData = [
    {
      metric: "Attendance",
      baseline: baseline.attendance_percentage,
      current: highRisk.attendance_percentage,
      deviation: highRisk.attendance_percentage - baseline.attendance_percentage,
    },
    {
      metric: "Internal Marks", 
      baseline: baseline.internal_marks,
      current: highRisk.internal_marks,
      deviation: highRisk.internal_marks - baseline.internal_marks,
    },
    {
      metric: "Assignments",
      baseline: baseline.assignment_submission_rate,
      current: highRisk.assignment_submission_rate,
      deviation: highRisk.assignment_submission_rate - baseline.assignment_submission_rate,
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="w-full"
    >
      <Card className="border-destructive/20 bg-destructive/5 overflow-hidden">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-destructive/10 rounded-full">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-destructive">
                {title}
              </CardTitle>
              <CardDescription className="text-destructive/80">
                {description}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <div className="flex flex-col justify-center space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-destructive" />
                  Critical Deviation Detected
                </h4>
                <p className="text-sm text-muted-foreground">
                  Our AI model identified that high-risk students deviate significantly from the baseline, 
                  especially in attendance. Early intervention should target students whose attendance drops below 60%.
                </p>
              </div>
              
              <div className="space-y-3">
                {normalizedData.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span className="font-medium">{item.metric}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-muted-foreground">Baseline: {item.baseline.toFixed(1)}</span>
                      <span className="text-destructive font-semibold">Dev: {item.deviation.toFixed(1)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={normalizedData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="var(--border)" />
                  <XAxis type="number" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis dataKey="metric" type="category" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{ fill: "var(--muted)" }}
                    contentStyle={{ backgroundColor: "var(--card)", borderColor: "var(--border)", borderRadius: "8px", color: "var(--card-foreground)" }}
                  />
                  <ReferenceLine x={0} stroke="var(--muted-foreground)" />
                  <Bar dataKey="deviation" fill="var(--destructive)" radius={[0, 4, 4, 0]} barSize={20}>
                    {
                      normalizedData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.deviation < 0 ? "var(--destructive)" : "var(--primary)"} />
                      ))
                    }
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
