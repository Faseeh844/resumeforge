import { Document, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { Fragment } from 'react';
import { ResumeDocumentModel, type ResumeData, type SectionId } from '../../domain';
import { FileService } from '../../services';
import { CLASSIC_SCALE } from './pdfStyles';

interface ClassicTemplateProps {
  data: ResumeData;
}

export function ClassicTemplate({ data }: ClassicTemplateProps) {
  const { personalInfo, experience, projects, education, skills, settings } = data;
  const s = CLASSIC_SCALE[settings.fontSize];
  const accent = settings.accentColor || '#1e293b';
  const visibleSections = new ResumeDocumentModel(data).getVisiblePrintableSections();

  const styles = StyleSheet.create({
    page: {
      fontFamily: 'Times-Roman',
      fontSize: s.body,
      lineHeight: s.lineHeight,
      color: '#111827',
      paddingTop: s.pagePaddingV,
      paddingBottom: s.pagePaddingV,
      paddingHorizontal: s.pagePaddingH,
      backgroundColor: '#ffffff',
    },
    header: {
      alignItems: 'center',
      marginBottom: s.headerGap,
      paddingBottom: 2,
    },
    name: {
      fontFamily: 'Times-Bold',
      fontSize: s.name,
      color: '#0f172a',
      letterSpacing: 0.4,
      lineHeight: 1.18,
      marginBottom: 4,
    },
    jobTitle: {
      fontFamily: 'Times-Italic',
      fontSize: s.title,
      color: '#374151',
      lineHeight: 1.25,
      marginBottom: 6,
    },
    contactRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      alignItems: 'center',
      fontSize: s.small,
      lineHeight: 1.4,
      color: '#374151',
      maxWidth: '100%',
    },
    contactSep: {
      marginHorizontal: 6,
      color: '#9ca3af',
    },
    link: {
      color: accent,
      textDecoration: 'none',
    },
    section: {
      marginBottom: s.sectionGap,
    },
    sectionLast: {
      marginBottom: 0,
    },
    sectionTitle: {
      fontFamily: 'Times-Bold',
      fontSize: s.sectionTitle,
      color: '#0f172a',
      textTransform: 'uppercase',
      letterSpacing: 0.9,
      borderBottomWidth: 0.9,
      borderBottomColor: accent,
      paddingBottom: 3.5,
      marginBottom: 7,
      lineHeight: 1.15,
    },
    summaryText: {
      fontSize: s.body,
      color: '#1f2937',
      lineHeight: s.lineHeight,
    },
    item: {
      marginBottom: s.itemGap,
    },
    itemLast: {
      marginBottom: 0,
    },
    rowBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      gap: 10,
    },
    itemTitle: {
      fontFamily: 'Times-Bold',
      fontSize: s.itemTitle,
      color: '#0f172a',
      lineHeight: 1.25,
      flexShrink: 1,
    },
    itemDate: {
      fontFamily: 'Times-Roman',
      fontSize: s.small,
      color: '#374151',
      lineHeight: 1.25,
      flexShrink: 0,
    },
    itemSubtitle: {
      fontFamily: 'Times-Italic',
      fontSize: s.small,
      color: '#374151',
      lineHeight: 1.25,
      marginTop: 1.5,
    },
    bulletList: {
      marginTop: 4,
    },
    bulletRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: s.bulletGap,
      paddingLeft: 4,
    },
    bulletRowLast: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 0,
      paddingLeft: 4,
    },
    bulletGlyph: {
      width: 11,
      fontSize: s.body,
      lineHeight: s.lineHeight,
      color: '#374151',
    },
    bulletText: {
      flex: 1,
      fontSize: s.body,
      color: '#1f2937',
      lineHeight: s.lineHeight,
    },
    skillLine: {
      marginBottom: 3.5,
      fontSize: s.body,
      lineHeight: s.lineHeight,
    },
    skillLineLast: {
      marginBottom: 0,
      fontSize: s.body,
      lineHeight: s.lineHeight,
    },
    skillCategory: {
      fontFamily: 'Times-Bold',
      color: '#0f172a',
    },
    skillItems: {
      color: '#1f2937',
    },
  });

  const contactParts: { key: string; label: string; href?: string }[] = [];
  if (personalInfo.location.trim()) {
    contactParts.push({ key: 'loc', label: personalInfo.location.trim() });
  }
  if (personalInfo.email.trim()) {
    contactParts.push({
      key: 'email',
      label: personalInfo.email.trim(),
      href: `mailto:${personalInfo.email.trim()}`,
    });
  }
  if (personalInfo.phone.trim()) {
    contactParts.push({
      key: 'phone',
      label: personalInfo.phone.trim(),
      href: `tel:${personalInfo.phone.trim().replace(/\s+/g, '')}`,
    });
  }
  if (personalInfo.website.trim()) {
    contactParts.push({
      key: 'web',
      label: FileService.displayUrl(personalInfo.website),
      href: FileService.formatExternalUrl(personalInfo.website),
    });
  }
  if (personalInfo.linkedin.trim()) {
    contactParts.push({
      key: 'li',
      label: FileService.displayUrl(personalInfo.linkedin),
      href: FileService.formatExternalUrl(personalInfo.linkedin),
    });
  }
  if (personalInfo.github.trim()) {
    contactParts.push({
      key: 'gh',
      label: FileService.displayUrl(personalInfo.github),
      href: FileService.formatExternalUrl(personalInfo.github),
    });
  }

  const renderSection = (sectionId: SectionId, isLastSection: boolean) => {
    const sectionStyle = isLastSection ? styles.sectionLast : styles.section;

    switch (sectionId) {
      case 'summary':
        return (
          <View key="summary" style={sectionStyle}>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text style={styles.summaryText}>{personalInfo.summary.trim()}</Text>
          </View>
        );

      case 'experience': {
        const items = experience.filter(
          (e) => e.company.trim() || e.role.trim() || ResumeDocumentModel.cleanBullets(e.bullets).length > 0
        );
        return (
          <View key="experience" style={sectionStyle}>
            <Text style={styles.sectionTitle}>Work Experience</Text>
            {items.map((item, idx) => {
              const bullets = ResumeDocumentModel.cleanBullets(item.bullets);
              const dateRange = ResumeDocumentModel.formatDateRange(item.startDate, item.endDate, item.current);
              return (
                <View
                  key={item.id}
                  style={idx === items.length - 1 ? styles.itemLast : styles.item}
                >
                  <View wrap={false}>
                    <View style={styles.rowBetween}>
                      <Text style={styles.itemTitle}>
                        {item.role.trim() || item.company.trim()}
                      </Text>
                      {dateRange ? <Text style={styles.itemDate}>{dateRange}</Text> : null}
                    </View>
                    {item.company.trim() || item.location.trim() ? (
                      <View style={styles.rowBetween}>
                        <Text style={styles.itemSubtitle}>
                          {item.role.trim() ? item.company.trim() : ''}
                        </Text>
                        {item.location.trim() ? (
                          <Text style={styles.itemSubtitle}>{item.location.trim()}</Text>
                        ) : null}
                      </View>
                    ) : null}
                  </View>
                  {bullets.length > 0 ? (
                    <View style={styles.bulletList}>
                      {bullets.map((bullet, bIdx) => (
                        <View
                          key={bIdx}
                          style={bIdx === bullets.length - 1 ? styles.bulletRowLast : styles.bulletRow}
                          wrap={false}
                        >
                          <Text style={styles.bulletGlyph}>•</Text>
                          <Text style={styles.bulletText}>{bullet}</Text>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        );
      }

      case 'projects': {
        const items = projects.filter(
          (p) => p.name.trim() || p.techStack.trim() || ResumeDocumentModel.cleanBullets(p.bullets).length > 0
        );
        return (
          <View key="projects" style={sectionStyle}>
            <Text style={styles.sectionTitle}>Projects</Text>
            {items.map((item, idx) => {
              const bullets = ResumeDocumentModel.cleanBullets(item.bullets);
              return (
                <View
                  key={item.id}
                  style={idx === items.length - 1 ? styles.itemLast : styles.item}
                >
                  <View wrap={false}>
                    <View style={styles.rowBetween}>
                      <Text style={styles.itemTitle}>{item.name.trim() || 'Project'}</Text>
                      {item.link.trim() ? (
                        <Link
                          src={FileService.formatExternalUrl(item.link)}
                          style={[styles.itemDate, styles.link]}
                        >
                          {FileService.displayUrl(item.link)}
                        </Link>
                      ) : null}
                    </View>
                    {item.techStack.trim() ? (
                      <Text style={styles.itemSubtitle}>{item.techStack.trim()}</Text>
                    ) : null}
                  </View>
                  {bullets.length > 0 ? (
                    <View style={styles.bulletList}>
                      {bullets.map((bullet, bIdx) => (
                        <View
                          key={bIdx}
                          style={bIdx === bullets.length - 1 ? styles.bulletRowLast : styles.bulletRow}
                          wrap={false}
                        >
                          <Text style={styles.bulletGlyph}>•</Text>
                          <Text style={styles.bulletText}>{bullet}</Text>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        );
      }

      case 'education': {
        const items = education.filter((e) => e.institution.trim() || e.degree.trim());
        return (
          <View key="education" style={sectionStyle}>
            <Text style={styles.sectionTitle}>Education</Text>
            {items.map((item, idx) => {
              const dateRange = ResumeDocumentModel.formatDateRange(item.startDate, item.endDate);
              return (
                <View
                  key={item.id}
                  style={idx === items.length - 1 ? styles.itemLast : styles.item}
                  wrap={false}
                >
                  <View style={styles.rowBetween}>
                    <Text style={styles.itemTitle}>
                      {item.institution.trim() || item.degree.trim()}
                    </Text>
                    {dateRange ? <Text style={styles.itemDate}>{dateRange}</Text> : null}
                  </View>
                  <View style={styles.rowBetween}>
                    <Text style={styles.itemSubtitle}>
                      {[
                        item.institution.trim() ? item.degree.trim() : '',
                        item.gpa.trim() ? `GPA: ${item.gpa.trim()}` : '',
                      ]
                        .filter(Boolean)
                        .join('  ·  ')}
                    </Text>
                    {item.location.trim() ? (
                      <Text style={styles.itemSubtitle}>{item.location.trim()}</Text>
                    ) : null}
                  </View>
                </View>
              );
            })}
          </View>
        );
      }

      case 'skills': {
        const items = skills.filter((g) => g.category.trim() || g.items.length > 0);
        return (
          <View key="skills" style={sectionStyle}>
            <Text style={styles.sectionTitle}>Skills</Text>
            {items.map((group, idx) => (
              <Text
                key={group.id}
                style={idx === items.length - 1 ? styles.skillLineLast : styles.skillLine}
              >
                {group.category.trim() ? (
                  <Text style={styles.skillCategory}>{group.category.trim()}: </Text>
                ) : null}
                <Text style={styles.skillItems}>{group.items.join(', ')}</Text>
              </Text>
            ))}
          </View>
        );
      }

      default: {
        const custom = data.customSections.find((s) => s.id === sectionId);
        if (!custom) return null;
        const items = custom.entries.filter(
          (entry) =>
            entry.title.trim() ||
            entry.subtitle.trim() ||
            entry.date.trim() ||
            ResumeDocumentModel.cleanBullets(entry.bullets).length > 0
        );
        return (
          <View key={custom.id} style={sectionStyle}>
            <Text style={styles.sectionTitle}>{custom.title.trim() || 'Custom Section'}</Text>
            {items.map((entry, idx) => {
              const bullets = ResumeDocumentModel.cleanBullets(entry.bullets);
              return (
                <View
                  key={entry.id}
                  style={idx === items.length - 1 ? styles.itemLast : styles.item}
                >
                  <View wrap={false}>
                    <View style={styles.rowBetween}>
                      <Text style={styles.itemTitle}>
                        {entry.title.trim() || entry.subtitle.trim()}
                      </Text>
                      {entry.date.trim() ? (
                        <Text style={styles.itemDate}>{entry.date.trim()}</Text>
                      ) : null}
                    </View>
                    {entry.title.trim() && entry.subtitle.trim() ? (
                      <Text style={styles.itemSubtitle}>{entry.subtitle.trim()}</Text>
                    ) : null}
                  </View>
                  {bullets.length > 0 ? (
                    <View style={styles.bulletList}>
                      {bullets.map((bullet, bIdx) => (
                        <View
                          key={bIdx}
                          style={bIdx === bullets.length - 1 ? styles.bulletRowLast : styles.bulletRow}
                          wrap={false}
                        >
                          <Text style={styles.bulletGlyph}>•</Text>
                          <Text style={styles.bulletText}>{bullet}</Text>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        );
      }
    }
  };

  return (
    <Document
      title={personalInfo.fullName ? `${personalInfo.fullName} — Resume` : 'Resume'}
      author={personalInfo.fullName || undefined}
      subject="Resume"
    >
      <Page size="LETTER" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.name}>{personalInfo.fullName.trim() || 'Your Name'}</Text>
          {personalInfo.jobTitle.trim() ? (
            <Text style={styles.jobTitle}>{personalInfo.jobTitle.trim()}</Text>
          ) : null}
          {contactParts.length > 0 ? (
            <View style={styles.contactRow}>
              {contactParts.map((part, idx) => (
                <Fragment key={part.key}>
                  {idx > 0 ? <Text style={styles.contactSep}>|</Text> : null}
                  {part.href ? (
                    <Link src={part.href} style={styles.link}>
                      {part.label}
                    </Link>
                  ) : (
                    <Text>{part.label}</Text>
                  )}
                </Fragment>
              ))}
            </View>
          ) : null}
        </View>

        {visibleSections.map((id, idx) => renderSection(id, idx === visibleSections.length - 1))}
      </Page>
    </Document>
  );
}
