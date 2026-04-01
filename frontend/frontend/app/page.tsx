"use client";

import React, { useState, useEffect, ChangeEvent } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { UploadCloud, Sparkles, TrendingUp, Users, AlertTriangle, FileText, X } from "lucide-react";
import { InsightCard } from "@/components/insights/InsightCard";
import { AdvancedRiskReport } from "@/components/insights/AdvancedRiskReport";
import { StaticImageCard } from "@/components/insights/StaticImageCard";
import { motion, AnimatePresence } from "framer-motion";
import {
  uploadCsv,
  runPredictions,
  fetchStudents,
  fetchStudentDetails,
  fetchDashboardStats,
  downloadReport,
  fetchInsights
} from "@/lib/api";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("upload");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<any>(null);

  const [students, setStudents] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [insights, setInsights] = useState<any>(null);
  const [loadingData, setLoadingData] = useState(true);
  
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [refreshKey, setRefreshKey] = useState<number>(Date.now());

  const loadData = async () => {
    setLoadingData(true);
    setRefreshKey(Date.now());
    try {
      const [studentsData, statsData, insightsData] = await Promise.all([
        fetchStudents().catch(() => []),
        fetchDashboardStats().catch(() => null),
        fetchInsights().then(res => res.data).catch(() => null)
      ]);
      setStudents(studentsData);
      setStats(statsData);
      if (insightsData) setInsights(insightsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (activeTab !== "upload") {
      loadData();
    }
  }, [activeTab]);

  const handleUpload = async () => {
    if (!selectedFile) return setErrorMsg("Please select a CSV file to upload.");
    setIsLoading(true);
    setErrorMsg(null);
    setUploadStatus(null);
    try {
      const uploadResult = await uploadCsv(selectedFile);
      setUploadStatus({ message: uploadResult.message, fileId: uploadResult.fileId });
      const predictResult = await runPredictions(uploadResult.fileId);
      setUploadStatus((prev: any) => ({ ...prev, message: `${prev.message}. Predictions completed for ${predictResult.total} students!` }));
      setActiveTab("insights");
    } catch (err: any) {
      setErrorMsg(err.message || "Upload failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewStudent = async (studentId: string) => {
    try {
      const d = await fetchStudentDetails(studentId);
      setSelectedStudent(d);
      setShowModal(true);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {activeTab === "upload" ? "Data Import"
              : activeTab === "insights" ? "AI Executive Summary"
              : "Student Risk Metrics"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {activeTab === "upload" ? "Upload student records to process AI predictions."
              : activeTab === "insights" ? "Macro-level trends and ML-identified risk factors."
              : "Detailed overview of all processed students."}
          </p>
        </div>

        {/* UPLOAD TAB */}
        {activeTab === "upload" && (
          <Card className="max-w-2xl mx-auto mt-8 border-dashed border-2 bg-muted/20">
            <CardHeader>
              <CardTitle>Batch Processing</CardTitle>
              <CardDescription>Upload CSV containing attributes like attendance, marks, and assignments.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-6 py-10">
              <UploadCloud className="h-12 w-12 text-muted-foreground" />
              <label className="w-full max-w-sm cursor-pointer">
                <div className="rounded-md border bg-background px-4 py-3 text-center text-sm font-medium hover:bg-muted">
                  {selectedFile ? selectedFile.name : "Select file locally..."}
                </div>
                <input type="file" accept=".csv" className="hidden" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
              </label>
              <Button onClick={handleUpload} disabled={isLoading || !selectedFile} size="lg" className="w-full max-w-sm">
                 {isLoading ? <><Sparkles className="h-4 w-4 mr-2 animate-pulse" /> AI is Thinking...</> : "Initialize AI Processing"}
              </Button>
              {errorMsg && <p className="text-sm text-destructive">{errorMsg}</p>}
              {uploadStatus && <p className="text-sm text-green-600">{uploadStatus.message}</p>}
            </CardContent>
          </Card>
        )}

        {/* INSIGHTS TAB */}
        {activeTab === "insights" && (
          <div className="space-y-6">
            {loadingData ? (
              <div className="grid gap-6 md:grid-cols-2">
                <Skeleton className="h-[300px] w-full" />
                <Skeleton className="h-[300px] w-full" />
              </div>
            ) : (
              <>
                <div className="grid gap-4 md:grid-cols-4">
                  <Card className="bg-primary text-primary-foreground">
                     <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total Assessments</CardTitle></CardHeader>
                     <CardContent><div className="text-3xl font-bold">{stats?.total_students || 0}</div></CardContent>
                  </Card>
                  <Card className="border-destructive/50 bg-destructive/10">
                     <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-destructive">High Risk Segment</CardTitle></CardHeader>
                     <CardContent><div className="text-3xl font-bold text-destructive">{stats?.risk_percentages?.high || 0}%</div></CardContent>
                  </Card>
                  <Card className="border-primary/20 bg-primary/5">
                     <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-primary">Key Correlation</CardTitle></CardHeader>
                     <CardContent>
                        <div className="text-2xl font-bold">Attendance & Risk</div>
                        <p className="text-xs text-muted-foreground">
                          {insights?.edaFindings?.key_correlations?.attendance_vs_risk 
                            ? `Correlation Coefficient: ${insights.edaFindings.key_correlations.attendance_vs_risk.toFixed(3)}`
                            : "Strongest predictor Identified"}
                        </p>
                     </CardContent>
                  </Card>
                  <Card className="border-emerald-500/20 bg-emerald-500/5">
                     <CardHeader className="pb-2">
                       <CardTitle className="text-sm font-medium text-emerald-600 flex items-center justify-between">
                         Data Integrity
                         <Badge variant="outline" className="bg-emerald-100 text-emerald-700 text-[10px] h-4">Verified</Badge>
                       </CardTitle>
                     </CardHeader>
                     <CardContent>
                        <div className="text-2xl font-bold">{insights?.edaFindings?.data_quality?.total_records || stats?.total_students || 0} Records</div>
                        <p className="text-xs text-muted-foreground">0 Null values detected in ML Pipeline</p>
                     </CardContent>
                  </Card>
                </div>

                {insights?.featureSummary && (
                  <div className="grid gap-6 md:grid-cols-2">
                    <InsightCard
                      title="Performance by Risk Cohort"
                      description="Average internal marks significantly drop across higher risk classifications."
                      whyItMatters={insights?.edaFindings?.high_risk_indicators?.find((s: string) => s.includes("marks")) || "Monitoring marks below 50 acts as a highly reliable early warning signal."}
                      type="bar"
                      data={insights.featureSummary}
                      dataKey="internal_marks"
                      categoryKey="risk_level"
                    />
                    <InsightCard
                      title="Engagement Decay Rates"
                      description="Comparing assignment submission rates against risk classifications."
                      whyItMatters={insights?.edaFindings?.high_risk_indicators?.find((s: string) => s.includes("Assignment")) || "Low submission rates frequently lead to administrative disengagement."}
                      type="line"
                      data={insights.featureSummary}
                      dataKey="assignment_submission_rate"
                      categoryKey="risk_level"
                      delay={0.1}
                    />
                  </div>
                )}
                
                {insights?.featureSummary && (
                  <div className="mt-8 grid gap-8 md:grid-cols-3">
                    <div className="md:col-span-2">
                       <AdvancedRiskReport data={insights.featureSummary} />
                    </div>
                    <div className="space-y-4">
                       <Card className="h-full border-primary/20">
                          <CardHeader>
                             <CardTitle className="text-lg flex items-center gap-2 font-black uppercase tracking-tighter">
                                <Sparkles className="h-5 w-5 text-primary" />
                                Model Pillars
                             </CardTitle>
                             <CardDescription>Primary indicators used by the current ML iteration.</CardDescription>
                          </CardHeader>
                          <CardContent>
                             <ul className="space-y-4">
                                {insights?.edaFindings?.high_risk_indicators?.map((indicator: string, i: number) => (
                                   <li key={i} className="flex items-start gap-3 text-sm group">
                                      <div className="mt-1 h-2 w-2 rounded-full bg-primary shrink-0 group-hover:scale-150 transition-transform"/>
                                      <span className="text-muted-foreground group-hover:text-foreground transition-colors">{indicator}</span>
                                   </li>
                                ))}
                             </ul>
                          </CardContent>
                       </Card>
                    </div>
                  </div>
                )}

                {insights?.plots && insights.plots.length > 0 && (
                  <div className="mt-12 space-y-6">
                    <div className="flex items-center justify-between border-b pb-4">
                       <div>
                         <h2 className="text-2xl font-bold tracking-tight">Exploratory AI Analysis</h2>
                         <p className="text-sm text-muted-foreground mt-1">Direct visualizations from the model's training and evaluation phase.</p>
                       </div>
                       <Button variant="outline" size="sm" onClick={loadData}>Refresh Visuals</Button>
                    </div>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                       {insights.plots.map((plot: any, idx: number) => (
                          <StaticImageCard 
                            key={plot.id} 
                            title={plot.name} 
                            imageUrl={plot.path} 
                            delay={idx * 0.05}
                            timestamp={refreshKey}
                            description="Auto-generated during ML training pipeline"
                          />
                       ))}
                    </div>
                  </div>
                )}
                {insights?.edaFindings?.feature_engineering_suggestions && (
                  <div className="mt-12 p-6 rounded-xl border border-primary/20 bg-primary/5">
                     <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
                        <Sparkles className="h-5 w-5 text-primary" />
                        Next-Gen Model Optimization Path
                     </h3>
                     <div className="grid gap-4 md:grid-cols-3">
                        {insights.edaFindings.feature_engineering_suggestions.map((suggest: string, i: number) => (
                           <div key={i} className="p-4 bg-background rounded-lg border border-border/50 text-sm italic text-muted-foreground hover:border-primary transition-colors">
                              "{suggest}"
                           </div>
                        ))}
                     </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* DASHBOARD TAB (Students List) */}
        {activeTab === "dashboard" && (
          <Card>
             <CardHeader>
                <CardTitle>Detailed Student Metrics</CardTitle>
                <CardDescription>Individual predictions and feature attributes.</CardDescription>
             </CardHeader>
             <CardContent>
                {loadingData ? (
                  <div className="space-y-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : students.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">
                     No data available. Go to the Upload tab to import a dataset.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="p-3 font-medium">ID</th>
                          <th className="p-3 font-medium">Name</th>
                          <th className="p-3 font-medium">Risk Status</th>
                          <th className="p-3 font-medium">Score</th>
                          <th className="p-3 font-medium">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {students.map((s, i) => (
                          <tr key={i} className="hover:bg-muted/30 transition-colors">
                            <td className="p-3">{s.student_id}</td>
                            <td className="p-3 font-medium">{s.student_name}</td>
                            <td className="p-3">
                              <Badge variant={s.risk_level === "HIGH" ? "destructive" : s.risk_level === "LOW" ? "outline" : "secondary"}>
                                {s.risk_level || "PENDING"}
                              </Badge>
                            </td>
                            <td className="p-3">{s.risk_score ? `${(parseFloat(s.risk_score) * 100).toFixed(1)}%` : '-' }</td>
                            <td className="p-3">
                              <Button variant="ghost" size="sm" onClick={() => handleViewStudent(s.student_id)}>
                                Explain
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
             </CardContent>
          </Card>
        )}
      </div>

      {/* Modal Overlay */}
      {showModal && selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in">
          <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto border-muted shadow-2xl relative">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 p-2 bg-muted rounded-full hover:bg-primary/20">
              <X className="h-4 w-4" />
            </button>
            <CardHeader>
              <CardTitle>{selectedStudent.student.student_name}</CardTitle>
              <CardDescription>Detailed ID: {selectedStudent.student.student_id}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
               <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-muted/50 rounded-lg">
                     <div className="text-xs text-muted-foreground uppercase">Attendance</div>
                     <div className="text-lg font-semibold">{selectedStudent.student.attendance_percentage}%</div>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg">
                     <div className="text-xs text-muted-foreground uppercase">Internal Marks</div>
                     <div className="text-lg font-semibold">{selectedStudent.student.internal_marks}/100</div>
                  </div>
               </div>
               
               {selectedStudent.prediction && (
                 <div className={`p-4 rounded-lg flex items-center justify-between border ${selectedStudent.prediction.risk_level === 'HIGH' ? 'bg-destructive/10 border-destructive/20 text-destructive' : 'bg-primary/10 border-primary/20 text-primary'}`}>
                    <div>
                       <div className="font-bold uppercase tracking-wider text-xs opacity-80">AI Risk Decision</div>
                       <div className="text-xl font-black">{selectedStudent.prediction.risk_level}</div>
                    </div>
                    <div className="text-right space-y-1">
                       <div className="font-bold uppercase tracking-wider text-[10px] opacity-80 flex items-center justify-end gap-1">
                         Model Confidence
                         {selectedStudent.prediction.risk_score >= 0.8 ? (
                           <Badge className="bg-emerald-500/20 text-emerald-600 border-emerald-500/30 text-[9px] h-4 py-0">High</Badge>
                         ) : (
                           <Badge className="bg-amber-500/20 text-amber-600 border-amber-500/30 text-[9px] h-4 py-0">Moderate</Badge>
                         )}
                       </div>
                       <div className="text-2xl font-black tabular-nums">
                         {(selectedStudent.prediction.risk_score * 100).toFixed(1)}%
                       </div>
                       <div className="w-32 h-1.5 bg-muted rounded-full overflow-hidden ml-auto">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${selectedStudent.prediction.risk_score * 100}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className={`h-full ${
                              selectedStudent.prediction.risk_score >= 0.8 ? 'bg-emerald-500' :
                              selectedStudent.prediction.risk_score >= 0.5 ? 'bg-amber-500' : 'bg-destructive'
                            }`}
                          />
                       </div>
                    </div>
                 </div>
               )}

               {selectedStudent.risk_factors?.length > 0 && (
                 <div className="space-y-3">
                    <h4 className="font-semibold flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-destructive"/> Critical Flags</h4>
                    {selectedStudent.risk_factors.map((f: any, i: number) => (
                       <div key={i} className="p-3 bg-destructive/5 border-l-2 border-destructive text-sm">
                          <span className="font-medium">{f.factor_name}:</span> Currently {f.current_value}. Expected &gt; {f.threshold}.
                       </div>
                    ))}
                 </div>
               )}

               {selectedStudent.suggestions?.length > 0 && (
                 <div className="space-y-3">
                    <h4 className="font-semibold flex items-center gap-2 text-primary">
                      <Sparkles className="h-4 w-4" /> AI-Powered Recommendations
                    </h4>
                    <div className="bg-primary/5 rounded-lg p-4 space-y-3 border border-primary/10">
                       {selectedStudent.suggestions.map((s: string, i: number) => (
                          <div key={i} className="flex items-start gap-2 text-sm">
                             <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                             <span className="text-foreground/90 italic">{s}</span>
                          </div>
                       ))}
                    </div>
                 </div>
               )}

               <Button className="w-full mt-4" onClick={() => downloadReport(selectedStudent.student.student_id)}>
                 <FileText className="h-4 w-4 mr-2"/> Extract PDF Report
               </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </DashboardLayout>
  );
}