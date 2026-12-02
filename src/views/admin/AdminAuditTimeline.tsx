import { ClockIcon } from '@heroicons/react/24/outline';
import type { AdminAuditLog } from '../../app/queries/adminManagementQueries';

export const auditActions: Record<string, string> = {
  ADMIN_IMPORT_USERS: 'Nhập tài khoản hàng loạt',
  ADMIN_ASSIGN_CLASS: 'Phân công vào lớp',
  ADMIN_REMOVE_CLASS_MEMBER: 'Gỡ thành viên khỏi lớp',
  ADMIN_BULK_ASSIGN_CLASS: 'Phân công nhiều thành viên',
  ADMIN_CREATE_USER: 'Tạo tài khoản',
  ADMIN_UPDATE_USER: 'Cập nhật tài khoản',
  ADMIN_RESET_PASSWORD: 'Đặt lại mật khẩu',
  ADMIN_BULK_STATUS: 'Đổi trạng thái nhiều tài khoản',
  ADMIN_SAVE_CLASS: 'Lưu lớp học',
  ADMIN_UPDATE_CLASS: 'Cập nhật lớp học',
  STUDENT_SUBMIT_VERSION: 'Nộp phiên bản bài viết',
  STUDENT_SUBMIT_REFLECTION: 'Nộp bài tự phản ánh',
  AI_CLAIM_REVIEW: 'Nhận yêu cầu phản hồi AI',
  AI_PUBLISH_FEEDBACK: 'Công bố phản hồi AI',
  TEACHER_FINALIZE_AI_REVIEW: 'Hoàn tất duyệt phản hồi AI',
  TEACHER_REVIEW_AI_FEEDBACK: 'Duyệt phản hồi AI',
  ADD_FEEDBACK: 'Thêm phản hồi',
  RESOLVE_FEEDBACK: 'Đánh dấu phản hồi đã xử lý',
  SUBMIT_RUBRIC: 'Nộp đánh giá theo rubric',
  ASSIGN_PEER_REVIEW: 'Phân công phản biện',
  CREATE_ASSIGNMENT: 'Tạo nhiệm vụ',
  CREATE_LITERATURE_REVISION: 'Tạo phiên bản văn bản',
  CREATE_RUBRIC_VERSION: 'Tạo phiên bản rubric'
};

const day = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'full', timeZone: 'Asia/Ho_Chi_Minh' });
const time = new Intl.DateTimeFormat('vi-VN', { timeStyle: 'medium', timeZone: 'Asia/Ho_Chi_Minh' });

function auditDescription(log: AdminAuditLog) {
  const after = (log.after ?? {}) as Record<string, unknown>;
  const before = (log.before ?? {}) as Record<string, unknown>;
  const classCode = after.classCode ?? after.code ?? before.classCode ??
    (log.targetType === 'class_member' ? log.targetId?.split(':')[0] : undefined);
  const title = log.targetLabel || after.title || after.name || after.email;
  const count = /^count:(\d+)$/.exec(log.targetId || '')?.[1];
  const details = [];
  if (typeof classCode === 'string' && classCode !== title) details.push('Lớp ' + classCode);
  if (typeof title === 'string') details.push(title);
  if (count !== undefined) details.push(count + ' tài khoản');
  if (Array.isArray(after.userIds) && count === undefined) details.push(after.userIds.length + ' tài khoản');
  if (typeof after.skipped === 'number' && after.skipped > 0) details.push('Bỏ qua ' + after.skipped + ' dòng');
  const role = after.memberRole ?? before.memberRole;
  if (role === 'teacher' || role === 'student') details.push(role === 'teacher' ? 'Giáo viên' : 'Học sinh');
  if (log.action === 'ADMIN_BULK_STATUS') {
    if (after.accountStatus === 'locked') details.push('Đã khóa');
    if (after.accountStatus === 'active') details.push('Hoạt động');
  }
  return details.join(' · ');
}

export function AdminAuditTimeline({ logs, isLoading }: { logs: AdminAuditLog[]; isLoading: boolean }) {
  if (isLoading) return <p role="status" className="p-5 text-sm text-slate-600">Đang tải nhật ký…</p>;
  if (!logs.length) return <p className="p-5 text-sm text-slate-600">Không có sự kiện phù hợp.</p>;

  const groups = new Map<string, AdminAuditLog[]>();
  for (const log of logs) {
    const date = new Date(log.timestamp);
    const label = Number.isNaN(date.getTime()) ? 'Chưa rõ ngày' : day.format(date);
    const group = groups.get(label) ?? [];
    group.push(log);
    groups.set(label, group);
  }

  return (
    <div className="space-y-5 p-3 sm:p-5">
      {Array.from(groups, ([label, group]) => (
        <section key={label}>
          <h3 className="mb-2 text-sm font-semibold text-slate-700 first-letter:uppercase">{label}</h3>
          <ol className="divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">
            {group.map(log => {
              const description = auditDescription(log);
              const date = new Date(log.timestamp);
              return (
                <li key={log.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 px-3 py-3 sm:px-4">
                  <div className="flex items-center gap-1.5 self-start pt-0.5 text-xs tabular-nums text-slate-600">
                    <ClockIcon aria-hidden="true" className="hidden h-4 w-4 sm:block" />
                    <time dateTime={log.timestamp}>{Number.isNaN(date.getTime()) ? '—' : time.format(date)}</time>
                  </div>
                  <div className="min-w-0 break-words">
                    <p className="text-sm font-semibold text-slate-900">{Object.hasOwn(auditActions, log.action) ? auditActions[log.action] : 'Hoạt động hệ thống'}</p>
                    {description && <p className="mt-0.5 text-sm text-slate-700">{description}</p>}
                    <p className="mt-1 text-xs text-slate-600">{log.actorName || log.actorEmail || 'Hệ thống'}</p>
                    <details className="mt-1 text-xs text-slate-600">
                      <summary className="w-fit cursor-pointer underline-offset-2 hover:underline">Chi tiết kỹ thuật</summary>
                      <dl className="mt-1 grid gap-1">
                        {log.actorEmail && <div><dt className="inline font-medium">Email </dt><dd className="inline">{log.actorEmail}</dd></div>}
                        <div><dt className="inline font-medium">Mã thao tác </dt><dd className="inline break-all">{log.action}</dd></div>
                        <div><dt className="inline font-medium">Đối tượng </dt><dd className="inline break-all">{log.target}</dd></div>
                      </dl>
                    </details>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
