import { useResumeStore } from '../../store/useResumeStore';
import { Field, TextInput } from '../common/FormFields';

export function PersonalInfoForm() {
  const personalInfo = useResumeStore((s) => s.resume.personalInfo);
  const updatePersonalInfo = useResumeStore((s) => s.updatePersonalInfo);

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
      <Field label="Full Name" htmlFor="pi-fullName">
        <TextInput
          id="pi-fullName"
          type="text"
          value={personalInfo.fullName}
          onChange={(e) => updatePersonalInfo({ fullName: e.target.value })}
          placeholder="Maya Patel"
          autoComplete="name"
        />
      </Field>

      <Field label="Job Title / Headline" htmlFor="pi-jobTitle">
        <TextInput
          id="pi-jobTitle"
          type="text"
          value={personalInfo.jobTitle}
          onChange={(e) => updatePersonalInfo({ jobTitle: e.target.value })}
          placeholder="Senior Full-Stack Engineer"
        />
      </Field>

      <Field label="Email" htmlFor="pi-email">
        <TextInput
          id="pi-email"
          type="email"
          value={personalInfo.email}
          onChange={(e) => updatePersonalInfo({ email: e.target.value })}
          placeholder="you@example.com"
          autoComplete="email"
        />
      </Field>

      <Field label="Phone" htmlFor="pi-phone">
        <TextInput
          id="pi-phone"
          type="tel"
          value={personalInfo.phone}
          onChange={(e) => updatePersonalInfo({ phone: e.target.value })}
          placeholder="+1 (555) 123-4567"
          autoComplete="tel"
        />
      </Field>

      <Field label="Location" htmlFor="pi-location" hint="City, State / Remote">
        <TextInput
          id="pi-location"
          type="text"
          value={personalInfo.location}
          onChange={(e) => updatePersonalInfo({ location: e.target.value })}
          placeholder="San Francisco, CA"
        />
      </Field>

      <Field label="Website / Portfolio" htmlFor="pi-website">
        <TextInput
          id="pi-website"
          type="url"
          value={personalInfo.website}
          onChange={(e) => updatePersonalInfo({ website: e.target.value })}
          placeholder="yourname.dev"
        />
      </Field>

      <Field label="LinkedIn" htmlFor="pi-linkedin">
        <TextInput
          id="pi-linkedin"
          type="url"
          value={personalInfo.linkedin}
          onChange={(e) => updatePersonalInfo({ linkedin: e.target.value })}
          placeholder="linkedin.com/in/yourhandle"
        />
      </Field>

      <Field label="GitHub" htmlFor="pi-github">
        <TextInput
          id="pi-github"
          type="url"
          value={personalInfo.github}
          onChange={(e) => updatePersonalInfo({ github: e.target.value })}
          placeholder="github.com/yourhandle"
        />
      </Field>
    </div>
  );
}
