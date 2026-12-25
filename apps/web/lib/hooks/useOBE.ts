import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import type {
  Organization, Faculty, Department, Program, CurriculumVersion,
  PLO, PI, Course, CourseVersion, CLO, CLOPLOMapping, CLOPIMapping,
  CreateProgramDto, CreateCurriculumVersionDto, CreatePLODto, CreatePIDto,
  CreateCLODto, CreateCourseDto, CreateCourseVersionDto,
} from "@/types/obe";

const BASE = "/obe";

// ─── Helpers ──────────────────────────────────────────────────────────────
function list<T>(path: string, params?: Record<string, string>) {
  return apiClient.get<T[]>(`${BASE}${path}`, { params }).then((r) => r.data);
}
function get<T>(path: string) {
  return apiClient.get<T>(`${BASE}${path}`).then((r) => r.data);
}
function post<T>(path: string, data: unknown) {
  return apiClient.post<T>(`${BASE}${path}`, data).then((r) => r.data);
}
function patch<T>(path: string, data: unknown) {
  return apiClient.patch<T>(`${BASE}${path}`, data).then((r) => r.data);
}
function archive(path: string) {
  return apiClient.post(`${BASE}${path}/archive`).then((r) => r.data);
}

// ─── Organizations ─────────────────────────────────────────────────────────
export const useOrganizations = () =>
  useQuery({ queryKey: ["organizations"], queryFn: () => list<Organization>("/organizations") });

export const useCreateOrganization = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; shortName?: string }) => post<Organization>("/organizations", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["organizations"] }),
  });
};

// ─── Faculties ─────────────────────────────────────────────────────────────
export const useFaculties = (organizationId?: string) =>
  useQuery({
    queryKey: ["faculties", organizationId],
    queryFn: () => list<Faculty>("/faculties", organizationId ? { organizationId } : undefined),
    enabled: true,
  });

export const useCreateFaculty = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { organizationId: string; name: string; shortName?: string }) =>
      post<Faculty>("/faculties", data),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ["faculties", vars.organizationId] }),
  });
};

// ─── Departments ────────────────────────────────────────────────────────────
export const useDepartments = (facultyId?: string) =>
  useQuery({
    queryKey: ["departments", facultyId],
    queryFn: () => list<Department>("/departments", facultyId ? { facultyId } : undefined),
  });

export const useCreateDepartment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { facultyId: string; name: string; shortName?: string }) =>
      post<Department>("/departments", data),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ["departments", vars.facultyId] }),
  });
};

// ─── Programs ──────────────────────────────────────────────────────────────
export const usePrograms = (departmentId?: string) =>
  useQuery({
    queryKey: ["programs", departmentId],
    queryFn: () => list<Program>("/programs", departmentId ? { departmentId } : undefined),
  });

export const useProgram = (id: string) =>
  useQuery({ queryKey: ["programs", id], queryFn: () => get<Program>(`/programs/${id}`), enabled: !!id });

export const useCreateProgram = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateProgramDto) => post<Program>("/programs", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["programs"] }),
  });
};

export const useUpdateProgram = (id: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<CreateProgramDto>) => patch<Program>(`/programs/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["programs"] }),
  });
};

export const useArchiveProgram = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => archive(`/programs/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["programs"] }),
  });
};

// ─── Curriculum Versions ────────────────────────────────────────────────────
export const useCurriculumVersions = (programId?: string) =>
  useQuery({
    queryKey: ["curriculum-versions", programId],
    queryFn: () => list<CurriculumVersion>("/curriculum-versions", programId ? { programId } : undefined),
    enabled: !!programId,
  });

export const useCurriculumVersion = (id: string) =>
  useQuery({
    queryKey: ["curriculum-versions", id],
    queryFn: () => get<CurriculumVersion>(`/curriculum-versions/${id}`),
    enabled: !!id,
  });

export const useCreateCurriculumVersion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCurriculumVersionDto) => post<CurriculumVersion>("/curriculum-versions", data),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ["curriculum-versions", vars.programId] }),
  });
};

