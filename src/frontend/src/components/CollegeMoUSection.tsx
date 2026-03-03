import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Plus,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { CollegeMoU, Student } from "../backend.d";
import {
  useAddCollegeMoU,
  useEnrollStudent,
  useGetAllCollegeMoUs,
  useGetAllStudents,
  useIsAdmin,
  useUpdateMoUStatus,
  useUpdateStudentStage,
} from "../hooks/useQueries";

const MOU_STATUS_CLASSES: Record<string, string> = {
  Pending: "border-amber-400/40 text-amber-400 bg-amber-400/5",
  Active: "border-emerald-400/40 text-emerald-400 bg-emerald-400/5",
  Inactive: "border-red-400/40 text-red-400 bg-red-400/5",
};

const STAGES = ["Training", "Internship", "Job"] as const;
const STAGE_ICONS = {
  Training: BookOpen,
  Internship: Briefcase,
  Job: CheckCircle2,
};

function StageIndicator({ currentStage }: { currentStage: string }) {
  const currentIdx = STAGES.indexOf(currentStage as (typeof STAGES)[number]);
  return (
    <div className="flex items-center gap-1">
      {STAGES.map((stage, i) => {
        const Icon = STAGE_ICONS[stage];
        const isDone = i < currentIdx;
        const isCurrent = i === currentIdx;
        return (
          <div key={stage} className="flex items-center gap-1">
            <div
              className={`flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full border font-medium ${
                isCurrent
                  ? "border-primary/40 text-primary bg-primary/10"
                  : isDone
                    ? "border-emerald-400/30 text-emerald-400 bg-emerald-400/5"
                    : "border-border text-muted-foreground/40"
              }`}
            >
              <Icon className="w-2.5 h-2.5" />
              {stage}
            </div>
            {i < STAGES.length - 1 && (
              <ArrowRight
                className={`w-3 h-3 ${isDone ? "text-emerald-400/60" : "text-muted-foreground/20"}`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function CollegeCard({
  college,
  idx,
  isAdmin,
  onStatusUpdate,
  updatingId,
}: {
  college: CollegeMoU;
  idx: number;
  isAdmin: boolean;
  onStatusUpdate: (id: bigint, status: string) => void;
  updatingId: bigint | null;
}) {
  const statusCls =
    MOU_STATUS_CLASSES[college.status] ?? "border-border text-muted-foreground";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.05 }}
      data-ocid={`college-mou.colleges.item.${idx + 1}`}
      className="rounded-xl border border-border bg-card p-4 space-y-3 card-glow"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground">
            {college.collegeName}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            📍 {college.city}
          </p>
        </div>
        <Badge
          variant="outline"
          className={`text-[10px] px-2 py-0.5 border font-medium ${statusCls}`}
        >
          {college.status}
        </Badge>
      </div>
      <div className="flex items-center gap-2 text-xs">
        <Users className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-muted-foreground">
          Students:{" "}
          <span className="text-foreground font-semibold">
            {String(college.studentsEnrolled)}
          </span>
        </span>
      </div>
      {isAdmin && college.status === "Pending" && (
        <div className="flex gap-2 pt-1">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onStatusUpdate(college.id, "Active")}
            disabled={updatingId === college.id}
            data-ocid={`college-mou.colleges.item.${idx + 1}`}
            className="h-7 text-[11px] flex-1 border-emerald-400/30 text-emerald-400 hover:bg-emerald-400/10"
          >
            {updatingId === college.id ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              "Activate"
            )}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onStatusUpdate(college.id, "Inactive")}
            disabled={updatingId === college.id}
            data-ocid={`college-mou.colleges.item.${idx + 1}`}
            className="h-7 text-[11px] flex-1 border-red-400/30 text-red-400 hover:bg-red-400/10"
          >
            Reject
          </Button>
        </div>
      )}
    </motion.div>
  );
}

export default function CollegeMoUSection() {
  const { data: isAdmin } = useIsAdmin();
  const { data: colleges = [], isLoading: collegesLoading } =
    useGetAllCollegeMoUs();
  const { data: students = [], isLoading: studentsLoading } =
    useGetAllStudents();

  const [updatingCollegeId, setUpdatingCollegeId] = useState<bigint | null>(
    null,
  );
  const [advancingStudentId, setAdvancingStudentId] = useState<bigint | null>(
    null,
  );
  const [showMouForm, setShowMouForm] = useState(false);
  const [showStudentForm, setShowStudentForm] = useState(false);

  // College form state
  const [collegeName, setCollegeName] = useState("");
  const [city, setCity] = useState("");

  // Student form state
  const [studentName, setStudentName] = useState("");
  const [selectedCollegeId, setSelectedCollegeId] = useState("");
  const [studentEmail, setStudentEmail] = useState("");

  const addMoU = useAddCollegeMoU();
  const updateMoUStatus = useUpdateMoUStatus();
  const enrollStudent = useEnrollStudent();
  const updateStudentStage = useUpdateStudentStage();

  const handleStatusUpdate = async (id: bigint, status: string) => {
    setUpdatingCollegeId(id);
    try {
      await updateMoUStatus.mutateAsync({ id, status });
      toast.success(`MoU status updated to ${status}`);
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdatingCollegeId(null);
    }
  };

  const handleAdvanceStage = async (student: Student) => {
    const currentIdx = STAGES.indexOf(student.stage as (typeof STAGES)[number]);
    if (currentIdx === STAGES.length - 1) {
      toast.info("Student already at final stage");
      return;
    }
    const nextStage = STAGES[currentIdx + 1];
    setAdvancingStudentId(student.id);
    try {
      await updateStudentStage.mutateAsync({
        id: student.id,
        stage: nextStage,
      });
      toast.success(`${student.name} advanced to ${nextStage}`);
    } catch {
      toast.error("Failed to advance stage");
    } finally {
      setAdvancingStudentId(null);
    }
  };

  const handleAddMoU = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collegeName.trim() || !city.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      await addMoU.mutateAsync({
        collegeName: collegeName.trim(),
        city: city.trim(),
      });
      toast.success("MoU added successfully");
      setCollegeName("");
      setCity("");
      setShowMouForm(false);
    } catch {
      toast.error("Failed to add MoU");
    }
  };

  const handleEnrollStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !selectedCollegeId || !studentEmail.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      await enrollStudent.mutateAsync({
        name: studentName.trim(),
        collegeId: BigInt(selectedCollegeId),
        email: studentEmail.trim(),
      });
      toast.success("Student enrolled");
      setStudentName("");
      setSelectedCollegeId("");
      setStudentEmail("");
      setShowStudentForm(false);
    } catch {
      toast.error("Failed to enroll student");
    }
  };

  const getCollegeName = (collegeId: bigint) => {
    const c = colleges.find((c) => c.id === collegeId);
    return c?.collegeName ?? `College #${String(collegeId)}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3"
      >
        <div className="w-9 h-9 rounded-xl bg-emerald-400/10 border border-emerald-400/25 flex items-center justify-center">
          <GraduationCap className="w-4.5 h-4.5 text-emerald-400" />
        </div>
        <div>
          <h2 className="font-display font-bold text-foreground text-lg">
            College MoU
          </h2>
          <p className="text-xs text-muted-foreground">
            Training → Internship → Job pipeline
          </p>
        </div>
      </motion.div>

      {/* Pipeline Visual */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4"
      >
        <p className="text-xs text-muted-foreground mb-3 font-medium uppercase tracking-wider">
          Student Pipeline
        </p>
        <div className="flex items-center gap-3 flex-wrap">
          {STAGES.map((stage, i) => {
            const Icon = STAGE_ICONS[stage];
            return (
              <div key={stage} className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-emerald-400/20 bg-background text-xs font-medium text-foreground">
                  <Icon className="w-3.5 h-3.5 text-emerald-400" />
                  {stage}
                </div>
                {i < STAGES.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-emerald-400/50" />
                )}
              </div>
            );
          })}
        </div>
      </motion.div>

      <Tabs defaultValue="colleges" className="space-y-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <TabsList className="bg-secondary border border-border h-9 p-0.5 gap-0.5">
            <TabsTrigger
              value="colleges"
              data-ocid="college-mou.colleges.tab"
              className="text-xs px-4 h-8 data-[state=active]:bg-emerald-400/10 data-[state=active]:text-emerald-400 data-[state=active]:shadow-none"
            >
              <GraduationCap className="w-3.5 h-3.5 mr-1.5" />
              Colleges
            </TabsTrigger>
            <TabsTrigger
              value="students"
              data-ocid="college-mou.students.tab"
              className="text-xs px-4 h-8 data-[state=active]:bg-emerald-400/10 data-[state=active]:text-emerald-400 data-[state=active]:shadow-none"
            >
              <Users className="w-3.5 h-3.5 mr-1.5" />
              Students
            </TabsTrigger>
          </TabsList>

          {isAdmin && (
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowMouForm((v) => !v)}
                data-ocid="college-mou.colleges.open_modal_button"
                className="h-8 text-xs gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Add MoU
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowStudentForm((v) => !v)}
                data-ocid="college-mou.students.open_modal_button"
                className="h-8 text-xs gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Enroll Student
              </Button>
            </div>
          )}
        </div>

        {/* Add MoU Form */}
        {isAdmin && showMouForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            data-ocid="college-mou.colleges.modal"
            className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-5"
          >
            <h3 className="text-sm font-semibold text-foreground mb-4">
              Add College MoU
            </h3>
            <form onSubmit={handleAddMoU} className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">
                  College Name
                </Label>
                <Input
                  placeholder="IIT Bombay"
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  data-ocid="college-mou.colleges.input"
                  className="h-9 text-sm bg-background"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">City</Label>
                <Input
                  placeholder="Mumbai"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  data-ocid="college-mou.colleges.input"
                  className="h-9 text-sm bg-background"
                />
              </div>
              <div className="sm:col-span-2 flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowMouForm(false)}
                  data-ocid="college-mou.colleges.cancel_button"
                  className="h-8 text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={addMoU.isPending}
                  data-ocid="college-mou.colleges.submit_button"
                  className="h-8 text-xs"
                >
                  {addMoU.isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                  ) : null}
                  Add MoU
                </Button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Enroll Student Form */}
        {isAdmin && showStudentForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            data-ocid="college-mou.students.modal"
            className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-5"
          >
            <h3 className="text-sm font-semibold text-foreground mb-4">
              Enroll Student
            </h3>
            <form
              onSubmit={handleEnrollStudent}
              className="grid sm:grid-cols-3 gap-4"
            >
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">
                  Student Name
                </Label>
                <Input
                  placeholder="Priya Sharma"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  data-ocid="college-mou.students.input"
                  className="h-9 text-sm bg-background"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">College</Label>
                <Select
                  value={selectedCollegeId}
                  onValueChange={setSelectedCollegeId}
                >
                  <SelectTrigger
                    data-ocid="college-mou.students.select"
                    className="h-9 text-sm bg-background"
                  >
                    <SelectValue placeholder="Select college" />
                  </SelectTrigger>
                  <SelectContent>
                    {colleges.map((c) => (
                      <SelectItem key={String(c.id)} value={String(c.id)}>
                        {c.collegeName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Email</Label>
                <Input
                  placeholder="priya@iitb.ac.in"
                  type="email"
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  data-ocid="college-mou.students.input"
                  className="h-9 text-sm bg-background"
                />
              </div>
              <div className="sm:col-span-3 flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowStudentForm(false)}
                  data-ocid="college-mou.students.cancel_button"
                  className="h-8 text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={enrollStudent.isPending}
                  data-ocid="college-mou.students.submit_button"
                  className="h-8 text-xs"
                >
                  {enrollStudent.isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                  ) : null}
                  Enroll Student
                </Button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Colleges Tab */}
        <TabsContent value="colleges" className="mt-0">
          {collegesLoading ? (
            <div
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
              data-ocid="college-mou.colleges.loading_state"
            >
              {["a", "b", "c"].map((k) => (
                <Skeleton key={k} className="h-36 rounded-xl bg-muted" />
              ))}
            </div>
          ) : colleges.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              data-ocid="college-mou.colleges.empty_state"
              className="rounded-xl border border-dashed border-border bg-card/40 py-16 flex flex-col items-center justify-center gap-3"
            >
              <GraduationCap className="w-8 h-8 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">No MoUs yet</p>
            </motion.div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {colleges.map((college, idx) => (
                <CollegeCard
                  key={String(college.id)}
                  college={college}
                  idx={idx}
                  isAdmin={!!isAdmin}
                  onStatusUpdate={handleStatusUpdate}
                  updatingId={updatingCollegeId}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Students Tab */}
        <TabsContent value="students" className="mt-0">
          {studentsLoading ? (
            <div
              data-ocid="college-mou.students.loading_state"
              className="flex items-center justify-center py-12"
            >
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : students.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              data-ocid="college-mou.students.empty_state"
              className="rounded-xl border border-dashed border-border bg-card/40 py-16 flex flex-col items-center justify-center gap-3"
            >
              <Users className="w-8 h-8 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">
                No students enrolled
              </p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-xl border border-border bg-card overflow-hidden"
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        Name
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        College
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        Email
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        Stage
                      </TableHead>
                      {isAdmin && (
                        <TableHead className="text-xs text-muted-foreground uppercase tracking-wider text-right">
                          Action
                        </TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((student, idx) => (
                      <TableRow
                        key={String(student.id)}
                        data-ocid={`college-mou.students.row.${idx + 1}`}
                        className="border-border hover:bg-secondary/30"
                      >
                        <TableCell className="text-sm font-medium text-foreground">
                          {student.name}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {getCollegeName(student.collegeId)}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground font-mono">
                          {student.email}
                        </TableCell>
                        <TableCell>
                          <StageIndicator currentStage={student.stage} />
                        </TableCell>
                        {isAdmin && (
                          <TableCell className="text-right">
                            {student.stage !== "Job" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleAdvanceStage(student)}
                                disabled={advancingStudentId === student.id}
                                data-ocid={`college-mou.students.edit_button.${idx + 1}`}
                                className="h-7 text-[11px] border-emerald-400/30 text-emerald-400 hover:bg-emerald-400/10"
                              >
                                {advancingStudentId === student.id ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  "Advance Stage →"
                                )}
                              </Button>
                            )}
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </motion.div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
