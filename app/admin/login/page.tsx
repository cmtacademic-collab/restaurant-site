import { siteConfig } from "@/config/site";
import LoginForm from "@/components/admin/LoginForm";

export default function AdminLoginPage() {
  return (
    <div className="px-4 py-14">
      <div className="rounded-2xl border border-border bg-white p-6">
        <div className="text-center">
          <div className="text-4xl" aria-hidden>
            🔐
          </div>
          <h1 className="mt-3 text-xl font-extrabold">پنل مدیریت {siteConfig.name}</h1>
          <p className="mt-1 text-sm text-muted">برای ادامه رمز ورود را وارد کنید.</p>
        </div>
        <div className="mt-6">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
