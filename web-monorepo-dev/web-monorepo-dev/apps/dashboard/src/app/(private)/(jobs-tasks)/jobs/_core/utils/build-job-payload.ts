import type { JobFormValues } from "../schemas/job-form.schema";
import type {
  BuildOpsDepartment,
  BuildOpsJobType,
  BuildOpsServiceAgreement,
  EmbeddedJobPayload,
} from "../types/create-job";

export type JobReferenceData = {
  departments: BuildOpsDepartment[];
  jobTypes: BuildOpsJobType[];
  serviceAgreements: BuildOpsServiceAgreement[];
};

/**
 * Resolves a job form's raw field values (ids) against the loaded reference
 * data. Returns null while any selected id doesn't (yet) match a loaded
 * department/job type/service agreement, e.g. before that data has loaded.
 */
export function buildJobPayload(
  values: JobFormValues,
  { departments, jobTypes, serviceAgreements }: JobReferenceData,
): EmbeddedJobPayload | null {
  const department = departments.find(
    (d) => d.id === values.buildOpsDepartmentId,
  );
  const jobType = jobTypes.find((jt) => jt.id === values.buildOpsJobTypeId);
  const serviceAgreement = serviceAgreements.find(
    (sa) => sa.id === values.serviceAgreementId,
  );

  if (!values.title.trim() || !department || !jobType || !serviceAgreement) {
    return null;
  }

  return {
    title: values.title,
    description: values.description,
    requestedInitialStatus: values.requestedInitialStatus,
    department: { id: department.id, name: department.tagName },
    jobType: {
      id: jobType.id,
      tagType: jobType.tagType,
      tagName: jobType.tagName,
    },
    serviceAgreement: {
      id: serviceAgreement.id,
      name: serviceAgreement.agreementName,
    },
  };
}
