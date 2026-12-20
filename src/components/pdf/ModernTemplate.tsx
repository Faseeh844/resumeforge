import { Document, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { ResumeDocumentModel, type ResumeData, type SectionId } from '../../domain';
import { FileService } from '../../services';
import { MODERN_SCALE } from './pdfStyles';

interface ModernTemplateProps {
  data: ResumeData;
}

export function ModernTemplate({ data }: ModernTemplateProps) {
  const { personalInfo, experience, projects, education, skills, settings } = data;
  const s = MODERN_SCALE[settings.fontSize];
  const accent = settings.accentColor || '#3730a3';
  const visibleSections = new ResumeDocumentModel(data).getVisiblePrintableSections();

  const styles = StyleSheet.create({
    page: {
      fontFamily: 'Helvetica',
      fontSize: s.body,
      lineHeight: s.lineHeight,
      color: '#1e293b',
      paddingTop: s.pagePaddingV,
      paddingBottom: s.pagePaddingV,
      paddingHorizontal: s.pagePaddingH,
      backgroundColor: '#ffffff',
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 20,
      borderBottomWidth: 2,
      borderBottomColor: accent,
      paddingBottom: 12,
      marginBottom: s.headerGap,
    },
    headerLeft: {
      flex: 1,
      minWidth: 0,
      paddingTop: 2,
    },
    name: {
      fontFamily: 'Helvetica-Bold',
      fontSize: s.name,
      color: '#0f172a',
      letterSpacing: -0.2,
      lineHeight: 1.15,
      marginBottom: 5,
    },
    jobTitle: {
      fontFamily: 'Helvetica-Bold',
      fontSize: s.title,
      color: accent,
      lineHeight: 1.25,
    },
    headerRight: {
      alignItems: 'flex-end',
      fontSize: s.small,
      color: '#475569',
      flexShrink: 0,
      lineHeight: 1.38,
    },
    contactLine: {
      marginBottom: 2,
      textAlign: 'right',
    },
    contactLineLast: {
      marginBottom: 0,
      textAlign: 'right',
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
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 7,
      gap: 8,
    },
    sectionAccentBar: {
      width: 3,
      height: s.sectionTitle,
      backgroundColor: accent,
      borderRadius: 1,
    },
    sectionTitle: {
      fontFamily: 'Helvetica-Bold',
      fontSize: s.sectionTitle,
      color: accent,
      textTransform: 'uppercase',
      letterSpacing: 1.1,
      lineHeight: 1.1,
    },
    sectionRule: {
      flex: 1,
      height: 0.75,
      backgroundColor: '#cbd5e1',
    },
    summaryText: {
      fontSize: s.body,
      color: '#334155',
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
      gap: 12,
    },
    itemTitle: {
      fontFamily: 'Helvetica-Bold',
      fontSize: s.itemTitle,
      color: '#0f172a',
      lineHeight: 1.25,
      flexShrink: 1,
    },
    itemDate: {
      fontFamily: 'Helvetica-Bold',
      fontSize: s.small,
      color: '#64748b',
      lineHeight: 1.25,
      flexShrink: 0,
    },
    itemMetaRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      marginTop: 1.5,
      gap: 10,
    },
    itemCompany: {
      fontFamily: 'Helvetica-Bold',
      fontSize: s.small,
      color: '#475569',
      lineHeight: 1.25,
    },
    itemLocation: {
      fontFamily: 'Helvetica',
      fontSize: s.small,
      color: '#64748b',
      lineHeight: 1.25,
    },
    bulletList: {
      marginTop: 4,
    },
    bulletRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: s.bulletGap,
      paddingLeft: 3,
    },
    bulletRowLast: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 0,
      paddingLeft: 3,
    },
    bulletDot: {
      width: 10,
      fontSize: s.body,
      lineHeight: s.lineHeight,
      color: accent,
      fontFamily: 'Helvetica-Bold',
    },
    bulletText: {
      flex: 1,
      fontSize: s.body,
      color: '#334155',
      lineHeight: s.lineHeight,
    },
    techStack: {
      fontFamily: 'Helvetica-Oblique',
      fontSize: s.small,
      color: '#64748b',
      marginTop: 1.5,
      lineHeight: 1.25,
    },
    skillsGrid: {
      flexDirection: 'column',
      gap: 4.5,
    },
    skillRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    skillLabel: {
      fontFamily: 'Helvetica-Bold',
      fontSize: s.body,
      lineHeight: s.lineHeight,
      color: '#0f172a',
      width: 118,
      flexShrink: 0,
    },
    skillValues: {
      flex: 1,
      fontSize: s.body,
      color: '#334155',
      lineHeight: s.lineHeight,
    },
  });

  const SectionHeading = ({ title }: { title: string }) => (
    <View style={styles.sectionHeaderRow}>
      <View style={styles.sectionAccentBar} />
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionRule} />
    </View>
  );

  const rightContacts: { key: string; label: string; href?: string }[] = [];
  if (personalInfo.email.trim()) {
    rightContacts.push({
      key: 'email',
      label: personalInfo.email.trim(),
      href: `mailto:${personalInfo.email.trim()}`,
    });
  }
  if (personalInfo.phone.trim()) {
    rightContacts.push({
      key: 'phone',
      label: personalInfo.phone.trim(),
      href: `tel:${personalInfo.phone.trim().replace(/\s+/g, '')}`,
    });
  }
  if (personalInfo.location.trim()) {
    rightContacts.push({ key: 'loc', label: personalInfo.location.trim() });
  }
  if (personalInfo.website.trim()) {
    rightContacts.push({
      key: 'web',
      label: FileService.displayUrl(personalInfo.website),
      href: FileService.formatExternalUrl(personalInfo.website),
    });
  }
  if (personalInfo.linkedin.trim()) {
    rightContacts.push({
      key: 'li',
      label: FileService.displayUrl(personalInfo.linkedin),
      href: FileService.formatExternalUrl(personalInfo.linkedin),
    });
  }
  if (personalInfo.github.trim()) {
    rightContacts.push({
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
            <SectionHeading title="Summary" />
            <Text style={styles.summaryText}>{personalInfo.summary.trim()}</Text>
          </View>
        );

      case 'experience': {
        const items = experience.filter(
          (e) => e.company.trim() || e.role.trim() || ResumeDocumentModel.cleanBullets(e.bullets).length > 0
        );
        return (
          <View key="experience" style={sectionStyle}>
            <SectionHeading title="Experience" />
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
                      <View style={styles.itemMetaRow}>
                        <Text style={styles.itemCompany}>
                          {item.role.trim() ? item.company.trim() : ''}
                        </Text>
                        {item.location.trim() ? (
                          <Text style={styles.itemLocation}>{item.location.trim()}</Text>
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
                          <Text style={styles.bulletDot}>•</Text>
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
            <SectionHeading title="Projects" />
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
                      <Text style={styles.techStack}>{item.techStack.trim()}</Text>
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
                          <Text style={styles.bulletDot}>•</Text>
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
            <SectionHeading title="Education" />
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
                  <View style={styles.itemMetaRow}>
                    <Text style={styles.itemCompany}>
                      {[
                        item.institution.trim() ? item.degree.trim() : '',
                        item.gpa.trim() ? `GPA: ${item.gpa.trim()}` : '',
                      ]
                        .filter(Boolean)
                        .join('  ·  ')}
                    </Text>
                    {item.location.trim() ? (
                      <Text style={styles.itemLocation}>{item.location.trim()}</Text>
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
            <SectionHeading title="Skills" />
            <View style={styles.skillsGrid}>
              {items.map((group) => (
                <View key={group.id} style={styles.skillRow} wrap={false}>
                  {group.category.trim() ? (
                    <Text style={styles.skillLabel}>{group.category.trim()}</Text>
                  ) : null}
                  <Text style={styles.skillValues}>{group.items.join(', ')}</Text>
                </View>
              ))}
            </View>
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
            <SectionHeading title={custom.title.trim() || 'Custom Section'} />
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
                      <Text style={styles.itemCompany}>{entry.subtitle.trim()}</Text>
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
                          <Text style={styles.bulletDot}>•</Text>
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
          <View style={styles.headerLeft}>
            <Text style={styles.name}>{personalInfo.fullName.trim() || 'Your Name'}</Text>
            {personalInfo.jobTitle.trim() ? (
              <Text style={styles.jobTitle}>{personalInfo.jobTitle.trim()}</Text>
            ) : null}
          </View>
          {rightContacts.length > 0 ? (
            <View style={styles.headerRight}>
              {rightContacts.map((item, idx) => {
                const lineStyle =
                  idx === rightContacts.length - 1 ? styles.contactLineLast : styles.contactLine;
                return item.href ? (
                  <Link key={item.key} src={item.href} style={[lineStyle, styles.link]}>
                    {item.label}
                  </Link>
                ) : (
                  <Text key={item.key} style={lineStyle}>
                    {item.label}
                  </Text>
                );
              })}
            </View>
          ) : null}
        </View>

        {visibleSections.map((id, idx) => renderSection(id, idx === visibleSections.length - 1))}
      </Page>
    </Document>
  );
}
