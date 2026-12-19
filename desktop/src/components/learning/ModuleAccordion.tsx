import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Circle,
  Video,
  FileText,
  File,
  Code,
  HelpCircle,
  ExternalLink,
  Layers,
} from "lucide-react";
import { CurriculumModule, CurriculumLesson } from "../../types/learning";

interface ModuleAccordionProps {
  modules: CurriculumModule[];
  currentLessonId?: string;
  onSelectLesson: (lesson: CurriculumLesson) => void;
  className?: string;
}

export function ModuleAccordion({
  modules,
  currentLessonId,
  onSelectLesson,
  className = "",
}: ModuleAccordionProps) {
  // By default, expand all modules or the module containing current lesson
  const [expandedModuleIds, setExpandedModuleIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    modules.forEach((mod) => {
      const containsCurrent = mod.lessons.some((l) => l.id === currentLessonId);
      initial[mod.id] = containsCurrent || modules.length === 1;
    });
    if (modules.length > 0 && !Object.values(initial).some(Boolean)) {
      initial[modules[0].id] = true;
    }
    return initial;
  });

  const toggleModule = (moduleId: string) => {
    setExpandedModuleIds((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  const getLessonIcon = (type: string) => {
    switch (type) {
      case "VIDEO":
        return <Video className="w-3.5 h-3.5 text-emerald-600" />;
      case "PDF":
      case "DOCUMENT":
        return <FileText className="w-3.5 h-3.5 text-amber-600" />;
      case "ASSIGNMENT":
      case "RICH_TEXT":
        return <File className="w-3.5 h-3.5 text-blue-600" />;
      case "QUIZ":
      case "TEST":
        return <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />;
      case "EXTERNAL_LINK":
        return <ExternalLink className="w-3.5 h-3.5 text-teal-600" />;
      default:
        return <Code className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {modules.map((module, mIdx) => {
        const isExpanded = expandedModuleIds[module.id];
        const completedCount = module.lessons.filter((l) => l.isCompleted).length;
        const totalCount = module.lessons.length;
        const isModuleComplete = totalCount > 0 && completedCount === totalCount;

        return (
          <div
            key={module.id}
            className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm transition-all"
          >
            {/* Module Accordion Header */}
            <button
              onClick={() => toggleModule(module.id)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center space-x-3.5 flex-1 min-w-0 pr-4">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                    isModuleComplete
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-slate-100 text-slate-700 border border-slate-200"
                  }`}
                >
                  {mIdx + 1}
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 truncate">{module.title}</h4>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                    <span>
                      {completedCount}/{totalCount} completed
                    </span>
                    {module.description && (
                      <>
                        <span>•</span>
                        <span className="truncate max-w-xs">{module.description}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3 shrink-0">
                {isModuleComplete && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    Complete
                  </span>
                )}
                <div className="text-slate-400">
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </div>
              </div>
            </button>

            {/* Lessons List in Module */}
            {isExpanded && (
              <div className="border-t border-slate-200 bg-slate-50/50 divide-y divide-slate-100">
                {module.lessons.map((lesson) => {
                  const isCurrent = lesson.id === currentLessonId;

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => onSelectLesson(lesson)}
                      className={`w-full px-5 py-3 flex items-center justify-between text-left transition-all group ${
                        isCurrent
                          ? "bg-emerald-50/80 border-l-4 border-emerald-600"
                          : "hover:bg-slate-100/70"
                      }`}
                    >
                      <div className="flex items-center space-x-3 min-w-0 flex-1 pr-3">
                        <div className="shrink-0">
                          {lesson.isCompleted ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : isCurrent ? (
                            <Circle className="w-4 h-4 text-emerald-600 fill-emerald-600/20" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-400" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-xs font-semibold truncate ${
                              isCurrent ? "text-emerald-900 font-bold" : "text-slate-800"
                            }`}
                          >
                            {lesson.title}
                          </p>
                          <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                            <span className="flex items-center gap-1">
                              {getLessonIcon(lesson.type)}
                              <span className="capitalize">{lesson.type.toLowerCase().replace("_", " ")}</span>
                            </span>
                            <span>•</span>
                            <span>{lesson.durationMin} min</span>
                          </div>
                        </div>
                      </div>

                      {isCurrent && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-600 text-white shrink-0">
                          Active
                        </span>
                      )}
                    </button>
                  );
                })}

                {module.lessons.length === 0 && (
                  <div className="px-5 py-3 text-xs text-slate-400 italic">
                    No published lessons in this module.
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      {modules.length === 0 && (
        <div className="p-8 rounded-xl border border-slate-200 bg-white text-center space-y-2 shadow-sm">
          <Layers className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-xs text-slate-500">Curriculum syllabus outline is being prepared.</p>
        </div>
      )}
    </div>
  );
}
