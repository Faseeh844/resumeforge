import type { ResumeData } from '../../domain';
import { ClassicTemplate } from './ClassicTemplate';
import { ModernTemplate } from './ModernTemplate';

interface ResumeDocumentProps {
  data: ResumeData;
}

export function ResumeDocument({ data }: ResumeDocumentProps) {
  if (data.settings.template === 'modern') {
    return <ModernTemplate data={data} />;
  }
  return <ClassicTemplate data={data} />;
}
