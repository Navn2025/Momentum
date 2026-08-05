import { ProfileForm } from "../components/profile-form"

export function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your account.</p>
      </div>
      <ProfileForm />
    </div>
  )
}
