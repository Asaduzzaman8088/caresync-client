"use client";

import { useRef, useState } from "react";
import { Camera, KeyRound, Loader2, Save, UserRound } from "lucide-react";
import { mutate } from "swr";
import { toast } from "sonner";
import { useAuth } from "@/providers/auth-provider";
import { apiPatch, apiPost } from "@/lib/api";
import { extractErrorMessage } from "@/lib/utils";
import type { User } from "@/types";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldError, Input, Label, Textarea } from "@/components/ui/field";

export function ProfileSettings() {
  const { user, setUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    name: user?.name ?? "",
    phone: user?.phone ?? "",
    bio: user?.bio ?? "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingPassword, setSavingPassword] = useState(false);

  if (!user) return null;

  async function handleProfileSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }
    setSavingProfile(true);
    try {
      const data = await apiPatch<{ user: User }>("/users/profile", {
        name: form.name.trim(),
        phone: form.phone.trim() || null,
        bio: form.bio.trim() || null,
      });
      setUser(data.user);
      await mutate(() => true, undefined, { revalidate: true });
      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(extractErrorMessage(error));
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleAvatarUpload(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const data = await apiPost<{ user: User }>("/users/avatar", formData);
      setUser(data.user);
      await mutate(() => true, undefined, { revalidate: true });
      toast.success("Profile photo updated.");
    } catch (error) {
      toast.error(extractErrorMessage(error));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handlePasswordSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (passwordForm.newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New password and confirmation do not match.");
      return;
    }
    setSavingPassword(true);
    try {
      await apiPatch("/users/password", {
        currentPassword: passwordForm.currentPassword || undefined,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      toast.success("Password updated. Use your new password next time you sign in.");
    } catch (error) {
      toast.error(extractErrorMessage(error));
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
              <UserRound className="h-5 w-5" />
            </span>
            <div>
              <CardTitle>Personal information</CardTitle>
              <CardDescription>Update how your name and details appear across CareSync.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar name={user.name} image={user.image} size="xl" />
            <div className="space-y-2">
              <p className="text-sm font-medium text-navy-900">Profile image</p>
              <p className="text-xs text-slate-500">JPG, PNG, WEBP or GIF up to 5 MB.</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => handleAvatarUpload(event.target.files?.[0])}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Camera className="h-4 w-4" />
                )}
                {uploading ? "Uploading..." : "Change photo"}
              </Button>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="profile-email">Email address</Label>
              <Input id="profile-email" value={user.email} disabled />
              <p className="text-xs text-slate-500">Email addresses cannot be changed here.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-name">Full name</Label>
              <Input
                id="profile-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
                minLength={2}
                maxLength={100}
              />
              <FieldError>{form.name.trim().length < 2 ? "Enter at least 2 characters." : ""}</FieldError>
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-phone">Phone number</Label>
              <Input
                id="profile-phone"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                placeholder="+1 555 000 1234"
                maxLength={30}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-bio">Short bio</Label>
              <Textarea
                id="profile-bio"
                value={form.bio}
                onChange={(event) => setForm({ ...form, bio: event.target.value })}
                placeholder="Share a brief note about yourself."
                maxLength={2000}
              />
            </div>
            <Button type="submit" variant="brand" disabled={savingProfile}>
              {savingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {savingProfile ? "Saving..." : "Save changes"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-mint-50 text-mint-700">
                <KeyRound className="h-5 w-5" />
              </span>
              <div>
                <CardTitle>Change password</CardTitle>
                <CardDescription>Choose a strong password of at least 8 characters.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current-password">Current password</Label>
                <Input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  value={passwordForm.currentPassword}
                  onChange={(event) =>
                    setPasswordForm({ ...passwordForm, currentPassword: event.target.value })
                  }
                  placeholder="Required for password accounts"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-password">New password</Label>
                <Input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  value={passwordForm.newPassword}
                  onChange={(event) =>
                    setPasswordForm({ ...passwordForm, newPassword: event.target.value })
                  }
                  required
                  minLength={8}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm new password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={passwordForm.confirmPassword}
                  onChange={(event) =>
                    setPasswordForm({ ...passwordForm, confirmPassword: event.target.value })
                  }
                  required
                  minLength={8}
                />
                <FieldError>
                  {passwordForm.confirmPassword &&
                  passwordForm.newPassword !== passwordForm.confirmPassword
                    ? "Passwords do not match."
                    : ""}
                </FieldError>
              </div>
              <Button type="submit" variant="brand" disabled={savingPassword}>
                {savingPassword ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <KeyRound className="h-4 w-4" />
                )}
                {savingPassword ? "Updating..." : "Update password"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Account details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-slate-600">
            <p>
              <span className="font-medium text-navy-900">Role:</span>{" "}
              {user.role === "User" ? "Patient" : user.role === "Operator" ? "Doctor / Operator" : "Administrator"}
            </p>
            <p>
              <span className="font-medium text-navy-900">Account status:</span>{" "}
              {user.isActive ? "Active" : "Suspended"}
            </p>
            <p>
              <span className="font-medium text-navy-900">Member since:</span>{" "}
              {new Date(user.createdAt).toLocaleDateString()}
            </p>
            <div className="mt-4 space-y-2 border-t border-navy-100 pt-4">
              <h3 className="font-medium text-navy-900">Google sign-in</h3>
              {user.googleConnected ? (
                <p>Your Google account is connected.</p>
              ) : (
                <>
                  <p>Connect a Google account with the same email address to use it when signing in.</p>
                  <GoogleSignInButton mode="link" />
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
