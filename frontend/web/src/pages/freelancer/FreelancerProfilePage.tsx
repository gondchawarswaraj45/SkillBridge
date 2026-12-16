import React from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Briefcase,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  FolderGit2,
  Github,
  GraduationCap,
  Linkedin,
  MapPin,
  Sparkles,
  Star,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

export const FreelancerProfilePage: React.FC = () => {
  const { freelancerProfile } = useApp();
  const toast = useToast();

  const experienceList = freelancerProfile.experienceHistory?.length
    ? freelancerProfile.experienceHistory
    : [
        {
          id: 'exp-default',
          company: 'CloudScale Technologies',
          title: freelancerProfile.professionalTitle,
          startDate: `${Math.max(2019, 2026 - freelancerProfile.experienceYears)}-01`,
          endDate: 'Present',
        },
      ];

  const educationList = freelancerProfile.educationHistory?.length
    ? freelancerProfile.educationHistory
    : [
        {
          id: 'edu-default',
          university: 'Pune Institute of Engineering & Tech',
          degree: 'B.E. Computer Engineering',
          certification: 'SkillBridge Verified Architect',
        },
      ];

  const handleDownloadResume = () => {
    const content = [
      `Curriculum Vitae — ${freelancerProfile.fullName}`,
      `Title: ${freelancerProfile.professionalTitle}`,
      `Email: ${freelancerProfile.email} | Location: ${freelancerProfile.location}`,
      `Hourly Rate: $${freelancerProfile.hourlyRate}/hr`,
      '',
      'Summary:',
      freelancerProfile.description,
      '',
      `Skills: ${freelancerProfile.skills.join(', ')}`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = freelancerProfile.resumeFileName || 'Resume-SkillBridge.txt';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Resume Downloaded', `Downloaded ${freelancerProfile.resumeFileName || 'Resume'}`);
  };

  return (
    <DashboardLayout role="freelancer">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BackButton />
          <div className="flex flex-wrap gap-2">
            <Link to="/freelancers/101">
              <Button variant="outline" size="sm">
                <Eye className="w-3.5 h-3.5" /> Preview Public Profile
              </Button>
            </Link>
            <Button variant="outline" size="sm" onClick={handleDownloadResume}>
              <Download className="w-3.5 h-3.5" /> Download Resume
            </Button>
            <Link to="/freelancer/ai/profile-optimizer">
              <Button variant="secondary" size="sm">
                <Sparkles className="w-3.5 h-3.5" /> Analyze Profile with AI
              </Button>
            </Link>
            <Link to="/freelancer/profile/edit">
              <Button variant="primary" size="sm">
                <Edit3 className="w-3.5 h-3.5" /> Edit Profile
              </Button>
            </Link>
          </div>
        </div>

        {/* 1. Personal Information Hero */}
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
            <div className="flex items-center gap-4">
              <Avatar name={freelancerProfile.fullName} size="xl" status="online" />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    {freelancerProfile.fullName}
                  </h1>
                  <Badge variant="success" size="sm">{freelancerProfile.availability}</Badge>
                </div>
                <p className="text-sm font-bold text-brand-600 dark:text-brand-400">
                  {freelancerProfile.professionalTitle}
                </p>
                <p className="text-xs text-slate-400 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {freelancerProfile.location}
                  </span>
                  <span>·</span>
                  <span>{freelancerProfile.experienceYears} years experience</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 text-amber-500 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-500" /> 4.98 (38 reviews)
                  </span>
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                ${freelancerProfile.hourlyRate}/hr
              </p>
              <p className="text-xs text-slate-400">{freelancerProfile.email}</p>
            </div>
          </div>

          {/* 2. Professional Summary */}
          <div className="space-y-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Professional Summary
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {freelancerProfile.description}
            </p>
          </div>

          {/* 3. Skills */}
          <div className="space-y-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Verified Technical Skills ({freelancerProfile.skills.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {freelancerProfile.skills.map((skill) => (
                <Badge key={skill} variant="primary" size="sm">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>

          {/* 8 & 9. Resume & Social Links */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs">
            <div className="space-y-1">
              <span className="text-slate-400 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" /> Active Resume
              </span>
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-white truncate">
                  {freelancerProfile.resumeFileName || 'Not uploaded'}
                </span>
                <Link to="/freelancer/resume" className="text-brand-500 font-bold hover:underline ml-2">
                  Manage
                </Link>
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400 flex items-center gap-1">
                <Github className="w-3.5 h-3.5" /> GitHub
              </span>
              <a
                href={freelancerProfile.githubUrl || 'https://github.com'}
                target="_blank"
                rel="noreferrer"
                className="text-brand-500 font-bold hover:underline block truncate"
              >
                {freelancerProfile.githubUrl || 'Connect GitHub in Edit Profile'}
              </a>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400 flex items-center gap-1">
                <Linkedin className="w-3.5 h-3.5" /> LinkedIn
              </span>
              <a
                href={freelancerProfile.linkedinUrl || 'https://linkedin.com'}
                target="_blank"
                rel="noreferrer"
                className="text-brand-500 font-bold hover:underline block truncate"
              >
                {freelancerProfile.linkedinUrl || 'Connect LinkedIn in Edit Profile'}
              </a>
            </div>
          </div>
        </Card>

        {/* 4, 5, 6. Experience, Education & Certifications */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 space-y-4">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-brand-500" /> Work Experience
            </h2>
            <div className="space-y-3">
              {experienceList.map((exp) => (
                <div key={exp.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-slate-900 dark:text-white">{exp.title}</span>
                    <Badge variant="neutral" size="sm">{exp.startDate} – {exp.endDate}</Badge>
                  </div>
                  <p className="text-brand-600 dark:text-brand-400 font-semibold">{exp.company}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-accent-500" /> Education &amp; Certifications
            </h2>
            <div className="space-y-3">
              {educationList.map((edu) => (
                <div key={edu.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1 text-xs">
                  <p className="font-extrabold text-slate-900 dark:text-white">{edu.degree}</p>
                  <p className="text-slate-500 dark:text-slate-400">{edu.university}</p>
                  {edu.certification && (
                    <p className="text-emerald-600 dark:text-emerald-400 font-semibold inline-flex items-center gap-1 pt-0.5">
                      <Award className="w-3.5 h-3.5" /> {edu.certification}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* 7 & 10. Portfolio & Ratings */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-brand-500" /> Portfolio ({freelancerProfile.portfolio.length})
              </h2>
              <Link to="/freelancer/portfolio" className="text-xs font-bold text-brand-500 hover:underline">
                Manage Portfolio →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {freelancerProfile.portfolio.map((item) => (
                <Link
                  key={item.id}
                  to={`/freelancer/portfolio/${item.id}`}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-brand-500 transition-colors space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">{item.title}</h3>
                    <ExternalLink className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{item.description}</p>
                </Link>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-5 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" /> Client Ratings &amp; Reviews
              </h2>
              <Badge variant="success" size="sm">4.98 ★</Badge>
            </div>
            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-1">
                <p className="font-extrabold text-slate-900 dark:text-white">Apex Financial Labs · 5.0 ★</p>
                <p className="text-slate-600 dark:text-slate-300">
                  &ldquo;Clean Spring Boot architecture and zero missed milestone dates.&rdquo;
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-1">
                <p className="font-extrabold text-slate-900 dark:text-white">HealthPulse AI · 4.95 ★</p>
                <p className="text-slate-600 dark:text-slate-300">
                  &ldquo;Superb communication inside the Kanban workspace and crisp documentation.&rdquo;
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};
