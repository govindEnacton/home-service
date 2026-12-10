"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { authClient } from "@/lib/auth-client"
import { authRoutes } from "@/lib/auth-routes"

export function SignupForm() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get("name")).trim()
    const password = String(form.get("password"))
    const role = form.get("role")

    if (role !== "customer" && role !== "provider") {
      setError("Choose an account type.")
      return
    }
    if (password !== form.get("confirm-password")) {
      setError("Passwords do not match.")
      return
    }

    setError(null)
    setPending(true)
    try {
      const result = await authClient.signUp.email({
        name,
        email: String(form.get("email")).trim(),
        password,
        role,
      })
      if (result.data) {
        router.replace(authRoutes[result.data.user.role].dashboard)
        router.refresh()
        return
      }
      setError(result.error.message ?? "Unable to create your account.")
    } catch {
      setError("Unable to create your account. Please try again.")
    }
    setPending(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1>Create an account</h1>
        </CardTitle>
        <CardDescription>
          Choose an account type and enter your contact details.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form method="post" onSubmit={handleSubmit} aria-busy={pending}>
          <FieldGroup>
            <FieldSet>
              <FieldLegend id="account-type">Account type</FieldLegend>
              <RadioGroup name="role" required aria-labelledby="account-type" className="flex gap-5">
                <Field orientation="horizontal" className="w-auto">
                  <RadioGroupItem id="customer" value="customer" />
                  <FieldLabel htmlFor="customer">Customer</FieldLabel>
                </Field>
                <Field orientation="horizontal" className="w-auto">
                  <RadioGroupItem id="provider" value="provider" />
                  <FieldLabel htmlFor="provider">Provider</FieldLabel>
                </Field>
              </RadioGroup>
            </FieldSet>
            <Field>
              <FieldLabel htmlFor="name">Full Name</FieldLabel>
              <Input id="name" name="name" autoComplete="name" required />
            </Field>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                aria-describedby="password-description"
                minLength={8}
                required
              />
              <FieldDescription id="password-description">
                Must be at least 8 characters long.
              </FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="confirm-password">
                Confirm Password
              </FieldLabel>
              <Input
                id="confirm-password"
                name="confirm-password"
                type="password"
                autoComplete="new-password"
                required
              />
            </Field>
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <Field>
              <Button type="submit" disabled={pending}>
                {pending ? "Creating account…" : "Create account"}
              </Button>
              <FieldDescription className="text-center">
                Already have an account? <Link href="/login">Log in</Link>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