export const useArchiveCurriculumVersion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => archive(`/curriculum-versions/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["curriculum-versions"] }),
  });
};

// ─── PLOs ──────────────────────────────────────────────────────────────────
export const usePLOs = (curriculumVersionId?: string) =>
  useQuery({
    queryKey: ["plos", curriculumVersionId],
    queryFn: () => list<PLO>("/plos", curriculumVersionId ? { curriculumVersionId } : undefined),
    enabled: !!curriculumVersionId,
  });

export const useCreatePLO = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePLODto) => post<PLO>("/plos", data),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ["plos", vars.curriculumVersionId] }),
  });
};

export const useUpdatePLO = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: Partial<CreatePLODto> & { id: string }) =>
      patch<PLO>(`/plos/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["plos"] }),
  });
};

export const useArchivePLO = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => archive(`/plos/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["plos"] }),
  });
};

// ─── PIs ───────────────────────────────────────────────────────────────────
export const usePIs = (ploId?: string) =>
  useQuery({
    queryKey: ["pis", ploId],
    queryFn: () => list<PI>("/pis", ploId ? { ploId } : undefined),
    enabled: !!ploId,
  });

export const useCreatePI = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePIDto) => post<PI>("/pis", data),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ["pis", vars.ploId] }),
  });
};

export const useArchivePI = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => archive(`/pis/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pis"] }),
  });
};

// ─── Courses ───────────────────────────────────────────────────────────────
export const useCourses = (organizationId?: string) =>
  useQuery({
    queryKey: ["courses", organizationId],
    queryFn: () => list<Course>("/courses", organizationId ? { organizationId } : undefined),
  });

export const useCreateCourse = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCourseDto) => post<Course>("/courses", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["courses"] }),
  });
};

// ─── Course Versions ────────────────────────────────────────────────────────
export const useCourseVersions = (params?: { curriculumVersionId?: string; courseId?: string }) =>
  useQuery({
    queryKey: ["course-versions", params],
    queryFn: () => list<CourseVersion>("/course-versions", params as Record<string, string>),
    enabled: !!(params?.curriculumVersionId || params?.courseId),
  });

export const useCreateCourseVersion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCourseVersionDto) => post<CourseVersion>("/course-versions", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["course-versions"] }),
  });
};

// ─── CLOs ──────────────────────────────────────────────────────────────────
export const useCLOs = (courseVersionId?: string) =>
  useQuery({
    queryKey: ["clos", courseVersionId],
    queryFn: () => list<CLO>("/clos", courseVersionId ? { courseVersionId } : undefined),
    enabled: !!courseVersionId,
  });

export const useCreateCLO = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCLODto) => post<CLO>("/clos", data),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ["clos", vars.courseVersionId] }),
  });
};

export const useArchiveCLO = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => archive(`/clos/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["clos"] }),
  });
};

// ─── Mappings CLO–PLO ───────────────────────────────────────────────────────
export const useCLOPLOMappings = (params?: { cloId?: string; ploId?: string }) =>
  useQuery({
    queryKey: ["mappings-clo-plo", params],
    queryFn: () => list<CLOPLOMapping>("/mappings/clo-plo", params as Record<string, string>),
    enabled: !!(params?.cloId || params?.ploId),
  });

export const useCreateCLOPLOMapping = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { cloId: string; ploId: string }) => post<CLOPLOMapping>("/mappings/clo-plo", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["mappings-clo-plo"] }),
  });
};

export const useArchiveCLOPLOMapping = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => archive(`/mappings/clo-plo/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["mappings-clo-plo"] }),
  });
};

// ─── Mappings CLO–PI ────────────────────────────────────────────────────────
export const useCLOPIMappings = (params?: { cloId?: string; piId?: string }) =>
  useQuery({
    queryKey: ["mappings-clo-pi", params],
    queryFn: () => list<CLOPIMapping>("/mappings/clo-pi", params as Record<string, string>),
    enabled: !!(params?.cloId || params?.piId),
  });

export const useCreateCLOPIMapping = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { cloId: string; piId: string }) => post<CLOPIMapping>("/mappings/clo-pi", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["mappings-clo-pi"] }),
  });
};

export const useArchiveCLOPIMapping = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => archive(`/mappings/clo-pi/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["mappings-clo-pi"] }),
  });
};
